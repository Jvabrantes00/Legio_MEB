// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Encontros from "./page";
import { siaFetch } from "../../../lib/sia-api";

const state = vi.hoisted(() => ({
  session: { id: 1, username: "teste", roles: ["Fichas"], superuser: false },
  loading: false,
  error: null as string | null,
}));
vi.mock("../../../components/SiaSessionProvider", () => ({ useSiaSession: () => state }));
vi.mock("../../../lib/sia-api", () => ({ siaFetch: vi.fn() }));
vi.mock("react-hot-toast", () => ({ default: { success: vi.fn(), error: vi.fn() } }));

const fetchMock = vi.mocked(siaFetch);
const antigo = { id: 1, encontro: "Encontro antigo", tipo: "Escalada", data_referencia: "2028-01-01", data_exato: "1 de janeiro", local: "Local", status: "agendado" };
const recente = { ...antigo, id: 2, encontro: "Encontro recente", data_referencia: "2029-01-01", status: "em_agendamento" };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
const pagina = (results: unknown[], next: string | null = null, previous: string | null = null, count = results.length) => ({ count, next, previous, results });

describe("Lista de Encontros", () => {
  beforeEach(() => {
    state.session = { id: 1, username: "teste", roles: ["Fichas"], superuser: false };
    state.loading = false;
    state.error = null;
    fetchMock.mockReset();
  });
  afterEach(() => { cleanup(); vi.restoreAllMocks(); });

  it("apresenta carregamento, erro e acesso negado da sessão", () => {
    state.loading = true;
    const view = render(<Encontros />);
    expect(screen.getByText("Carregando sessão...")).toBeTruthy();
    state.loading = false;
    state.error = "Sessão indisponível";
    view.rerender(<Encontros />);
    expect(screen.getByText("Sessão indisponível")).toBeTruthy();
    state.error = null;
    state.session.roles = [];
    view.rerender(<Encontros />);
    expect(screen.getByText("Seu papel não permite acessar Encontros.")).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("mostra carregamento e lista vazia com paginação", async () => {
    let resolveFetch: (response: Response) => void = () => undefined;
    fetchMock.mockReturnValueOnce(new Promise<Response>((resolve) => { resolveFetch = resolve; }));
    render(<Encontros />);
    expect(screen.getByText("Carregando encontros...")).toBeTruthy();
    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    resolveFetch(json(pagina([])));
    expect(await screen.findByText("Nenhum encontro cadastrado.")).toBeTruthy();
    expect(screen.getByText("Página 1 · 0 encontro(s) no total")).toBeTruthy();
    expect((screen.getByRole("button", { name: "Anterior" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Próxima" }) as HTMLButtonElement).disabled).toBe(true);
  });

  it("mostra dados e ações de gestão e inverte a ordem por data", async () => {
    fetchMock.mockResolvedValue(json(pagina([antigo, recente])));
    render(<Encontros />);
    const table = await screen.findByRole("table");
    expect(within(table).getByText("Data do Encontro")).toBeTruthy();
    expect(within(table).getByText("Agendado")).toBeTruthy();
    expect(within(table).getAllByRole("link", { name: "Gerenciar" })).toHaveLength(2);
    expect(within(table).getAllByTitle("Excluir Encontro")).toHaveLength(2);
    expect(within(table).getAllByRole("row")[1].textContent).toContain("Encontro recente");
    await userEvent.setup().click(screen.getByTitle("Clique para inverter a ordem"));
    expect(within(table).getAllByRole("row")[1].textContent).toContain("Encontro antigo");
  });

  it("limita a consulta aos dados e ações permitidos", async () => {
    state.session.roles = ["Comunicação"];
    fetchMock.mockResolvedValue(json(pagina([{ id: 1, encontro: antigo.encontro, tipo: antigo.tipo, data_referencia: antigo.data_referencia }])));
    render(<Encontros />);
    expect((await screen.findByRole("link", { name: "Ver resumo" })).getAttribute("href")).toBe("/encontros/1");
    expect(screen.queryByText("Data do Encontro")).toBeNull();
    expect(screen.queryByText("Status")).toBeNull();
    expect(screen.queryByRole("button", { name: "+ Novo Encontro" })).toBeNull();
    expect(screen.queryByTitle("Excluir Encontro")).toBeNull();
  });

  it("navega entre páginas usando os controles retornados", async () => {
    fetchMock.mockImplementation((path) => Promise.resolve(json(path === "/encontros/?page=2"
      ? pagina([recente], null, "anterior", 2) : pagina([antigo], "proxima", null, 2))));
    const user = userEvent.setup();
    render(<Encontros />);
    await screen.findByText("Encontro antigo");
    await user.click(screen.getByRole("button", { name: "Próxima" }));
    await screen.findByText("Encontro recente");
    expect(screen.getByText("Página 2 · 2 encontro(s) no total")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledWith("/encontros/?page=2", { method: "GET" });
    await user.click(screen.getByRole("button", { name: "Anterior" }));
    await screen.findByText("Encontro antigo");
    expect(fetchMock).toHaveBeenLastCalledWith("/encontros/", { method: "GET" });
  });

  it("cancela o modal sem enviar e cria com o payload atual", async () => {
    fetchMock.mockImplementation((_path, options) => Promise.resolve(options?.method === "POST" ? json({ id: 3 }) : json(pagina([]))));
    const user = userEvent.setup();
    const view = render(<Encontros />);
    await screen.findByText("Nenhum encontro cadastrado.");
    await user.click(screen.getByRole("button", { name: "+ Novo Encontro" }));
    await user.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(screen.queryByRole("heading", { name: "Novo Encontro" })).toBeNull();
    expect(fetchMock.mock.calls.filter(([, options]) => options?.method === "POST")).toHaveLength(0);
    await user.click(screen.getByRole("button", { name: "+ Novo Encontro" }));
    await user.type(screen.getByPlaceholderText("Ex: Encontro XXXXXXX"), "Encontro novo");
    const date = view.container.querySelector<HTMLInputElement>('input[name="data_referencia"]');
    expect(date).not.toBeNull();
    fireEvent.change(date!, { target: { value: "2030-03-01" } });
    await user.type(screen.getByPlaceholderText("Ex: 19, 24, 25 e 26 de Julho"), "1 e 2 de março");
    await user.click(screen.getByRole("button", { name: "Salvar Encontro" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/encontros/", expect.objectContaining({
      method: "POST", body: JSON.stringify({ encontro: "Encontro novo", tipo: "Escalada", data_referencia: "2030-03-01", data_exato: "1 e 2 de março", local: "Nova Betânia", status: "em_agendamento" }),
    })));
    await waitFor(() => expect(screen.queryByRole("heading", { name: "Novo Encontro" })).toBeNull());
  });

  it("só exclui após confirmação e atualiza a lista", async () => {
    fetchMock.mockImplementation((_path, options) => Promise.resolve(options?.method === "DELETE" ? json({}) : json(pagina([antigo]))));
    const confirm = vi.spyOn(window, "confirm").mockReturnValueOnce(false).mockReturnValueOnce(true);
    const user = userEvent.setup();
    render(<Encontros />);
    await screen.findByText("Encontro antigo");
    await user.click(screen.getByTitle("Excluir Encontro"));
    expect(confirm).toHaveBeenCalledWith("Tem certeza que deseja excluir este encontro definitivamente?");
    expect(fetchMock.mock.calls.some(([, options]) => options?.method === "DELETE")).toBe(false);
    await user.click(screen.getByTitle("Excluir Encontro"));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/encontros/1/", { method: "DELETE" }));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([path, options]) => path === "/encontros/" && options?.method === "GET")).toHaveLength(2));
  });
});
