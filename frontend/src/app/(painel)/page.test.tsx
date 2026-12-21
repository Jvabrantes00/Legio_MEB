// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ fetch: vi.fn(), session: vi.fn(), view: vi.fn() }));
vi.mock("../../components/SiaSessionProvider", () => ({ useSiaSession: mocks.session }));
vi.mock("../../lib/sia-api", () => ({ siaFetch: mocks.fetch }));
vi.mock("../../lib/sia-capabilities", () => ({ canViewDashboard: mocks.view }));
import Dashboard from "./page";

const base = { usuarioLogado: "Pessoa fictícia", coordenacoes: [], totalAlpinistas: 12, proximosEncontros: [] };

beforeEach(() => {
  mocks.session.mockReturnValue({ session: {}, loading: false, error: null });
  mocks.view.mockReturnValue(true);
  mocks.fetch.mockResolvedValue({ ok: true, json: async () => base });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); });

it("exibe estados da sessão e não consulta o panorama sem permissão", () => {
  mocks.view.mockReturnValue(false);
  mocks.session.mockReturnValueOnce({ session: null, loading: true, error: null });
  const { rerender } = render(<Dashboard />);
  expect(screen.getByText("Carregando sessão...")).toBeTruthy();
  mocks.session.mockReturnValueOnce({ session: null, loading: false, error: "Erro de sessão" });
  rerender(<Dashboard />);
  expect(screen.getByRole("alert").textContent).toBe("Erro de sessão");
  rerender(<Dashboard />);
  expect(screen.getByText("Seu papel não permite acessar o dashboard. Use os módulos disponíveis no menu.")).toBeTruthy();
  expect(mocks.fetch).not.toHaveBeenCalled();
});

it("mostra somente os cartões enviados para o papel e o encontro futuro", async () => {
  mocks.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ...base, visaoGeral: { ativos: 8, pendentes: 3, inativos: 1 }, proximosEncontros: [{ nome: "Encontro fictício", data: "01/02/2027" }] }) });
  render(<Dashboard />);
  expect(screen.getByText("Carregando panorama do sistema...")).toBeTruthy();
  expect(await screen.findByText("Bem-vindo, Pessoa fictícia!")).toBeTruthy();
  for (const texto of ["Total de Alpinistas", "Membros ativos", "Membros pendentes", "Membros inativos", "Próximo Encontro", "Encontro fictício", "01/02/2027"]) expect(screen.getByText(texto)).toBeTruthy();
  expect(screen.queryByText("Fichas pendentes")).toBeNull();
  expect(mocks.fetch).toHaveBeenCalledWith("/dashboard-stats/", expect.objectContaining({ signal: expect.any(AbortSignal) }));
});

it("mostra fichas quando enviadas, encontro vazio e links dos módulos", async () => {
  mocks.fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ ...base, moduloFichas: { fichasPendentes: 4, alertaFichas: "" } }) });
  render(<Dashboard />);
  expect(await screen.findByText("Fichas pendentes")).toBeTruthy();
  expect(screen.getByText("4")).toBeTruthy();
  expect(screen.queryByText("Membros ativos")).toBeNull();
  expect(screen.getByText("Nenhum encontro futuro")).toBeTruthy();
  for (const [nome, href] of [["Alpinistas", "/alpinistas"], ["Encontros", "/encontros"], ["Calendário", "/calendario"]]) expect(screen.getByRole("link", { name: nome }).getAttribute("href")).toBe(href);
});

it("mostra o erro de carregamento sem nova tentativa", async () => {
  mocks.fetch.mockRejectedValueOnce(new Error("Falha fictícia"));
  render(<Dashboard />);
  expect((await screen.findByRole("alert")).textContent).toBe("Falha fictícia");
  expect(screen.queryByRole("button", { name: "Tentar novamente" })).toBeNull();
});
