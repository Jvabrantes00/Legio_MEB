import { describe, expect, it } from "vitest";
import type { CalendarEncounterItem } from "./institutional-calendar";
import { janelaProximoEncontro, proximoEncontro } from "./proximo-encontro";

function item(id: number, datas: string[], overrides: Partial<CalendarEncounterItem> = {}): CalendarEncounterItem {
  return { categoria: "ENCONTRO", encontro_id: id, titulo: `Encontro ${id}`, tipo: "Escalada", status: "agendado", calendario_id: null, calendario_versao: null, origem_agenda: "CANONICA", confirmacao: "OFICIAL", dias: datas.map((data, ordem) => ({ id: null, data, ordem, rotulo: "", conflito: null })), agenda: [], pode_editar_calendario: false, ...overrides };
}

describe("próximo Encontro", () => {
  it("define janela de 365 dias, inclusive na virada de ano", () => {
    const janela = janelaProximoEncontro("2026-12-19");
    expect(janela).toEqual({ inicio: "2026-11-19", fim: "2027-11-19" });
    expect((Date.parse(janela.fim) - Date.parse(janela.inicio)) / 86400000).toBeLessThan(366);
  });
  it.each(["cancelado", "adiado", "finalizado"])("ignora status %s", (status) => {
    expect(proximoEncontro([item(1, ["2026-12-20"], { status })], "2026-12-19")).toBeNull();
  });
  it("ignora dias vazios e Encontro encerrado ontem", () => {
    expect(proximoEncontro([item(1, []), item(2, ["2026-12-18"])], "2026-12-19")).toBeNull();
  });
  it.each([["2026-12-18", "2026-12-20"], ["2026-12-19", "2026-12-20"], ["2026-12-18", "2026-12-19"]])("conta zero em andamento: %s a %s", (inicio, fim) => {
    expect(proximoEncontro([item(1, [fim, inicio])], "2026-12-19")).toMatchObject({ inicio, fim, diasQueFaltam: 0 });
  });
  it("escolhe menor início e desempata pelo menor id", () => {
    expect(proximoEncontro([item(3, ["2026-12-22"]), item(2, ["2026-12-21"]), item(1, ["2026-12-21"])], "2026-12-19")).toMatchObject({ nome: "Encontro 1", diasQueFaltam: 2 });
  });
  it("distingue datas provisórias de indeterminadas", () => {
    expect(proximoEncontro([item(1, ["2026-12-20"], { confirmacao: "PROVISORIA" })], "2026-12-19")?.provisorio).toBe(true);
    expect(proximoEncontro([item(1, ["2026-12-20"], { confirmacao: "INDETERMINADA" })], "2026-12-19")?.provisorio).toBe(false);
  });
  it("conta dias em UTC nas viradas de mês e ano", () => {
    expect(proximoEncontro([item(1, ["2027-01-02"])], "2026-12-31")?.diasQueFaltam).toBe(2);
    expect(proximoEncontro([item(1, ["2027-03-01"])], "2027-02-28")?.diasQueFaltam).toBe(1);
  });
});
