import { describe, expect, it } from "vitest";
import { countColorGroups, parseColorGroups, parseColorGroupParticipants } from "./encounter-color-groups-contract";

const group = { id: 1, encontro_id: 2, nome: "Azul", cor: "#1122AA", total: 1 };
const person = { pessoa_id: 3, nome: "Ana", grupo_id: 1 };

describe("contrato de grupos por cores", () => {
  it("interpreta listas válidas e conta grupos e pessoas sem grupo", () => {
    const groups = parseColorGroups([group]);
    const people = parseColorGroupParticipants([person, { pessoa_id: 4, nome: "Bia", grupo_id: null }]);
    expect(countColorGroups(groups, people)).toEqual({ groups: [{ ...group, count: 1 }], unassigned: 1 });
  });
  it("rejeita grupos com chaves, valores, ids ou cores inválidos", () => {
    for (const item of [{ ...group, extra: true }, { ...group, id: 0 }, { ...group, encontro_id: 1.5 }, { ...group, cor: "#aabbcc" }, { ...group, total: -1 }, { ...group, nome: null }]) expect(() => parseColorGroups([item])).toThrow();
    expect(() => parseColorGroups({})).toThrow();
  });
  it("rejeita encontristas com campos ausentes, extras ou ids inválidos", () => {
    for (const item of [{ ...person, contato: "x" }, { pessoa_id: 3, nome: "Ana" }, { ...person, grupo_id: 0 }, { ...person, pessoa_id: "3" }, { ...person, nome: null }]) expect(() => parseColorGroupParticipants([item])).toThrow();
  });
});
