import { NextRequest, NextResponse } from "next/server";

import { applyAuthenticationResult, authenticatedDjangoRequest } from "./django-auth";
import { validateCsrf } from "./csrf";
import { backendApiUrl, getSiaServerConfig } from "./sia-config";
import { isAllowedPreEncounterRequest } from "./pre-encounter-bff";
import { isAllowedEncounterWorkspaceRequest } from "./encounter-workspace-bff";
import { isAllowedEncounterTeamRequest, parseStartWorkBody, parseWorkActionBody } from "./encounter-team/encounter-team-bff";
import { isAllowedEncounterFormationRequest, parseEncounterFormationBody } from "./encounter-formation/encounter-formation-bff";
import { isAllowedEncounterColorGroupsRequest, parseEncounterColorGroupsBody } from "./encounter-color-groups/encounter-color-groups-bff";
import { isAllowedQuadranteRequest, parseQuadranteBody } from "./encounter-quadrante/encounter-quadrante-bff";
import {
  createPreEncounterMediaResponse,
  preEncounterMediaOperation,
} from "./pre-encounter-media";
import {
  createPreEncounterPdfResponse,
  preEncounterPdfKind,
} from "./pre-encounter-pdf";

const ALLOWED_RESOURCES = new Set([
  "alpinistas",
  "encontros",
  "eventos",
  "funcoes",
  "participacoes-encontros",
  "participacoes-eventos",
  "logs",
  "dashboard-stats",
  "calendario-institucional",
  "materiais",
  "entregas-materiais",
]);
const BLOCKED_QUERY_KEYS = new Set(["url", "target", "host"]);
const BODY_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);
const MEDIA_PATHS = [
  /^\/api\/alpinistas\/\d+\/foto-arquivo\/$/,
  /^\/api\/encontros\/\d+\/fotos\/\d+\/arquivo\/$/,
];

function invalidPathPart(part: string): boolean {
  return !part || part === "." || part === ".." || /[\\/\0]/.test(part);
}

export function validateProxyPath(
  path: readonly string[],
  searchParams: URLSearchParams,
  method = "GET",
) {
  if (!path.length || path.some(invalidPathPart)) {
    throw new Error("Caminho de API não permitido.");
  }
  const teamPath = path[0] === "convites-encontros" || path[0] === "trabalhos-encontros"
    || (path[0] === "alpinistas" && path[1] === "seletor-trabalho")
    || (path[0] === "encontros" && ["modelo-equipes", "preparar-equipes"].includes(path[2] ?? ""));
  const formationPath = ["sessoes-formativas", "catalogo-formacao"].includes(path[0]);
  if (path[0] === "quadrante-versoes" ? !isAllowedQuadranteRequest(method, path, searchParams) : path[0] === "grupos-cores" ? !isAllowedEncounterColorGroupsRequest(method, path, searchParams) : formationPath ? !isAllowedEncounterFormationRequest(method, path, searchParams) : teamPath ? !isAllowedEncounterTeamRequest(method, path, searchParams) : !ALLOWED_RESOURCES.has(path[0])) {
    throw new Error("Caminho de API não permitido.");
  }
  if (
    path.includes("pre-encontro")
    && !isAllowedPreEncounterRequest(method, path, searchParams)
  ) {
    throw new Error("Operação de Pré-Encontro não permitida.");
  }
  if (
    path.includes("workspace")
    && !isAllowedEncounterWorkspaceRequest(method, path, searchParams)
  ) {
    throw new Error("Operação de Workspace não permitida.");
  }
  for (const key of searchParams.keys()) {
    if (BLOCKED_QUERY_KEYS.has(key.toLowerCase())) {
      throw new Error("Parâmetro de destino não permitido.");
    }
  }
}

function forwardedHeaders(request: NextRequest, access: string): Headers {
  const headers = new Headers({ Authorization: `Bearer ${access}` });
  const accept = request.headers.get("accept");
  const contentType = request.headers.get("content-type");
  if (accept) headers.set("Accept", accept);
  if (contentType) headers.set("Content-Type", contentType);
  return headers;
}

function isProtectedMediaPath(pathname: string): boolean {
  return MEDIA_PATHS.some((pattern) => pattern.test(pathname));
}

export function toBffMediaReference(value: string): string | null | undefined {
  const config = getSiaServerConfig();
  let url: URL;
  try {
    url = new URL(value, config.backendOrigin);
  } catch {
    return undefined;
  }
  if (!isProtectedMediaPath(url.pathname)) return undefined;
  if (url.origin !== config.backendOrigin) return null;
  return `/api/sia${url.pathname.slice(4)}${url.search}`;
}

export function toBffApiReference(value: string): string | undefined {
  const config = getSiaServerConfig();
  let url: URL;
  try {
    url = new URL(value, config.backendOrigin);
  } catch {
    return undefined;
  }
  if (url.origin !== config.backendOrigin || !url.pathname.startsWith("/api/")) {
    return undefined;
  }

  const relativePath = url.pathname.slice(5);
  let parts: string[];
  try {
    parts = relativePath.split("/").filter(Boolean).map(decodeURIComponent);
    validateProxyPath(parts, url.searchParams);
  } catch {
    return undefined;
  }
  return `/${relativePath}${url.search}`;
}

