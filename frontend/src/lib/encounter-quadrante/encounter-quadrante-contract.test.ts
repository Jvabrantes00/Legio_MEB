import { expect, it } from "vitest";
import { parseQuadranteVersions } from "./encounter-quadrante-contract";

it("descarta campos não permitidos, inclusive snapshot", () => {
  const result = parseQuadranteVersions([{ id: 1, numero: 1, gerado_em: "2030-01-01T00:00:00Z", gerado_por: { nome: "Pessoa", id: 42 }, schema_version: 2, atual: true, snapshot: { segredo: true } }]);
  expect(result).toEqual([{ id: 1, numero: 1, gerado_em: "2030-01-01T00:00:00Z", gerado_por: { nome: "Pessoa" }, schema_version: 2, atual: true }]);
});
