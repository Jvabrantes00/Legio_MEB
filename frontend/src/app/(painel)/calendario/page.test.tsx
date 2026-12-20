// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ fetch: vi.fn(), session: vi.fn(), view: vi.fn(), manage: vi.fn() }));
vi.mock("../../../components/SiaSessionProvider", () => ({ useSiaSession: mocks.session }));
vi.mock("../../../lib/sia-api", () => ({ siaFetch: mocks.fetch }));
vi.mock("../../../lib/sia-capabilities", () => ({ canViewInstitutionalCalendar: mocks.view, canManageInstitutionalCalendar: mocks.manage }));
vi.mock("../../../lib/institutional-calendar", async (original) => ({ ...await original<typeof import("../../../lib/institutional-calendar")>(), todayParts: () => ({ year: 2027, month: 2, day: 10 }) }));
vi.mock("../../../components/CalendarEncounterDrawer", () => ({ CalendarEncounterDrawer: () => null }));
vi.mock("../../../components/CalendarEncounterForm", () => ({ CalendarEncounterForm: () => null }));
vi.mock("../../../components/CalendarExportDialog", () => ({ CalendarExportDialog: () => null }));
import InstitutionalCalendarPage from "./page";

beforeEach(() => {
  mocks.session.mockReturnValue({ session: {}, loading: false, error: null });
  mocks.view.mockReturnValue(true);
  mocks.manage.mockReturnValue(true);
  mocks.fetch.mockResolvedValue({ ok: true, json: async () => ({ itens: [], conflitos: [], capabilities: { pode_gerir_calendario: true } }) });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("mostra estados de sessão e impede acesso sem permissão", () => {
  mocks.session.mockReturnValueOnce({ session: null, loading: true, error: null });
  const { rerender } = render(<InstitutionalCalendarPage />);
  expect(screen.getByText("Carregando sessão...")).toBeTruthy();
  mocks.session.mockReturnValueOnce({ session: null, loading: false, error: "Erro de sessão" });
  rerender(<InstitutionalCalendarPage />);
  expect(screen.getByRole("alert").textContent).toBe("Erro de sessão");
  mocks.view.mockReturnValue(false);
  rerender(<InstitutionalCalendarPage />);
  expect(screen.getByText("Seu papel não permite acessar o Calendário Institucional.")).toBeTruthy();
  expect(mocks.fetch).not.toHaveBeenCalled();
});

it("exibe vazio e navega entre mês e ano", async () => {
  render(<InstitutionalCalendarPage />);
  expect(await screen.findByText("Nenhum compromisso neste período.")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Próximo mês" }));
  expect(screen.getByRole("heading", { name: "Abril 2027" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Ano" }));
  expect(screen.getByRole("heading", { name: "2027" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Ano anterior" }));
  expect(screen.getByRole("heading", { name: "2026" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hoje" }));
  expect(screen.getByRole("heading", { name: "Março 2027" })).toBeTruthy();
});

it("permite nova tentativa após erro de carregamento", async () => {
  mocks.fetch.mockRejectedValueOnce(new Error("Falha fictícia"));
  render(<InstitutionalCalendarPage />);
  expect((await screen.findByRole("alert")).textContent).toContain("Falha fictícia");
  fireEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
  await waitFor(() => expect(screen.getByText("Nenhum compromisso neste período.")).toBeTruthy());
});