function rewriteBackendReferences(value: unknown): unknown {
  if (typeof value === "string") {
    const media = toBffMediaReference(value);
    if (media !== undefined) return media;
    return toBffApiReference(value) ?? value;
  }
  if (Array.isArray(value)) return value.map(rewriteBackendReferences);
  if (value && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, rewriteBackendReferences(item)]),
    );
  }
  return value;
}

async function createClientResponse(upstream: Response): Promise<NextResponse> {
  const headers = new Headers({ "Cache-Control": "private, no-store" });
  const contentType = upstream.headers.get("content-type");
  const contentDisposition = upstream.headers.get("content-disposition");
  if (contentType) headers.set("Content-Type", contentType);
  if (contentDisposition) headers.set("Content-Disposition", contentDisposition);

  if (upstream.status === 204 || !upstream.body) {
    return new NextResponse(null, { status: upstream.status, headers });
  }

  if (contentType?.includes("application/json")) {
    const text = await upstream.text();
    try {
      const body = JSON.stringify(rewriteBackendReferences(JSON.parse(text)));
      return new NextResponse(body, { status: upstream.status, headers });
    } catch {
      return new NextResponse(text, { status: upstream.status, headers });
    }
  }

  const contentLength = upstream.headers.get("content-length");
  if (contentLength) headers.set("Content-Length", contentLength);
  return new NextResponse(upstream.body, { status: upstream.status, headers });
}

export async function proxySiaRequest(
  request: NextRequest,
  path: readonly string[],
): Promise<NextResponse> {
  const csrfFailure = validateCsrf(request);
  if (csrfFailure) return csrfFailure;

  try {
    validateProxyPath(path, request.nextUrl.searchParams, request.method);
  } catch (error) {
    return NextResponse.json(
      { detail: error instanceof Error ? error.message : "Caminho inválido." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } },
    );
  }

  const target = backendApiUrl(path, request.nextUrl.search);
  const canHaveBody = BODY_METHODS.has(request.method);
  let requestBody = canHaveBody ? await request.arrayBuffer() : undefined;
  if (path[0] === "quadrante-versoes" && canHaveBody) {
    try {
      requestBody = new TextEncoder().encode(JSON.stringify(parseQuadranteBody(JSON.parse(new TextDecoder().decode(requestBody))))).buffer;
    } catch {
      return NextResponse.json({ detail: "Corpo inválido." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }
  }
  if (path[0] === "grupos-cores" && canHaveBody) {
    try {
      const bodyText = new TextDecoder().decode(requestBody);
      const action = request.method === "DELETE" ? "remover" : request.method === "PATCH" ? "editar" : path.length === 1 ? "criar" : "atribuir";
      const value = action === "remover" && !bodyText.trim() ? {} : JSON.parse(bodyText);
      requestBody = new TextEncoder().encode(JSON.stringify(parseEncounterColorGroupsBody(value, action))).buffer;
    } catch {
      return NextResponse.json({ detail: "Corpo inválido." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }
  }
  if (path[0] === "sessoes-formativas" && canHaveBody) {
    try {
      const bodyText = new TextDecoder().decode(requestBody);
      const action = path.length === 1 ? "criar" : path[2];
      const value = action === "cancelar" && !bodyText.trim() ? {} : JSON.parse(bodyText);
      requestBody = new TextEncoder().encode(JSON.stringify(parseEncounterFormationBody(value, action))).buffer;
    } catch {
      return NextResponse.json({ detail: "Corpo inválido." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }
  }
  if (path[0] === "trabalhos-encontros") {
    try {
      const bodyText = new TextDecoder().decode(requestBody);
      const value = path.length === 3 && path[2] === "desalocar" && !bodyText.trim() ? {} : JSON.parse(bodyText);
      const parsed = path.length === 1 ? parseStartWorkBody(value) : parseWorkActionBody(value, path[2]);
      requestBody = new TextEncoder().encode(JSON.stringify(parsed)).buffer;
    } catch {
      return NextResponse.json({ detail: "Corpo inválido." }, { status: 400, headers: { "Cache-Control": "private, no-store" } });
    }
  }

  try {
    const result = await authenticatedDjangoRequest(request, (access) => {
      const headers = forwardedHeaders(request, access);
      if (path[0] === "trabalhos-encontros" || (path[0] === "quadrante-versoes" && canHaveBody) || (path[0] === "sessoes-formativas" && canHaveBody) || (path[0] === "grupos-cores" && canHaveBody)) headers.set("Content-Type", "application/json");
      const init: RequestInit = {
        method: request.method,
        headers,
        body: requestBody?.slice(0),
        cache: "no-store",
        redirect: "manual",
      };
      return fetch(target, init);
    });
    const response = preEncounterMediaOperation(request.method, path) !== null
      ? createPreEncounterMediaResponse(result.upstream)
      : preEncounterPdfKind(request.method, path) !== null || (path[0] === "quadrante-versoes" && path.length === 4)
        ? createPreEncounterPdfResponse(result.upstream)
        : await createClientResponse(result.upstream);
    applyAuthenticationResult(response, result);
    return response;
  } catch {
    return NextResponse.json(
      { detail: "Não foi possível contatar a API do SIA." },
      { status: 502, headers: { "Cache-Control": "private, no-store" } },
    );
  }
}
