const positive = (value: string | null) => value !== null && /^[1-9]\d*$/.test(value);
const positiveNumber = (value: unknown) => Number.isSafeInteger(value) && (value as number) >  0;
const theme = (value: unknown) => typeof value === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(value);

export function isAllowedEncounterFormationRequest(method: string, path: readonly string[], query = new URLSearchParams()): boolean {
  const keys = [...query.keys()];
  if (new Set(keys).size !== keys.length) return false;
  if (path.length === 1 && ["sessoes-formativas", "catalogo-formacao"].includes(path[0])) {
    if (method === "GET") return keys.length === 1 && positive(query.get("encontro"));
    return path[0] === "sessoes-formativas" && method === "POST" && keys.length === 0;
  }
  if (path.length === 2 && path[0] === "sessoes-formativas" && path[1] === "seletor-palestrantes") {
    const search = query.get("search");
    return method === "GET" && keys.every((key) => ["encontro", "search", "page"].includes(key))
      && positive(query.get("encontro")) && (!query.has("page") || positive(query.get("page")))
      && (search === null || (search === search.trim() && search.length <= 100 && !search.includes("\0")));
  }
  if (path.length !== 3 || path[0] !== "sessoes-formativas" || !positive(path[1]) || keys.length) return false;
  return (path[2] === "palestrantes" && method === "GET")
    || (path[2] === "alterar-tema" && method === "PATCH")
    || (["adicionar-palestrante", "remover-palestrante", "cancelar", "realizar"].includes(path[2]) && method === "POST");
}

export function parseEncounterFormationBody(value: unknown, action: string): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Corpo inválido.");
  const body = value as Record<string, unknown>;
  const keys = Object.keys(body);
  const exact = (...expected: string[]) => keys.length === expected.length && expected.every((key) => keys.includes(key));
  if (action === "criar" && exact("encontro_id", "tema_codigo") && positiveNumber(body.encontro_id) && theme(body.tema_codigo)) return body;
  if (action === "alterar-tema" && exact("tema_codigo") && theme(body.tema_codigo)) return body;
  if (action === "adicionar-palestrante") {
    if (exact("perfil_alpinista_id") && positiveNumber(body.perfil_alpinista_id)) return body;
    if (exact("nome_externo") && typeof body.nome_externo === "string" && body.nome_externo === body.nome_externo.trim() && body.nome_externo.length >= 1 && body.nome_externo.length <= 255) return body;
  }
  if (action === "remover-palestrante" && exact("palestrante_id") && positiveNumber(body.palestrante_id)) return body;
  if (action === "cancelar" && exact()) return body;
  if (action === "realizar" && exact("resultados") && Array.isArray(body.resultados) && body.resultados.length >= 1 && body.resultados.length <= 50) {
    const ids = new Set<number>();
    for (const item of body.resultados) {
      if (!item || typeof item !== "object" || Array.isArray(item) || Object.keys(item).length !== 2 || !positiveNumber(item.palestrante_id) || !["ministrou", "nao_ministrou"].includes(item.status) || ids.has(item.palestrante_id)) throw new Error("Corpo inválido.");
      ids.add(item.palestrante_id);
    }
    return body;
  }
  throw new Error("Corpo inválido.");
}
