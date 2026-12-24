import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

import { POST as login } from "../../app/api/auth/login/route";
import { POST as logout } from "../../app/api/auth/logout/route";
import { GET as csrf } from "../../app/api/auth/csrf/route";
import { GET as me } from "../../app/api/auth/me/route";
import { proxy as pageGuard } from "../../proxy";
import { siaFetch } from "../sia-api";
import {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  setAuthCookies,
} from "./auth-cookies";
import { validateCsrf } from "./csrf";
import {
  proxySiaRequest,
  toBffApiReference,
  toBffMediaReference,
  validateProxyPath,
} from "./sia-proxy";

const APP_ORIGIN = "http://localhost:3000";
const BACKEND_ORIGIN = "http://localhost:8000";
const JWT_ACCESS = "access.payload.signature";
const JWT_REFRESH = "refresh.payload.signature";
const JWT_ACCESS_2 = "new-access.payload.signature";
const JWT_REFRESH_2 = "new-refresh.payload.signature";

function request(
  path: string,
  init: RequestInit = {},
  cookies = `${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=${JWT_REFRESH}`,
) {
  const headers = new Headers(init.headers);
  if (cookies) headers.set("cookie", cookies);
  return new NextRequest(`${APP_ORIGIN}${path}`, { ...init, headers });
}

function mutationRequest(path: string, init: RequestInit = {}) {
  const token = "csrf-token";
  const headers = new Headers(init.headers);
  headers.set("origin", APP_ORIGIN);
  headers.set("x-csrf-token", token);
  headers.set("cookie", `sia_csrf=${token}; ${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=${JWT_REFRESH}`);
  return new NextRequest(`${APP_ORIGIN}${path}`, { ...init, headers });
}

function setCookies(response: Response): string {
  return response.headers.get("set-cookie") ?? "";
}

