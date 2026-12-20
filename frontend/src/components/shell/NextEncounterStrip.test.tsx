// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NextEncounterStrip } from "./NextEncounterStrip";

const mocks = vi.hoisted(() => ({ fetch: vi.fn(), state: { session: { id: 1, username: "teste", roles: ["Diretoria"], superuser: false }, loading: false, error: null as string | null } }));
vi.mock("../SiaSessionProvider", () => ({ useSiaSession: () => mocks.state }));
vi.mock("../../lib/sia-api", () => ({ siaFetch: mocks.fetch }));
vi.mock("../../lib/institutional-calendar", async (importOriginal) => ({ ...await importOriginal<typeof import("../../lib/institutional-calendar")>(), todayParts: () => ({ year: 2026, month: 11, day: 19 }) }));

function item(datas: string[], confirmacao = "OFICIAL") {
  return { categoria: "ENCONTRO", encontro_id: 1, titulo: "Encontro fictício", status: "agendado", confirmacao, dias: datas.map((data) => ({ data })) };
}
function resposta(itens: unknown[]) { return { ok: true, json: async () => ({ itens }) }; }
beforeEach(() => { mocks.fetch.mockReset(); mocks.state.loading = false; mocks.state.error = null; mocks.state.session.roles = ["Diretoria"]; });
afterEach(cleanup);

describe("NextEncounterStrip", () => {
  it("mostra nome, intervalo, contagem e marca provisória", async () => {
    mocks.fetch.mockResolvedValue(resposta([item(["2026-12-21", "2026-12-22"], "PROVISORIA")]));
    render(<NextEncounterStrip />);
    expect(await screen.findByText("Encontro fictício")).toBeTruthy();
    expect(screen.getByRole("region", { name: "Próximo Encontro" })).toBeTruthy();
    expect(screen.getByText(/21\/12 a 22\/12\/2026/)).toBeTruthy();
    expect(screen.getByText("Faltam 2 dias")).toBeTruthy();
    expect(screen.getByTitle("Data ainda sujeita a confirmação.").getAttribute("aria-hidden")).toBe("true");
    expect(screen.getByText("Data ainda sujeita a confirmação.")).toBeTruthy();
    expect(screen.queryByRole("link")).toBeNull();
  });
  it("mostra singular e data única", async () => {
    mocks.fetch.mockResolvedValue(resposta([item(["2026-12-20"])]));
    render(<NextEncounterStrip />);
    expect(await screen.findByText("Falta 1 dia")).toBeTruthy();
    expect(screen.getByText("20/12/2026")).toBeTruthy();
  });
  it("mostra Encontro em andamento com anos diferentes", async () => {
    mocks.fetch.mockResolvedValue(resposta([item(["2026-12-18", "2027-01-02"])]));
    render(<NextEncounterStrip />);
    expect(await screen.findByText("Acontecendo agora")).toBeTruthy();
    expect(screen.getByText("18/12/2026 a 02/01/2027")).toBeTruthy();
  });
  it("não busca durante carregamento ou sem permissão", () => {
    mocks.state.loading = true;
    const { rerender } = render(<NextEncounterStrip />);
    expect(screen.queryByLabelText("Próximo Encontro")).toBeNull();
    mocks.state.loading = false; mocks.state.session.roles = []; rerender(<NextEncounterStrip />);
    expect(mocks.fetch).not.toHaveBeenCalled();
    expect(screen.queryByLabelText("Próximo Encontro")).toBeNull();
  });
  it.each(["erro", "exceção", "inválido", "vazio"])("oculta a faixa em caso de %s", async (caso) => {
    if (caso === "erro") mocks.fetch.mockResolvedValue({ ok: false });
    if (caso === "exceção") mocks.fetch.mockRejectedValue(new Error("falha"));
    if (caso === "inválido") mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ itens: [null] }) });
    if (caso === "vazio") mocks.fetch.mockResolvedValue(resposta([]));
    render(<NextEncounterStrip />);
    await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(1));
    expect(screen.queryByLabelText("Próximo Encontro")).toBeNull();
  });
  it("busca uma vez na janela correta e cancela ao desmontar", async () => {
    mocks.fetch.mockResolvedValue(resposta([]));
    const { unmount } = render(<NextEncounterStrip />);
    await waitFor(() => expect(mocks.fetch).toHaveBeenCalledTimes(1));
    expect(mocks.fetch.mock.calls[0][0]).toBe("/calendario-institucional/?inicio=2026-11-19&fim=2027-11-19");
    const signal = mocks.fetch.mock.calls[0][1].signal as AbortSignal;
    expect(signal.aborted).toBe(false);
    unmount();
    expect(signal.aborted).toBe(true);
  });
});
