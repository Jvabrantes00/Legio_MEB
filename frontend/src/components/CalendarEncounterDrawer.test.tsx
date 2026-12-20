// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { CalendarEncounterItem } from "../lib/institutional-calendar";

const { siaFetchMock } = vi.hoisted(() => ({ siaFetchMock: vi.fn() }));
vi.mock("../lib/sia-api", () => ({ siaFetch: siaFetchMock }));

import { CalendarEncounterDrawer } from "./CalendarEncounterDrawer";

const encounter: CalendarEncounterItem = {
  categoria: "ENCONTRO", encontro_id: 7, titulo: "Escalada 2034", tipo: "Escalada",
  status: "em_agendamento", calendario_id: 10, calendario_versao: 1,
  origem_agenda: "CANONICA", confirmacao: "PROVISORIA", dias: [], agenda: [],
  pode_editar_calendario: true,
};

beforeEach(() => {
  siaFetchMock.mockResolvedValue(new Response(JSON.stringify({ itens: [] }), { status: 200 }));
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("Escape fecha só a confirmação quando aberta; depois fecha o painel", async () => {
  const user = userEvent.setup();
  const onClose = vi.fn();
  render(<CalendarEncounterDrawer encounter={encounter} canManage onClose={onClose} onChanged={vi.fn()} />);
  await waitFor(() => expect(siaFetchMock).toHaveBeenCalled());
  await user.click(screen.getByRole("button", { name: "Editar calendário" }));
  await user.click(screen.getByRole("button", { name: "Cancelar Encontro" }));
  expect(screen.getByRole("dialog", { name: "Cancelar este Encontro?" })).toBeTruthy();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog", { name: "Cancelar este Encontro?" })).toBeNull();
  expect(onClose).not.toHaveBeenCalled();
  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
});

it("mostra cabeçalho e ações conforme o perfil", async () => {
  const { rerender } = render(<CalendarEncounterDrawer encounter={encounter} canManage={false} onClose={vi.fn()} onChanged={vi.fn()} />);
  expect(screen.getByText("Encontro · Escalada")).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Escalada 2034" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Fechar detalhes" })).toBeTruthy();
  expect(screen.getByRole("link", { name: "Abrir Encontro completo" }).getAttribute("href")).toBe("/encontros/7");
  expect(screen.queryByRole("button", { name: "Editar calendário" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Oficializar agenda" })).toBeNull();
  rerender(<CalendarEncounterDrawer encounter={encounter} canManage onClose={vi.fn()} onChanged={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Editar calendário" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Oficializar agenda" })).toBeTruthy();
  await waitFor(() => expect(siaFetchMock).toHaveBeenCalled());
});

it("mantém a ordem das seções da Agenda no painel", async () => {
  const item = { id: "PRE_ENCONTRO:1", origem_id: 1, origem: "PRE_ENCONTRO", data: "2034-02-18", titulo: "Pré-Encontro", subtitulo: null, confirmacao: "PROVISORIA", publicavel_externamente: false, encontro_id: 7, conflito: null };
  siaFetchMock.mockResolvedValue(new Response(JSON.stringify({ itens: [item] }), { status: 200 }));
  render(<CalendarEncounterDrawer encounter={encounter} canManage={false} onClose={vi.fn()} onChanged={vi.fn()} />);
  await screen.findByRole("heading", { name: "Pré-Encontro" });
  const headings = screen.getAllByRole("heading", { level: 3 }).map((heading) => heading.textContent);
  expect(headings).toEqual(["Pré-Encontro", "Dias do Encontro", "Preparação", "Pós-Encontro"]);
  const date = document.querySelector('time[datetime="2034-02-18"]');
  expect(date).toBeTruthy();
  expect(date?.textContent).toBe("18sáb · fev");
});

it("rola até o início do editor ao abri-lo sem mover o foco", async () => {
  const scrollIntoView = vi.fn();
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: scrollIntoView });
  try {
    const user = userEvent.setup();
    render(<CalendarEncounterDrawer encounter={encounter} canManage onClose={vi.fn()} onChanged={vi.fn()} />);
    await waitFor(() => expect(siaFetchMock).toHaveBeenCalled());
    const button = screen.getByRole("button", { name: "Editar calendário" });
    await user.click(button);
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start" });
    expect(document.activeElement).toBe(button);
  } finally {
    Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
  }
});