beforeEach(() => {
  process.env.SIA_BACKEND_URL = BACKEND_ORIGIN;
  process.env.SIA_APP_ORIGIN = APP_ORIGIN;
  vi.restoreAllMocks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("cookies de autenticação", () => {
  it("define access e refresh como HttpOnly, Lax, sem Domain e com os TTLs esperados", () => {
    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, { access: JWT_ACCESS, refresh: JWT_REFRESH });
    const cookies = setCookies(response);

    expect(cookies).toContain("sia_access=");
    expect(cookies).toContain("sia_refresh=");
    expect(cookies).toContain("HttpOnly");
    expect(cookies).toContain("SameSite=lax");
    expect(cookies).toContain("Max-Age=900");
    expect(cookies).toContain("Max-Age=604800");
    expect(cookies).not.toContain("Domain=");
    expect(cookies).not.toContain("Secure");
  });

  it("ativa Secure quando a origem do app usa HTTPS", () => {
    process.env.SIA_APP_ORIGIN = "https://sia.example.test";
    const response = NextResponse.json({ ok: true });
    setAuthCookies(response, { access: JWT_ACCESS, refresh: JWT_REFRESH });
    expect(setCookies(response)).toContain("Secure");
  });
});

describe("limites GE-2A no proxy", () => {
  it("encaminha apenas o corpo autorizado para iniciar trabalho", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({ id: 1 }, { status: 201 }));
    for (const body of [{ convite_id: 4 }, { convite_id: 4, confirmar_avisos: true }]) {
      const response = await proxySiaRequest(mutationRequest("/api/sia/trabalhos-encontros/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }), ["trabalhos-encontros"]);
      expect(response.status).toBe(201);
      expect(JSON.parse(await new Response(fetchMock.mock.calls.at(-1)?.[1]?.body).text())).toEqual(body);
    }
    for (const body of [{}, { convite_id: 0 }, { convite_id: "4" }, { convite_id: 4, confirmar_avisos: "true" }, { convite_id: 4, pessoa_id: 2 }]) {
      const count = fetchMock.mock.calls.length;
      const response = await proxySiaRequest(mutationRequest("/api/sia/trabalhos-encontros/", { method: "POST", body: JSON.stringify(body) }), ["trabalhos-encontros"]);
      expect(response.status).toBe(400);
      expect(fetchMock).toHaveBeenCalledTimes(count);
    }
  });
  it("permite apenas os caminhos e consultas autorizados", () => {
    expect(() => validateProxyPath(["convites-encontros"], new URLSearchParams("encontro=1&finalidade=trabalhar"))).not.toThrow();
    expect(() => validateProxyPath(["convites-encontros"], new URLSearchParams(), "POST")).not.toThrow();
    expect(() => validateProxyPath(["convites-encontros"], new URLSearchParams())).toThrow();
    expect(() => validateProxyPath(["convites-encontros"], new URLSearchParams("encontro=1&finalidade=participar"))).toThrow();
    expect(() => validateProxyPath(["convites-encontros", "1", "responder"], new URLSearchParams(), "POST")).toThrow();
    expect(() => validateProxyPath(["equipes-encontros"], new URLSearchParams("encontro=1"))).toThrow();
    expect(() => validateProxyPath(["alpinistas", "seletor-trabalho"], new URLSearchParams(), "PATCH")).toThrow();
    expect(() => validateProxyPath(["encontros", "..", "modelo-equipes"], new URLSearchParams())).toThrow();
  });
});

describe("CSRF double-submit e Origin", () => {
  it("aceita token igual e Origin exata", () => {
    const valid = mutationRequest("/api/sia/alpinistas/", { method: "POST" });
    expect(validateCsrf(valid)).toBeNull();
  });

  it.each([
    ["sem header", { origin: APP_ORIGIN, cookie: "sia_csrf=csrf-token" }],
    ["token incorreto", { origin: APP_ORIGIN, cookie: "sia_csrf=outro", "x-csrf-token": "csrf-token" }],
    ["Origin incorreta", { origin: "https://evil.example", cookie: "sia_csrf=csrf-token", "x-csrf-token": "csrf-token" }],
  ])("recusa %s", (_name, headers) => {
    const invalid = request("/api/sia/alpinistas/", { method: "POST", headers }, "");
    expect(validateCsrf(invalid)?.status).toBe(403);
  });

  it("não exige CSRF em GET", () => {
    expect(validateCsrf(request("/api/sia/alpinistas/", { method: "GET" }, ""))).toBeNull();
  });
});

describe("cliente HTTP do browser", () => {
  it("anexa somente o CSRF em mutações e usa o BFF same-origin", async () => {
    vi.stubGlobal("document", { cookie: "sia_csrf=csrf-do-browser" });
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ ok: true }),
    );
    await siaFetch("/alpinistas/1/", {
      method: "PATCH",
      headers: { authorization: "Bearer nunca-encaminhar", cookie: "segredo=nao" },
      body: JSON.stringify({ nome: "Teste" }),
    });
    const [target, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);
    expect(target).toBe("/api/sia/alpinistas/1/");
    expect(headers.get("x-csrf-token")).toBe("csrf-do-browser");
    expect(headers.has("authorization")).toBe(false);
    expect(headers.has("cookie")).toBe(false);
  });

  it("rejeita URL absoluta antes de chamar fetch", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    await expect(siaFetch("https://evil.example/api/alpinistas/"))
      .rejects.toThrow("caminhos relativos");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("login e logout", () => {
  it.each([
    ["60", "60"],
    [null, null],
    ["invalid", null],
    ["1.5", null],
  ])("repassa 429 com Retry-After válido (%s)", async (retryAfter, expected) => {
    const headers = new Headers();
    if (retryAfter !== null) headers.set("Retry-After", retryAfter);
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({}, { status: 429, headers }),
    );
    const response = await login(mutationRequest("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "teste", password: "segredo-de-teste" }),
    }));
    expect(response.status).toBe(429);
    expect(await response.json()).toEqual({ detail: "Muitas tentativas. Aguarde um pouco e tente de novo." });
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(response.headers.get("Retry-After")).toBe(expected);
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("inicializa um CSRF legível pelo JavaScript, sem HttpOnly", () => {
    const response = csrf(request("/api/auth/csrf", { method: "GET" }, ""));
    const cookies = setCookies(response);
    expect(response.status).toBe(204);
    expect(cookies).toContain("sia_csrf=");
    expect(cookies).toContain("SameSite=lax");
    expect(cookies).not.toContain("HttpOnly");
  });

  it("valida a sessão, grava cookies HttpOnly e nunca devolve JWT", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({ access: JWT_ACCESS, refresh: JWT_REFRESH }))
      .mockResolvedValueOnce(Response.json({ id: 7, username: "teste", roles: ["Fichas"], superuser: false }));
    const response = await login(mutationRequest("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "teste", password: "segredo-de-teste" }),
    }));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({ id: 7, username: "teste", roles: ["Fichas"], superuser: false });
    expect(JSON.stringify(payload)).not.toContain(JWT_ACCESS);
    expect(setCookies(response)).toContain("HttpOnly");
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("mantém erro de credenciais genérico e não grava sessão", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(Response.json({}, { status: 401 }));
    const response = await login(mutationRequest("/api/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ username: "x", password: "y" }),
    }));
    expect(response.status).toBe(401);
    expect(setCookies(response)).toBe("");
    expect(await response.json()).toEqual({ detail: "Usuário ou senha incorretos." });
  });

  it("logout revoga o refresh e expira autenticação, legado e CSRF", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(null, { status: 200 }),
    );
    const response = await logout(mutationRequest("/api/auth/logout", { method: "POST" }));
    const cookies = setCookies(response);
    expect(response.status).toBe(204);
    expect(response.headers.get("x-sia-refresh-revocation")).toBe("confirmed");
    expect(cookies).toContain("sia_access=");
    expect(cookies).toContain("sia_refresh=");
    expect(cookies).toContain("sia_token=");
    expect(cookies).toContain("sia_csrf=");
    expect(cookies).toContain("Max-Age=0");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(String(fetchMock.mock.calls[0][0])).toBe(`${BACKEND_ORIGIN}/api/token/blacklist/`);
    expect(await new Response(fetchMock.mock.calls[0][1]?.body).json())
      .toEqual({ refresh: JWT_REFRESH });
  });

  it("logout repetido sem refresh é seguro e não chama o Django", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const response = await logout(request("/api/auth/logout", {
      method: "POST",
      headers: {
        origin: APP_ORIGIN,
        "x-csrf-token": "csrf-token",
        cookie: "sia_csrf=csrf-token",
      },
    }, ""));

    expect(response.status).toBe(204);
    expect(response.headers.get("x-sia-refresh-revocation")).toBe("not-present");
    expect(setCookies(response)).toContain("Max-Age=0");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("falha de revogação não preserva cookies nem afirma sucesso remoto", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Django indisponível"));
    const response = await logout(mutationRequest("/api/auth/logout", { method: "POST" }));

    expect(response.status).toBe(204);
    expect(response.headers.get("x-sia-refresh-revocation")).toBe("unavailable");
    expect(setCookies(response)).toContain("sia_refresh=");
    expect(setCookies(response)).toContain("Max-Age=0");
  });

  it("refresh inválido ou já revogado mantém logout idempotente sem confirmação falsa", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ detail: "Token inválido." }, { status: 401 }),
    );
    const response = await logout(mutationRequest("/api/auth/logout", { method: "POST" }));

    expect(response.status).toBe(204);
    expect(response.headers.get("x-sia-refresh-revocation")).toBe("not-confirmed");
    expect(setCookies(response)).toContain("sia_refresh=");
    expect(setCookies(response)).toContain("Max-Age=0");
  });

  it("/me retorna somente a sessão segura usando autenticação server-side", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ id: 7, username: "teste", roles: ["Fichas"], superuser: false }),
    );
    const response = await me(request("/api/auth/me"));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ id: 7, username: "teste", roles: ["Fichas"], superuser: false });
    expect(new Headers(fetchMock.mock.calls[0][1]?.headers).get("authorization"))
      .toBe(`Bearer ${JWT_ACCESS}`);
  });

  it("/me renova a sessão uma vez e nunca devolve os JWTs no corpo", async () => {
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ access: JWT_ACCESS_2, refresh: JWT_REFRESH_2 }))
      .mockResolvedValueOnce(
        Response.json({ id: 7, username: "teste", roles: [], superuser: false }),
      );

    const response = await me(request(
      "/api/auth/me",
      {},
      `${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=me-refresh.payload.signature`,
    ));
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(payload).toEqual({ id: 7, username: "teste", roles: [], superuser: false });
    expect(JSON.stringify(payload)).not.toContain(JWT_ACCESS_2);
    expect(JSON.stringify(payload)).not.toContain(JWT_REFRESH_2);
    expect(setCookies(response)).toContain(`sia_access=${JWT_ACCESS_2}`);
    expect(setCookies(response)).toContain(`sia_refresh=${JWT_REFRESH_2}`);
  });
});

