// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import AlpinistasPage from "./page";
import { siaFetch } from "../../../lib/sia-api";

const state = vi.hoisted(() => ({ session: { id: 1, username: "pessoa-teste", roles: ["Fichas"], superuser: false }, loading: false, error: null }));
vi.mock("../../../components/SiaSessionProvider", () => ({ useSiaSession: () => state }));
vi.mock("../../../lib/sia-api", () => ({ siaFetch: vi.fn() }));
const fetchMock = vi.mocked(siaFetch);
const pessoa = { id: 1, nome: "Ana Fictícia", foto: null, cpf: null, email: "ana@example.test", telefone: "123456", dataNascimento: null, endereco: null, nomePai: null, telefonePai: null, nomeMae: null, telefoneMae: null, restricaoSaude: null, medicacao: null, conheciaEscalada: null, grupo: "Grupo fictício", status: "ativo", batizado: null, primeira_comunhao: null, crismado: null, eh_violeiro: true, canta: true, is_neurodivergente: false, tipo_neurodivergente: null, idade_atual: 23, encontros_realizados: [], historico_equipes: [{ nome_encontro: "Encontro fictício", equipe: "Equipe fictícia", tipo_encontro: "geral", data: null, cor_grupo: null }], historico_eventos: [] };
const outra = { ...pessoa, id: 2, nome: "Zélia Fictícia", email: "zelia@example.test", idade_atual: 27, status: "pendente", eh_violeiro: false, canta: false, historico_equipes: [] };
const resumo = { id: 3, nome: "Bia Fictícia", foto: null, idade: 20, grupo: "Grupo fictício", whatsapp: "987654", batizado: null, primeira_comunhao: null, crismado: null, musica: { violeiro: true, canta: false } };
const json = (body: unknown) => new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
const pagina = (results: unknown[]) => ({ count: results.length, next: null, previous: null, results });

