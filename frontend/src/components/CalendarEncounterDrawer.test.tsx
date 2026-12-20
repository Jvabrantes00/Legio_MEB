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
