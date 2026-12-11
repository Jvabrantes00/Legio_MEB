export type QuadranteVersion = { id: number; numero: number; gerado_em: string; gerado_por: { nome: string }; schema_version: number; atual: boolean };

export function parseQuadranteVersion(value: unknown): QuadranteVersion {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Versão inválida.");
  const v = value as Record<string, unknown>;
  const author = v.gerado_por as Record<string, unknown> | null;
  if (!Number.isSafeInteger(v.id) || (v.id as number) <= 0 || !Number.isSafeInteger(v.numero) || (v.numero as number) <= 0 || !Number.isSafeInteger(v.schema_version) || (v.schema_version as number) <= 0 || typeof v.gerado_em !== "string" || Number.isNaN(Date.parse(v.gerado_em)) || !author || typeof author !== "object" || typeof author.nome !== "string" || typeof v.atual !== "boolean") throw new Error("Versão inválida.");
  return { id: v.id as number, numero: v.numero as number, gerado_em: v.gerado_em, gerado_por: { nome: author.nome }, schema_version: v.schema_version as number, atual: v.atual };
}

export function parseQuadranteVersions(value: unknown): QuadranteVersion[] {
  if (!Array.isArray(value) || value.length > 2) throw new Error("Histórico inválido.");
  return value.map(parseQuadranteVersion).sort((a, b) => b.numero - a.numero);
}
