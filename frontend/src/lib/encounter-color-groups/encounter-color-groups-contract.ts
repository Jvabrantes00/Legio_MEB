export type ColorGroup = { id: number; encontro_id: number; nome: string; cor: string; total: number };
export type ColorGroupParticipant = { pessoa_id: number; nome: string; grupo_id: number | null };
export const COLOR_GROUP_TYPES = ["Escalada", "Esppa"] as const;
export const COLOR_GROUP_EDITABLE_STATUSES = ["agendado", "em_preparacao", "em_andamento", "finalizado"] as const;

function record(value: unknown, keys: string[]): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Resposta de grupos por cores inválida.");
  const result = value as Record<string, unknown>;
  if (Object.keys(result).length !== keys.length || !keys.every((key) => Object.hasOwn(result, key))) throw new Error("Resposta de grupos por cores inválida.");
  return result;
}
function id(value: unknown): number {
  if (!Number.isSafeInteger(value) || (value as number) <= 0) throw new Error("Resposta de grupos por cores inválida.");
  return value as number;
}
function text(value: unknown): string {
  if (typeof value !== "string") throw new Error("Resposta de grupos por cores inválida.");
  return value;
}
function list<T>(value: unknown, parser: (item: unknown) => T): T[] {
  if (!Array.isArray(value)) throw new Error("Resposta de grupos por cores inválida.");
  return value.map(parser);
}
export function parseColorGroup(value: unknown): ColorGroup {
  const v = record(value, ["id", "encontro_id", "nome", "cor", "total"]);
  const cor = text(v.cor);
  if (!/^#[0-9A-F]{6}$/.test(cor) || !Number.isSafeInteger(v.total) || (v.total as number) < 0) throw new Error("Resposta de grupos por cores inválida.");
  return { id: id(v.id), encontro_id: id(v.encontro_id), nome: text(v.nome), cor, total: v.total as number };
}
export function parseColorGroupParticipant(value: unknown): ColorGroupParticipant {
  const v = record(value, ["pessoa_id", "nome", "grupo_id"]);
  return { pessoa_id: id(v.pessoa_id), nome: text(v.nome), grupo_id: v.grupo_id === null ? null : id(v.grupo_id) };
}
export const parseColorGroups = (value: unknown): ColorGroup[] => list(value, parseColorGroup);
export const parseColorGroupParticipants = (value: unknown): ColorGroupParticipant[] => list(value, parseColorGroupParticipant);
export function countColorGroups(groups: ColorGroup[], participants: ColorGroupParticipant[]) {
  return { groups: groups.map((group) => ({ ...group, count: participants.filter((person) => person.grupo_id === group.id).length })), unassigned: participants.filter((person) => person.grupo_id === null).length };
}