beforeEach(() => { state.session.roles = ["Fichas"]; fetchMock.mockReset(); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe("Alpinistas", () => {
  it("exibe colunas de gestão, ordena Z-A e filtra por situação", async () => {
    fetchMock.mockImplementation(async () => json(pagina([pessoa, outra])));
    render(<AlpinistasPage />);
    const table = await screen.findByRole("table");
    for (const coluna of ["Alpinista", "Idade", "Grupo", "Telefone", "Trabalhos", "Música", "Situação", "Ações"]) expect(within(table).getByRole("columnheader", { name: coluna })).toBeTruthy();
    expect(within(table).getByText("ana@example.test")).toBeTruthy();
    expect(within(table).getByText("23")).toBeTruthy();
    expect(within(table).getByText("Violeiro")).toBeTruthy();
    expect(within(table).getByText("Canta")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Ordem"), { target: { value: "Z-A" } });
    expect(within(table).getAllByRole("row")[1].textContent).toContain("Zélia Fictícia");
    for (const nome of ["Todos", "Ativos", "Pendentes", "Inativos"]) expect(screen.getByRole("button", { name: nome })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Pendentes" }));
    expect(screen.getByRole("button", { name: "Pendentes" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.queryByText("Ana Fictícia")).toBeNull();
    expect(screen.getByText("Zélia Fictícia")).toBeTruthy();
  });

  it("usa o termo da resposta para o estado vazio durante nova digitação", async () => {
    fetchMock.mockImplementation(async () => json(pagina([])));
    render(<AlpinistasPage />);
    await screen.findByText("Nenhum alpinista cadastrado.");
    const busca = screen.getByPlaceholderText("Buscar por nome, e-mail ou telefone...");
    fireEvent.change(busca, { target: { value: "ausente" } });
    expect(screen.getByText("Nenhum alpinista cadastrado.")).toBeTruthy();
    await screen.findByText("Nenhum alpinista encontrado.");
    fireEvent.change(busca, { target: { value: "" } });
    expect(screen.getByText("Nenhum alpinista encontrado.")).toBeTruthy();
    await screen.findByText("Nenhum alpinista cadastrado.");
  });

  it("recarrega a primeira página com a busca atual após salvar", async () => {
    fetchMock.mockImplementation(async (_path, options) => json(options?.method === "POST" ? {} : pagina([])));
    render(<AlpinistasPage />);
    await screen.findByText("Nenhum alpinista cadastrado.");
    fireEvent.change(screen.getByPlaceholderText("Buscar por nome, e-mail ou telefone..."), { target: { value: "Ana" } });
    await screen.findByText("Nenhum alpinista encontrado.");
    fireEvent.click(screen.getByRole("button", { name: "Novo Alpinista" }));
    for (const [name, value] of [["nome", "Ana Fictícia"], ["email", "ana@example.test"], ["telefone", "123456"]]) fireEvent.change(document.querySelector(`[name="${name}"]`)!, { target: { value } });
    fireEvent.submit(document.querySelector("form#form-alpinista")!);
    await waitFor(() => expect(fetchMock.mock.calls.some(([path, options]) => path === "/alpinistas/?search=Ana" && !options)).toBe(true));
    await waitFor(() => expect(fetchMock.mock.calls.some(([, options]) => options?.method === "POST")).toBe(true));
    await waitFor(() => expect(fetchMock.mock.calls.filter(([path, options]) => path === "/alpinistas/?search=Ana" && !options).length).toBe(2));
  });

  it("mostra blocos e contagens na ficha completa", async () => {
    const completo = { ...pessoa, dataNascimento: "2003-02-01", endereco: "Rua fictícia", restricaoSaude: "Restrição fictícia", medicacao: "Medicação fictícia", is_neurodivergente: true, tipo_neurodivergente: "Tipo fictício", encontros_realizados: [{ tipo: "geral", nome_encontro: "Encontro de teste", data: null, cor_grupo: null }], historico_eventos: [{ nome_evento: "Evento de teste", data: null }] };
    fetchMock.mockImplementation(async () => json(pagina([completo])));
    render(<AlpinistasPage />);
    fireEvent.click(await screen.findByText("Ana Fictícia"));
    const ficha = screen.getByRole("dialog", { name: "Ana Fictícia" });
    for (const titulo of ["Dados pessoais", "Contato", "Filiação", "Vida sacramental", "Música", "Cuidado e saúde", "Caminho no Movimento"]) expect(within(ficha).getByRole("heading", { name: titulo })).toBeTruthy();
    expect(within(ficha).getByText("01/02/2003")).toBeTruthy();
    for (const valor of ["Rua fictícia", "Restrição fictícia", "Medicação fictícia", "Tipo fictício", "Encontro de teste", "Equipe fictícia", "Evento de teste"]) expect(within(ficha).getByText(valor)).toBeTruthy();
    for (const nome of ["Clique para ver todos os encontros", "Clique para ver todos os trabalhos", "Clique para ver todos os eventos"]) expect(within(ficha).getByTitle(nome).textContent).toContain("1");
    expect(within(ficha).queryByText("CPF")).toBeNull();
  });

  it("apresenta seções do formulário e status apenas ao editar", async () => {
    fetchMock.mockImplementation(async () => json(pagina([pessoa])));
    render(<AlpinistasPage />);
    await screen.findByText("Ana Fictícia");
    fireEvent.click(screen.getByRole("button", { name: "Novo Alpinista" }));
    let dialogo = screen.getByRole("dialog", { name: "Cadastrar Novo Alpinista" });
    for (const nome of ["Identificação", "Contato", "Filiação e responsáveis", "Vida sacramental", "Movimento", "Cuidado e saúde"]) expect(within(dialogo).getByRole("heading", { name: nome })).toBeTruthy();
    expect(within(dialogo).queryByLabelText("Status")).toBeNull();
    fireEvent.click(within(dialogo).getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Ações de Ana Fictícia" }));
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    dialogo = screen.getByRole("dialog", { name: "Editar Alpinista" });
    expect(within(dialogo).getByLabelText("Status")).toBeTruthy();
  });

  it("remove o prefixo apenas na exibição e preserva o telefone ao editar", async () => {
    fetchMock.mockImplementation(async () => json(pagina([{ ...pessoa, telefone: "+55 61900000000" }])));
    render(<AlpinistasPage />);
    const tabela = await screen.findByRole("table");
    expect(within(tabela).getByText("61900000000")).toBeTruthy();
    fireEvent.click(within(tabela).getByText("Ana Fictícia"));
    const ficha = screen.getByRole("dialog", { name: "Ana Fictícia" });
    expect(within(ficha).getByText("61900000000")).toBeTruthy();
    expect(within(ficha).getByText("23 anos · Grupo fictício")).toBeTruthy();
    fireEvent.click(within(ficha).getByRole("button", { name: "Editar" }));
    const formulario = screen.getByRole("dialog", { name: "Editar Alpinista" });
    expect((within(formulario).getByLabelText("Telefone / WhatsApp *") as HTMLInputElement).value).toBe("+55 61900000000");
  });

  it("mostra somente colunas e dados resumidos sem ações", async () => {
    state.session.roles = ["MME"];
    fetchMock.mockImplementation(async () => json(pagina([resumo])));
    render(<AlpinistasPage />);
    const table = await screen.findByRole("table");
    for (const coluna of ["Alpinista", "Idade", "Grupo", "WhatsApp", "Música"]) expect(within(table).getByRole("columnheader", { name: coluna })).toBeTruthy();
    expect(screen.getByText("Consulte quem faz parte do Movimento. Para mudar dados do cadastro, fale com a Fichas.")).toBeTruthy();
    expect(within(table).getByText("987654")).toBeTruthy();
    expect(within(table).getByText("Violeiro")).toBeTruthy();
    expect(within(table).queryByRole("columnheader", { name: "Situação" })).toBeNull();
    expect(within(table).queryByRole("button")).toBeNull();
    expect(screen.queryByRole("button", { name: "Novo Alpinista" })).toBeNull();
  });
});
