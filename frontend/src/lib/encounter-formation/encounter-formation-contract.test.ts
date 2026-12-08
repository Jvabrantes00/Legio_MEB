import { describe, expect, it } from "vitest";
import { parseFormationCatalog, parseFormationSelector, parseFormationSessions } from "./encounter-formation-contract";

describe("contratos de formação", () => {
  it("aceita campos adicionais e valida sessão e palestrante", () => {
    const speaker = { id: 2, perfil_alpinista_id: 3, nome_alpinista: "Ana", nome_externo: "", status: "previsto", ministrou_em: null, criado_em: "data", atualizado_em: "data", extra: true };
    const session = { id: 1, encontro_id: 4, tema_codigo: "TEMA", titulo_snapshot: "Tema", tipo_conteudo: "palestra", status: "planejada", realizada_em: null, palestrantes: [speaker], criado_em: "data", atualizado_em: "data", extra: true };
    expect(parseFormationSessions([session])[0].palestrantes[0].nome_alpinista).toBe("Ana");
    expect(() => parseFormationSessions([{ ...session, status: "aberta" }])).toThrow();
    expect(() => parseFormationSessions([{ ...session, palestrantes: [{ ...speaker, status: "ausente" }] }])).toThrow();
  });
  it("valida catálogo e paginação do seletor", () => {
    expect(parseFormationCatalog([{ tema_codigo: "T", titulo: "Tema", tipo: "palestra", ordem: 1, bloco: "A", extra: true }])).toHaveLength(1);
    expect(parseFormationSelector({ count: 1, next: null, previous: null, results: [{ perfil_alpinista_id: 2, nome: "Ana", extra: 1 }] }).results[0].nome).toBe("Ana");
    expect(() => parseFormationSelector({ count: 1, results: [] })).toThrow();
  });
});
