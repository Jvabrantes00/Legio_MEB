import { describe, expect, it } from "vitest";
import { isAllowedEncounterColorGroupsRequest as allowed, parseEncounterColorGroupsBody as parse } from "./encounter-color-groups-bff";

describe("BFF de grupos por cores", () => {
  it("permite somente os métodos, caminhos e consultas publicados", () => {
    for (const [method, path, query] of [["GET", ["grupos-cores"], "encontro=1"], ["GET", ["grupos-cores", "encontristas"], "encontro=9223372036854775807"], ["POST", ["grupos-cores"], ""], ["POST", ["grupos-cores", "atribuir"], ""], ["PATCH", ["grupos-cores", "1"], ""], ["DELETE", ["grupos-cores", "9223372036854775807"], ""]] as [string, string[], string][]) expect(allowed(method, path, new URLSearchParams(query))).toBe(true);
    for (const [method, path, query] of [["GET", ["grupos-cores"], ""], ["GET", ["grupos-cores"], "encontro=1&extra=1"], ["GET", ["grupos-cores"], "encontro=1&encontro=2"], ["GET", ["grupos-cores"], "encontro=01"], ["GET", ["grupos-cores"], "encontro=9223372036854775808"], ["POST", ["grupos-cores"], "encontro=1"], ["PUT", ["grupos-cores", "1"], ""], ["DELETE", ["grupos-cores", "0"], ""], ["PATCH", ["grupos-cores", "01"], ""], ["PATCH", ["grupos-cores", "9223372036854775808"], ""], ["PATCH", ["grupos-cores", ".."], ""], ["GET", ["grupos-cores", "1"], ""]] as [string, string[], string][]) expect(allowed(method, path, new URLSearchParams(query))).toBe(false);
  });
  it("aceita criação, edição parcial, atribuição e remoção válidas", () => {
    expect(parse({ encontro_id: 1, nome: "Azul", cor: "#AABBCC" }, "criar")).toBeTruthy();
    for (const value of [{ nome: "Azul" }, { cor: "#AABBCC" }, { nome: "Azul", cor: "#AABBCC" }]) expect(parse(value, "editar")).toEqual(value);
    for (const grupo_id of [null, 2]) expect(parse({ encontro_id: 1, pessoa_id: 3, grupo_id }, "atribuir")).toBeTruthy();
    expect(parse({}, "remover")).toEqual({});
  });
  it("rejeita PATCH vazio, nomes, cores, ids e chaves inválidos", () => {
    for (const value of [{}, { nome: "" }, { nome: " Azul" }, { nome: "Azul " }, { nome: "a\0b" }, { nome: "a".repeat(41) }, { cor: "#aabbcc" }, { cor: "#ABC" }, { nome: "Azul", extra: 1 }]) expect(() => parse(value, "editar")).toThrow();
    expect(() => parse({ encontro_id: 1, nome: "Azul", cor: "#AABBCC", extra: 1 }, "criar")).toThrow();
    for (const id of [0, -1, 1.5, "1", Number.MAX_SAFE_INTEGER + 1]) expect(() => parse({ encontro_id: id, pessoa_id: 1, grupo_id: null }, "atribuir")).toThrow();
    expect(parse({ encontro_id: Number.MAX_SAFE_INTEGER, pessoa_id: 1, grupo_id: null }, "atribuir")).toBeTruthy();
    expect(() => parse({ extra: 1 }, "remover")).toThrow();
  });
});
