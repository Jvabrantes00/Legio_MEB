export type FormationSpeaker = { id: number; perfil_alpinista_id: number | null; nome_alpinista: string | null; nome_externo: string; status: "previsto" | "ministrou" | "nao_ministrou"; ministrou_em: string | null; criado_em: string; atualizado_em: string };
export type FormationSession = { id: number; encontro_id: number; tema_codigo: string; titulo_snapshot: string; tipo_conteudo: string; status: "planejada" | "realizada" | "cancelada"; realizada_em: string | null; palestrantes: FormationSpeaker[]; criado_em: string; atualizado_em: string };
export type FormationTheme = { tema_codigo: string; titulo: string; tipo: string; ordem: number; bloco: string };
export type FormationSelector = { count: number; next: string | null; previous: string | null; results: { perfil_alpinista_id: number; nome: string }[] };

function record(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Resposta de formação inválida.");
  return value as Record<string, unknown>;
}
function str(value: unknown): string { if (typeof value !== "string") throw new Error("Resposta de formação inválida."); return value; }
function nullableStr(value: unknown): string | null { return value === null ? null : str(value); }
function num(value: unknown): number { if (!Number.isSafeInteger(value) || (value as number) < 0) throw new Error("Resposta de formação inválida."); return value as number; }
function list<T>(value: unknown, parse: (item: unknown) => T): T[] { if (!Array.isArray(value)) throw new Error("Resposta de formação inválida."); return value.map(parse); }
function choice<T extends string>(value: unknown, options: readonly T[]): T { if (typeof value !== "string" || !options.includes(value as T)) throw new Error("Resposta de formação inválida."); return value as T; }

export function parseFormationSpeaker(value: unknown): FormationSpeaker {
  const v = record(value);
  return { id: num(v.id), perfil_alpinista_id: v.perfil_alpinista_id === null ? null : num(v.perfil_alpinista_id), nome_alpinista: nullableStr(v.nome_alpinista), nome_externo: str(v.nome_externo), status: choice(v.status, ["previsto", "ministrou", "nao_ministrou"] as const), ministrou_em: nullableStr(v.ministrou_em), criado_em: str(v.criado_em), atualizado_em: str(v.atualizado_em) };
}
export function parseFormationSession(value: unknown): FormationSession {
  const v = record(value);
  return { id: num(v.id), encontro_id: num(v.encontro_id), tema_codigo: str(v.tema_codigo), titulo_snapshot: str(v.titulo_snapshot), tipo_conteudo: str(v.tipo_conteudo), status: choice(v.status, ["planejada", "realizada", "cancelada"] as const), realizada_em: nullableStr(v.realizada_em), palestrantes: list(v.palestrantes, parseFormationSpeaker), criado_em: str(v.criado_em), atualizado_em: str(v.atualizado_em) };
}
export const parseFormationSessions = (value: unknown) => list(value, parseFormationSession);
export function parseFormationCatalog(value: unknown): FormationTheme[] {
  return list(value, (item) => { const v = record(item); return { tema_codigo: str(v.tema_codigo), titulo: str(v.titulo), tipo: str(v.tipo), ordem: num(v.ordem), bloco: str(v.bloco) }; });
}
export function parseFormationSelector(value: unknown): FormationSelector {
  const v = record(value);
  return { count: num(v.count), next: nullableStr(v.next), previous: nullableStr(v.previous), results: list(v.results, (item) => { const result = record(item); return { perfil_alpinista_id: num(result.perfil_alpinista_id), nome: str(result.nome) }; }) };
}
