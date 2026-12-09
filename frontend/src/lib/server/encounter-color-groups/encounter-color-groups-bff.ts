const MAX_ID = "9223372036854775807";
const positiveId = (value: string | null): boolean => value !== null && /^[1-9]\d{0,18}$/.test(value)
  && (value.length < MAX_ID.length || value <= MAX_ID);
const positiveNumber = (value: unknown): boolean => Number.isSafeInteger(value) && (value as number) > 0;
const validName = (value: unknown): boolean => typeof value === "string" && value.length >= 1 && value.length <= 40 && value === value.trim() && !value.includes("\0");
const validColor = (value: unknown): boolean => typeof value === "string" && /^#[0-9A-F]{6}$/.test(value);

export function isAllowedEncounterColorGroupsRequest(method: string, path: readonly string[], query = new URLSearchParams()): boolean {
  const keys = [...query.keys()];
  if (path[0] !== "grupos-cores") return false;
  if (path.length === 1 || (path.length === 2 && path[1] === "encontristas")) {
    if (method === "GET") return keys.length === 1 && keys[0] === "encontro" && positiveId(query.get("encontro"));
    return path.length === 1 && method === "POST" && keys.length === 0;
  }
  if (path.length !== 2 || keys.length) return false;
  if (path[1] === "atribuir") return method === "POST";
  return positiveId(path[1]) && (method === "PATCH" || method === "DELETE");
}

export function parseEncounterColorGroupsBody(value: unknown, action: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Corpo inválido.");
  const body = value as Record<string, unknown>;
  const keys = Object.keys(body);
  const exact = (...expected: string[]) => keys.length === expected.length && expected.every((key) => keys.includes(key));
  if (action === "criar" && exact("encontro_id", "nome", "cor") && positiveNumber(body.encontro_id) && validName(body.nome) && validColor(body.cor)) return body;
  if (action === "editar" && keys.length > 0 && keys.every((key) => key === "nome" || key === "cor") && (!keys.includes("nome") || validName(body.nome)) && (!keys.includes("cor") || validColor(body.cor))) return body;
  if (action === "atribuir" && exact("encontro_id", "pessoa_id", "grupo_id") && positiveNumber(body.encontro_id) && positiveNumber(body.pessoa_id) && (body.grupo_id === null || positiveNumber(body.grupo_id))) return body;
  if (action === "remover" && exact()) return body;
  throw new Error("Corpo inválido.");
}
