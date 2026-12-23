// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ fetch: vi.fn(), session: vi.fn(), view: vi.fn(), manage: vi.fn() }));
vi.mock("next/navigation", () => ({ useSearchParams: () => searchParamsMock() }));
const searchParamsMock = vi.hoisted(() => vi.fn((): URLSearchParams | null => null));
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

it("abre a data informada e consulta o intervalo do mês", async () => {
  searchParamsMock.mockReturnValueOnce(new URLSearchParams("data=2030-03-12"));
  render(<InstitutionalCalendarPage />);
  expect(screen.getByRole("heading", { name: "Março 2030" })).toBeTruthy();
  expect(await screen.findByText("Dia selecionado")).toBeTruthy();
  expect(screen.getByRole("button", { name: "Selecionar 12/03/2030" }).parentElement?.className).toContain("ring-sia-acao");
  await waitFor(() => expect(mocks.fetch).toHaveBeenCalledWith("/calendario-institucional/?inicio=2030-02-25&fim=2030-04-07", expect.anything()));
});

it.each(["2030-02-30", "2030-3-12", "1999-12-31", "2101-01-01", "2030-03-12x"])("ignora a data inválida %s", (date) => {
  searchParamsMock.mockReturnValueOnce(new URLSearchParams({ data: date }));
  render(<InstitutionalCalendarPage />);
  expect(screen.getByRole("heading", { name: "Março 2027" })).toBeTruthy();
  expect(screen.queryByText("Dia selecionado")).toBeNull();
});

it("volta ao mês e dia de hoje após abrir por data", async () => {
  searchParamsMock.mockReturnValueOnce(new URLSearchParams("data=2030-03-12"));
  render(<InstitutionalCalendarPage />);
  expect(await screen.findByText("Dia selecionado")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Hoje" }));
  expect(screen.getByRole("heading", { name: "Março 2027" })).toBeTruthy();
  await waitFor(() => expect(screen.getByRole("button", { name: "Selecionar 10/03/2027" }).parentElement?.className).toContain("ring-sia-acao"));
});