describe("proxy controlado", () => {
  it("restringe rotas de grupos por cores e rejeita PATCH vazio no proxy", async () => {
    expect(() => validateProxyPath(["grupos-cores"], new URLSearchParams("encontro=1"), "GET")).not.toThrow();
    expect(() => validateProxyPath(["grupos-cores", "atribuir"], new URLSearchParams(), "POST")).not.toThrow();
    for (const [path, query, method] of [[['grupos-cores'], 'encontro=1&extra=1', 'GET'], [['grupos-cores', '..'], '', 'PATCH'], [['grupos-cores', '0'], '', 'PATCH'], [['grupos-cores', '1'], '', 'POST']] as [string[], string, string][]) expect(() => validateProxyPath(path, new URLSearchParams(query), method)).toThrow();
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const response = await proxySiaRequest(mutationRequest("/api/sia/grupos-cores/1/", { method: "PATCH", body: "{}" }), ["grupos-cores", "1"]);
    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("encaminha os três PATCHes válidos e normaliza DELETE vazio", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({}));
    const path = ["grupos-cores", "1"];
    for (const body of ['{"nome":"Azul"}', '{"cor":"#AABBCC"}', '{"nome":"Azul","cor":"#AABBCC"}']) {
      expect((await proxySiaRequest(mutationRequest("/api/sia/grupos-cores/1/", { method: "PATCH", body }), path)).status).toBe(200);
    }
    expect((await proxySiaRequest(mutationRequest("/api/sia/grupos-cores/1/", { method: "DELETE" }), path)).status).toBe(200);
    expect(await new Response(fetchMock.mock.calls.at(-1)?.[1]?.body).json()).toEqual({});
  });
  it("rejeita corpos inválidos de formação antes do backend", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    const invalid: [string, string][] = [
      ["adicionar-palestrante", "{}"],
      ["adicionar-palestrante", '{"perfil_alpinista_id":1,"nome_externo":"Ana"}'],
      ["adicionar-palestrante", '{"perfil_alpinista_id":0}'],
      ["adicionar-palestrante", '{"perfil_alpinista_id":1,"extra":true}'],
      ["realizar", '{"resultados":[]}'],
      ["realizar", '{"resultados":[{"palestrante_id":1,"status":"previsto"}]}'],
      ["realizar", '{"resultados":[{"palestrante_id":1,"status":"ministrou"},{"palestrante_id":1,"status":"nao_ministrou"}]}'],
    ];
    for (const [action, body] of invalid) {
      const response = await proxySiaRequest(mutationRequest(`/api/sia/sessoes-formativas/1/${action}/`, { method: "POST", body }), ["sessoes-formativas", "1", action]);
      expect(response.status).toBe(400);
    }
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("rejeita operações e consultas de formação fora da allowlist", () => {
    for (const path of [["sessoes-formativas", "1"], ["sessoes-formativas", "..", "cancelar"], ["sessoes-formativas", "1/2", "palestrantes"], ["sessoes-formativas", "0", "palestrantes"], ["sessoes-formativas", "-1", "palestrantes"], ["sessoes-formativas", "x", "palestrantes"], ["sessoes-formativas", "1", "palestrantes", "extra"]]) expect(() => validateProxyPath(path, new URLSearchParams())).toThrow();
    for (const query of ["", "encontro=0", "encontro=1&encontro=2", "encontro=1&extra=1"]) expect(() => validateProxyPath(["sessoes-formativas"], new URLSearchParams(query))).toThrow();
    expect(() => validateProxyPath(["sessoes-formativas", "seletor-palestrantes"], new URLSearchParams("search=Ana"))).toThrow();
    expect(() => validateProxyPath(["sessoes-formativas", "seletor-palestrantes"], new URLSearchParams(`encontro=1&search=${"a".repeat(101)}`))).toThrow();
    expect(() => validateProxyPath(["sessoes-formativas", "1", "cancelar"], new URLSearchParams(), "DELETE")).toThrow();
  });
  it("permite somente a raiz explícita do Calendário Institucional", () => {
    expect(() => validateProxyPath(
      ["calendario-institucional", "encontros", "7", "agenda"],
      new URLSearchParams(),
    )).not.toThrow();
  });

  it("rejeita recursos, travessia e parâmetros de destino arbitrários", () => {
    expect(() => validateProxyPath(["admin"], new URLSearchParams())).toThrow();
    expect(() => validateProxyPath(["alpinistas", ".."], new URLSearchParams())).toThrow();
    expect(() => validateProxyPath(["alpinistas"], new URLSearchParams("url=https://evil.example"))).toThrow();
  });

  it("fixa o host, preserva query e ignora Authorization do browser", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ results: [] }, { status: 200 }),
    );
    const incoming = request("/api/sia/alpinistas/?search=Joao&page=2", {
      headers: { authorization: "Bearer atacante" },
    });
    const response = await proxySiaRequest(incoming, ["alpinistas"]);
    const [target, init] = fetchMock.mock.calls[0];
    const headers = new Headers(init?.headers);

    expect(response.status).toBe(200);
    expect(String(target)).toBe(`${BACKEND_ORIGIN}/api/alpinistas/?search=Joao&page=2`);
    expect(headers.get("authorization")).toBe(`Bearer ${JWT_ACCESS}`);
    expect(headers.get("authorization")).not.toContain("atacante");
    expect(headers.has("cookie")).toBe(false);
  });

  it("preserva JSON e status 201", async () => {
    let body = "";
    vi.spyOn(globalThis, "fetch").mockImplementationOnce(async (_target, init) => {
      body = await new Response(init?.body).text();
      expect(new Headers(init?.headers).get("content-type")).toBe("application/json");
      return Response.json({ id: 1 }, { status: 201 });
    });
    const incoming = mutationRequest("/api/sia/encontros/", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ encontro: "Teste" }),
    });
    const response = await proxySiaRequest(incoming, ["encontros"]);
    expect(response.status).toBe(201);
    expect(JSON.parse(body)).toEqual({ encontro: "Teste" });
  });

  it("preserva o boundary e o fluxo de multipart sem remontar o upload", async () => {
    const form = new FormData();
    form.set("foto", new Blob(["imagem"], { type: "image/png" }), "foto.png");
    let contentType = "";
    let body = "";
    vi.spyOn(globalThis, "fetch").mockImplementationOnce(async (_target, init) => {
      contentType = new Headers(init?.headers).get("content-type") ?? "";
      body = await new Response(init?.body).text();
      return Response.json({ foto: "/api/alpinistas/1/foto-arquivo/" });
    });
    const incoming = mutationRequest("/api/sia/alpinistas/1/foto/", { method: "PATCH", body: form });
    const response = await proxySiaRequest(incoming, ["alpinistas", "1", "foto"]);
    expect(response.status).toBe(200);
    expect(contentType).toMatch(/^multipart\/form-data; boundary=/);
    expect(body).toContain('name="foto"; filename="foto.png"');
  });

  it("preserva 204 sem fabricar corpo", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(null, { status: 204 }));
    const response = await proxySiaRequest(
      mutationRequest("/api/sia/encontros/1/", { method: "DELETE" }),
      ["encontros", "1"],
    );
    expect(response.status).toBe(204);
    expect(await response.text()).toBe("");
  });

  it("não tenta refresh em 403", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ detail: "Sem permissão." }, { status: 403 }),
    );
    const response = await proxySiaRequest(request("/api/sia/eventos/"), ["eventos"]);
    expect(response.status).toBe(403);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("em 401 faz um refresh e repete exatamente uma vez", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ access: JWT_ACCESS_2, refresh: JWT_REFRESH_2 }))
      .mockResolvedValueOnce(Response.json({ results: [] }, { status: 200 }));
    const response = await proxySiaRequest(request(
      "/api/sia/alpinistas/",
      {},
      `${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=proxy-refresh.payload.signature`,
    ), ["alpinistas"]);
    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(setCookies(response)).toContain(`sia_access=${JWT_ACCESS_2}`);
    expect(setCookies(response)).toContain(`sia_refresh=${JWT_REFRESH_2}`);
    expect(setCookies(response)).toContain("HttpOnly");
  });

  it("não entra em loop se o retry também retornar 401", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ access: JWT_ACCESS_2, refresh: JWT_REFRESH_2 }))
      .mockResolvedValueOnce(Response.json({}, { status: 401 }));
    const response = await proxySiaRequest(request(
      "/api/sia/alpinistas/",
      {},
      `${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=retry-refresh.payload.signature`,
    ), ["alpinistas"]);
    expect(response.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(setCookies(response)).toContain("Max-Age=0");
  });

  it("refresh inválido devolve 401 e limpa os cookies", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({}, { status: 401 }));
    const response = await proxySiaRequest(request(
      "/api/sia/alpinistas/",
      {},
      `${ACCESS_COOKIE}=${JWT_ACCESS}; ${REFRESH_COOKIE}=invalid-refresh.payload.signature`,
    ), ["alpinistas"]);
    expect(response.status).toBe(401);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(setCookies(response)).toContain("sia_access=");
    expect(setCookies(response)).toContain("sia_refresh=");
  });
});

