// @vitest-environment jsdom

import { act, cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { siaFetch } from "../lib/sia-api";
import type { EncounterAgendaItem } from "../lib/institutional-calendar";
import { EncounterAgendaSection } from "./EncounterAgendaSection";

vi.mock("../lib/sia-api", () => ({ siaFetch: vi.fn() }));

const mockedFetch = vi.mocked(siaFetch);

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function item(overrides: Partial<EncounterAgendaItem>): EncounterAgendaItem {
  return {
    id: "1",
    origem_id: 1,
    origem: "PRE_ENCONTRO",
    data: "2030-01-01",
    titulo: "Pré-Encontro",
    subtitulo: null,
    confirmacao: "OFICIAL",
    publicavel_externamente: false,
    encontro_id: 37,
    conflito: null,
    ...overrides,
  };
}

describe("Agenda do Encontro", () => {
  beforeEach(() => mockedFetch.mockReset());
  afterEach(() => cleanup());

  it("mostra carregamento e consulta a agenda do encontro", async () => {
    let resolveResponse: (response: Response) => void = () => undefined;
    mockedFetch.mockReturnValueOnce(new Promise<Response>((resolve) => {
      resolveResponse = resolve;
    }));

    render(<EncounterAgendaSection encontroId={37} />);
    expect(screen.getByRole("status").textContent).toBe("Carregando Agenda...");
    await waitFor(() => expect(mockedFetch).toHaveBeenCalledWith(
      "/calendario-institucional/encontros/37/agenda/",
      { signal: expect.any(AbortSignal) },
    ));
    await act(async () => resolveResponse(json({ encontro_id: 37, itens: [] })));
    expect(await screen.findByText("Nenhum item de Agenda cadastrado.")).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("agrupa e ordena os itens e preserva a apresentação dos subtítulos", async () => {
    mockedFetch.mockResolvedValueOnce(json({ encontro_id: 37, itens: [
      item({ id: "2", data: "2030-01-03", titulo: "Segundo", subtitulo: "Detalhe" }),
      item({ id: "1", data: "2030-01-01", titulo: "Primeiro" }),
      item({ id: "3", origem: "DIA_ENCONTRO", titulo: "Dia do Encontro", subtitulo: "Subtítulo oculto" }),
      item({ id: "4", origem: "REUNIAO_PREPARATORIA", titulo: "1ª Reunião" }),
    ] }));
    render(<EncounterAgendaSection encontroId="37" />);

    const group = await screen.findByRole("region", { name: "Pré-Encontro" });
    expect(within(group).getAllByRole("listitem").map((row) => row.textContent)).toEqual([
      expect.stringContaining("Primeiro"),
      expect.stringContaining("Segundo"),
    ]);
    expect(within(group).getByText("Detalhe")).toBeTruthy();
    expect(screen.getByText("Dia do Encontro")).toBeTruthy();
    expect(screen.queryByText("Subtítulo oculto")).toBeNull();
    expect(screen.getByText("1ª Preparatória")).toBeTruthy();
    expect(within(screen.getByRole("region", { name: "Pós-Encontro" })).getByText("Nenhum item.")).toBeTruthy();
  });

  it("mostra erro de permissão e permite tentar novamente", async () => {
    mockedFetch
      .mockResolvedValueOnce(json({}, 403))
      .mockResolvedValueOnce(json({ encontro_id: 37, itens: [] }));
    const user = userEvent.setup();
    render(<EncounterAgendaSection encontroId={37} />);

    expect((await screen.findByRole("alert")).textContent).toContain("Você não tem permissão para realizar esta ação.");
    expect(screen.queryByText("Nenhum item de Agenda cadastrado.")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(await screen.findByText("Nenhum item de Agenda cadastrado.")).toBeTruthy();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(mockedFetch).toHaveBeenCalledTimes(2);
  });
});
