import { describe, expect, it } from "vitest";
import { isAllowedEncounterFormationRequest as allowed, parseEncounterFormationBody as body } from "./encounter-formation-bff";

describe("BFF de formação", () => {
  it("permite apenas as operações de formação", () => {
    for (const [method, path, query] of [["GET", ["sessoes-formativas"], "encontro=1"], ["GET", ["catalogo-formacao"], "encontro=1"], ["POST", ["sessoes-formativas"], ""], ["PATCH", ["sessoes-formativas", "1", "alterar-tema"], ""], ["GET", ["sessoes-formativas", "1", "palestrantes"], ""], ...["adicionar-palestrante", "remover-palestrante", "cancelar", "realizar"].map((action) => ["POST", ["sessoes-formativas", "1", action], ""]), ["GET", ["sessoes-formativas", "seletor-palestrantes"], "encontro=1&search=Ana&page=2"]] as [string, string[], string][]) expect(allowed(method, path, new URLSearchParams(query))).toBe(true);
  });
  it("rejeita métodos, caminhos e consultas inválidos", () => {
    for (const id of ["0", "-1", "abc", "..", "1/2", "1\\2"]) expect(allowed("POST", ["sessoes-formativas", id, "cancelar"])).toBe(false);
    for (const method of ["GET", "PUT", "DELETE", "PATCH"]) expect(allowed(method, ["sessoes-formativas", "1", "cancelar"])).toBe(false);
    expect(allowed("GET", ["sessoes-formativas", "1"])).toBe(false);
    expect(allowed("GET", ["sessoes-formativas", "1", "palestrantes", "extra"])).toBe(false);
    for (const query of ["", "encontro=0", "encontro=-1", "encontro=abc", "encontro=1&encontro=2", "encontro=1&extra=1"]) expect(allowed("GET", ["sessoes-formativas"], new URLSearchParams(query))).toBe(false);
    for (const query of ["search=Ana", "encontro=1&page=0", `encontro=1&search=${"a".repeat(101)}`]) expect(allowed("GET", ["sessoes-formativas", "seletor-palestrantes"], new URLSearchParams(query))).toBe(false);
  });
  it("rejeita corpos fora do contrato", () => {
    for (const [action, value] of [["criar", { encontro_id: 0, tema_codigo: "T" }], ["criar", { encontro_id: 1, tema_codigo: "T", extra: 1 }], ["adicionar-palestrante", {}], ["adicionar-palestrante", { perfil_alpinista_id: 1, nome_externo: "Ana" }], ["remover-palestrante", { palestrante_id: -1 }], ["realizar", { resultados: [] }], ["realizar", { resultados: [{ palestrante_id: 1, status: "previsto" }] }], ["realizar", { resultados: [{ palestrante_id: 1, status: "ministrou" }, { palestrante_id: 1, status: "nao_ministrou" }] }]] as [string, unknown][]) expect(() => body(value, action)).toThrow();
    expect(body({ encontro_id: 1, tema_codigo: "TEMA_1" }, "criar")).toEqual({ encontro_id: 1, tema_codigo: "TEMA_1" });
  });
});