describe("rotação concorrente no mesmo processo", () => {
  it("compartilha uma rotação e aplica o mesmo par novo em todas as respostas", async () => {
    const oldAccess = "old-concurrent.payload.signature";
    const oldRefresh = "old-concurrent-refresh.payload.signature";
    let refreshCalls = 0;

    vi.spyOn(globalThis, "fetch").mockImplementation(async (target, init) => {
      const url = String(target);
      if (url.endsWith("/api/token/refresh/")) {
        refreshCalls += 1;
        await new Promise((resolve) => setTimeout(resolve, 0));
        return Response.json({ access: JWT_ACCESS_2, refresh: JWT_REFRESH_2 });
      }
      const authorization = new Headers(init?.headers).get("authorization");
      if (authorization === `Bearer ${oldAccess}`) {
        return Response.json({}, { status: 401 });
      }
      if (authorization === `Bearer ${JWT_ACCESS_2}`) {
        return Response.json({ results: [] });
      }
      return Response.json({}, { status: 500 });
    });

    const cookies = `${ACCESS_COOKIE}=${oldAccess}; ${REFRESH_COOKIE}=${oldRefresh}`;
    const responses = await Promise.all(
      Array.from({ length: 3 }, () =>
        proxySiaRequest(request("/api/sia/alpinistas/", {}, cookies), ["alpinistas"]),
      ),
    );

    expect(refreshCalls).toBe(1);
    expect(responses.map((response) => response.status)).toEqual([200, 200, 200]);
    for (const response of responses) {
      expect(setCookies(response)).toContain(`sia_access=${JWT_ACCESS_2}`);
      expect(setCookies(response)).toContain(`sia_refresh=${JWT_REFRESH_2}`);
      expect(setCookies(response)).toContain("HttpOnly");
    }
  });
});

