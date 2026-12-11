const MAX_ID = "9223372036854775807";
const validId = (value: string | null) => value !== null && /^[1-9]\d{0,18}$/.test(value) && (value.length < MAX_ID.length || value <= MAX_ID);
const validNumber = (value: unknown) => Number.isSafeInteger(value) && (value as number) > 0;

export function isAllowedQuadranteRequest(method: string, path: readonly string[], query: URLSearchParams): boolean {
  if (path[0] !== "quadrante-versoes") return false;
  const keys = [...query.keys()];
  if (path.length === 1) {
    if (method === "GET") return keys.length === 1 && keys[0] === "encontro" && validId(query.get("encontro"));
    return method === "POST" && keys.length === 0;
  }
  if (method !== "GET" || path.length !== 4 || !validId(path[1]) || path[2] !== "pdf") return false;
  if (path[3] === "detalhado-saude") return keys.length === 1 && keys[0] === "motivo" && ["cuidado_encontro", "preparacao_encontro", "emergencia", "suporte_tecnico"].includes(query.get("motivo") ?? "");
  return keys.length === 0 && (path[3] === "resumido" || path[3] === "detalhado");
}

export function parseQuadranteBody(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Corpo inválido.");
  const body = value as Record<string, unknown>;
  if (Object.keys(body).some((key) => !["encontro_id", "justificativa", "confirmar_remocao_id"].includes(key)) || !validNumber(body.encontro_id)) throw new Error("Corpo inválido.");
  if ("confirmar_remocao_id" in body && !validNumber(body.confirmar_remocao_id)) throw new Error("Corpo inválido.");
  if ("justificativa" in body && (typeof body.justificativa !== "string" || body.justificativa.length > 500 || body.justificativa.includes("\0"))) throw new Error("Corpo inválido.");
  return body;
}