describe("guarda real de páginas", () => {
  it("redireciona sessão ausente para login e limpa cookies obsoletos", async () => {
    const response = await pageGuard(request("/", {}, ""));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${APP_ORIGIN}/login`);
    expect(setCookies(response)).toContain("Max-Age=0");
  });

  it("aceita sessão validada pelo Django", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ id: 7, username: "teste", roles: [], superuser: false }),
    );

    const response = await pageGuard(request("/alpinistas"));

    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("rotaciona sessão antes de liberar a página e grava access e refresh", async () => {
    const cookies = `${ACCESS_COOKIE}=invalid-page.payload.signature; ${REFRESH_COOKIE}=page-refresh.payload.signature`;
    vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({ access: JWT_ACCESS_2, refresh: JWT_REFRESH_2 }))
      .mockResolvedValueOnce(
        Response.json({ id: 7, username: "teste", roles: [], superuser: false }),
      );

    const response = await pageGuard(request("/encontros", {}, cookies));

    expect(response.status).toBe(200);
    expect(setCookies(response)).toContain(`sia_access=${JWT_ACCESS_2}`);
    expect(setCookies(response)).toContain(`sia_refresh=${JWT_REFRESH_2}`);
  });

  it("redireciona refresh inválido e não entra em loop", async () => {
    const cookies = `${ACCESS_COOKIE}=invalid-revoked.payload.signature; ${REFRESH_COOKIE}=revoked.payload.signature`;
    const fetchMock = vi.spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(Response.json({}, { status: 401 }))
      .mockResolvedValueOnce(Response.json({}, { status: 401 }));

    const response = await pageGuard(request("/", {}, cookies));

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(`${APP_ORIGIN}/login`);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(setCookies(response)).toContain("Max-Age=0");
  });

  it("não transforma 403 em refresh ou logout", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ detail: "Sem permissão." }, { status: 403 }),
    );

    const response = await pageGuard(request("/"));

    expect(response.status).toBe(200);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(setCookies(response)).not.toContain("Max-Age=0");
  });

  it("redireciona sessão válida para fora do login sem criar loop", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      Response.json({ id: 7, username: "teste", roles: [], superuser: false }),
    );

    const valid = await pageGuard(request("/login"));
    const invalid = await pageGuard(request("/login", {}, ""));

    expect(valid.status).toBe(307);
    expect(valid.headers.get("location")).toBe(`${APP_ORIGIN}/`);
    expect(invalid.status).toBe(200);
    expect(invalid.headers.get("x-middleware-next")).toBe("1");
  });
});

describe("referências retornadas pelo Django", () => {
  it("converte mídia protegida para o BFF e rejeita host arbitrário", () => {
    expect(toBffMediaReference(`${BACKEND_ORIGIN}/api/alpinistas/10/foto-arquivo/`))
      .toBe("/api/sia/alpinistas/10/foto-arquivo/");
    expect(toBffMediaReference("/api/encontros/2/fotos/3/arquivo/"))
      .toBe("/api/sia/encontros/2/fotos/3/arquivo/");
    expect(toBffMediaReference("https://evil.example/api/alpinistas/10/foto-arquivo/"))
      .toBeNull();
  });

  it("converte paginação absoluta do backend para caminho lógico do cliente", () => {
    expect(toBffApiReference(`${BACKEND_ORIGIN}/api/alpinistas/?page=2`))
      .toBe("/alpinistas/?page=2");
    expect(toBffApiReference("https://evil.example/api/alpinistas/?page=2"))
      .toBeUndefined();
  });

  it("faz streaming de mídia e mantém metadados seguros", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response("bytes", {
      status: 200,
      headers: {
        "content-type": "image/png",
        "content-length": "5",
        "content-disposition": 'inline; filename="foto.png"',
        "set-cookie": "django=nao-repassar",
      },
    }));
    const response = await proxySiaRequest(
      request("/api/sia/alpinistas/10/foto-arquivo/"),
      ["alpinistas", "10", "foto-arquivo"],
    );
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(response.headers.get("content-length")).toBe("5");
    expect(response.headers.get("content-disposition")).toContain("foto.png");
    expect(response.headers.has("set-cookie")).toBe(false);
    expect(await response.text()).toBe("bytes");
  });
});

describe("ações GE-2B-2 no proxy", () => {
  it.each([
    ["retirar", "{}", ['{"extra":1}', '[]', '']],
    ["resultado", '{"status":"faltou"}', ['{}', '{"status":"alocado"}', '{"status":"trabalhou","extra":1}']],
    ["substituir", '{"trabalho_novo_id":5,"role_equipe_id":2}', ['{}', '{"trabalho_novo_id":"5","role_equipe_id":2}', '{"trabalho_novo_id":5,"role_equipe_id":2,"extra":1}']],
  ])("protege a ação %s e valida o corpo antes do backend", async (action, valid, invalid) => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({}));
    const path = ["trabalhos-encontros", "4", action]; const url = `/api/sia/trabalhos-encontros/4/${action}/`;
    expect((await proxySiaRequest(mutationRequest(url, { method: "POST", body: valid }), path)).status).toBe(200);
    for (const body of invalid) { const count = fetchMock.mock.calls.length; expect((await proxySiaRequest(mutationRequest(url, { method: "POST", body }), path)).status).toBe(400); expect(fetchMock).toHaveBeenCalledTimes(count); }
    expect((await proxySiaRequest(mutationRequest(`${url}?x=1`, { method: "POST", body: valid }), path)).status).toBe(400);
  });
  it.each(["alocar", "realocar", "desalocar"])("valida e normaliza %s antes do backend", async (action) => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(async () => Response.json({}));
    const path = ["trabalhos-encontros", "4", action]; const url = `/api/sia/trabalhos-encontros/4/${action}/`;
    const valid = action === "desalocar" ? [undefined, "{}"] : ['{"role_equipe_id":2}', '{"role_equipe_id":2,"confirmar_avisos":true}', '{"role_equipe_id":2,"confirmar_avisos":false}'];
    for (const body of valid) {
      const response = await proxySiaRequest(mutationRequest(url, { method: "POST", body }), path);
      expect(response.status).toBe(200);
      const init = fetchMock.mock.calls.at(-1)?.[1];
      expect(await new Response(init?.body).json()).toEqual(body === undefined ? {} : JSON.parse(body));
      expect(new Headers(init?.headers).get("content-type")).toBe("application/json");
    }
    const invalid = action === "desalocar" ? ['{"x":1}', '[]', '{'] : [undefined, '{}', '[]', '{', '{"role_equipe_id":0}', '{"role_equipe_id":-1}', '{"role_equipe_id":1.5}', '{"role_equipe_id":"1"}', '{"role_equipe_id":9007199254740992}', '{"role_equipe_id":1,"confirmar_avisos":"true"}', '{"role_equipe_id":1,"confirmar_avisos":1}', '{"role_equipe_id":1,"extra":2}'];
    for (const body of invalid) {
      const count = fetchMock.mock.calls.length;
      const response = await proxySiaRequest(mutationRequest(url, { method: "POST", body }), path);
      expect(response.status).toBe(400); expect(await response.json()).toEqual({ detail: "Corpo inválido." }); expect(fetchMock).toHaveBeenCalledTimes(count);
    }
  });
  it("rejeita caminhos e consultas antes de contatar o backend", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch");
    for (const path of [["trabalhos-encontros", "0", "alocar"], ["trabalhos-encontros", "-1", "alocar"], ["trabalhos-encontros", "abc", "alocar"], ["trabalhos-encontros", "1.5", "alocar"], ["trabalhos-encontros", "", "alocar"], ["trabalhos-encontros", "1", "outra"], ["trabalhos-encontros", "1", "alocar", "extra"]]) {
      const response = await proxySiaRequest(mutationRequest("/api/sia/trabalhos-encontros/1/alocar/", { method: "POST", body: "{}" }), path);
      expect(response.status).toBe(400);
    }
    for (const query of ["?x=1", "?x=1&x=2"]) expect((await proxySiaRequest(mutationRequest(`/api/sia/trabalhos-encontros/1/alocar/${query}`, { method: "POST", body: "{}" }), ["trabalhos-encontros", "1", "alocar"])).status).toBe(400);
    for (const method of ["GET", "PUT", "PATCH", "DELETE"]) expect((await proxySiaRequest(mutationRequest("/api/sia/trabalhos-encontros/1/alocar/", { method }), ["trabalhos-encontros", "1", "alocar"])).status).toBe(400);
    for (const path of [["trabalhos-encontros"], ["trabalhos-encontros", "1"]]) expect((await proxySiaRequest(request("/api/sia/trabalhos-encontros/", { method: "GET" }), path)).status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });
  it("exige CSRF e autenticação", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch"); const path = ["trabalhos-encontros", "1", "desalocar"];
    expect((await proxySiaRequest(request("/api/sia/trabalhos-encontros/1/desalocar/", { method: "POST" }), path)).status).toBe(403);
    const noSession = request("/api/sia/trabalhos-encontros/1/desalocar/", { method: "POST", headers: { origin: APP_ORIGIN, "x-csrf-token": "csrf-token", cookie: "sia_csrf=csrf-token" } }, "");
    expect((await proxySiaRequest(noSession, path)).status).toBe(401); expect(fetchMock).not.toHaveBeenCalled();
  });
});
