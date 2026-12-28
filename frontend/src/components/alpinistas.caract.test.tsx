// @vitest-environment jsdom
// Comportamento da tela de Alpinistas que o L3g tem de preservar. Roda so na copia de verificacao; nao entra no repositorio.
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildAlpinistaCreatePayload, buildAlpinistaUpdatePayload, buildPaginatedPath, type AlpinistaFormValues,
} from "../lib/integration-contracts";
import AlpinistasPage from "../app/(painel)/alpinistas/page";

const m = vi.hoisted(() => ({
  fetch: vi.fn(),
  estado: { session: null as unknown, loading: false, error: null as string | null },
}));
vi.mock("./SiaSessionProvider", () => ({ useSiaSession: () => m.estado }));
vi.mock("../lib/sia-api", () => ({ siaFetch: m.fetch }));

const sessao = (...roles: string[]) => ({ id: 1, username: "teste", roles, superuser: false });
const ana = {
  id: 1, nome: "Ana Silva", foto: null, cpf: "***.***.***-00", email: "ana@example.test", telefone: "61000000001",
  dataNascimento: "2000-01-02", endereco: "Rua Fictícia 1", nomePai: "Pai Fictício", telefonePai: "61000000011",
  nomeMae: "Mãe Fictícia", telefoneMae: "61000000012",
  conheciaEscalada: "Indicação fictícia", grupo: "Grupo Fictício", status: "ativo",
  batizado: true, primeira_comunhao: false, crismado: null, eh_violeiro: true, canta: false,
  idade_atual: 27,
  encontros_realizados: [{ tipo: "AVC", nome_encontro: "Encontro Um", data: "2025-03-01", cor_grupo: "Azul" }],
  historico_equipes: [{ nome_encontro: "Encontro Dois", equipe: "Equipe Cozinha", tipo_encontro: "AVC", data: "2025-09-01", cor_grupo: null }],
  historico_eventos: [{ nome_evento: "Evento Fictício", data: "2025-06-01" }],
};
const caio = {
  ...ana, id: 2, nome: "Caio Souza", email: "caio@example.test", status: "inativo",
  encontros_realizados: [], historico_equipes: [], historico_eventos: [],
};
const resumido = {
  id: 3, nome: "Bia Resumo", foto: null, idade: 20, grupo: "Grupo Resumo", whatsapp: "61000000009",
  batizado: true, primeira_comunhao: null, crismado: false, musica: { violeiro: true, canta: true }, responsaveis: [],
};
const vazio: AlpinistaFormValues = {
  nome: "", email: "", telefone: "", cpf: "", dataNascimento: "", endereco: "", nomePai: "", telefonePai: "",
  nomeMae: "", telefoneMae: "", restricaoSaude: "", medicacao: "", conheciaEscalada: "", grupo: "",
  status: "pendente", is_neurodivergente: false, tipo_neurodivergente: "", batizado: "", primeira_comunhao: "", crismado: "",
};

const LISTA = buildPaginatedPath("/alpinistas/", {}, 1);
const PROXIMA = "/alpinistas/?page=2";
const resposta = (corpo: unknown, status = 200) => new Response(JSON.stringify(corpo), { status });
type Opcoes = { method?: string; body?: string };
let pagina: unknown;
let escrita: () => Response;

beforeEach(() => {
  vi.clearAllMocks();
  m.estado = { session: sessao("Fichas"), loading: false, error: null };
  pagina = { results: [ana, caio], next: PROXIMA, previous: null, count: 2 };
  escrita = () => resposta({});
  m.fetch.mockImplementation(async (_url: string, opcoes?: Opcoes) => opcoes?.method ? escrita() : resposta(pagina));
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

async function abrirLista() {
  render(<AlpinistasPage />);
  await screen.findByText("Ana Silva", undefined, { timeout: 3000 });
}
const campo = (nome: string) => document.querySelector<HTMLInputElement>(`[name="${nome}"]`);
const preencher = (nome: string, value: string) => fireEvent.change(campo(nome)!, { target: { value } });
const clicar = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));
const escritas = () => m.fetch.mock.calls.filter(([, opcoes]) => (opcoes as Opcoes | undefined)?.method) as [string, Opcoes][];
function situacao(rotulo: string, valor: string) {
  const botao = screen.queryByRole("button", { name: rotulo });
  if (botao) fireEvent.click(botao);
  else fireEvent.change(screen.getByRole("option", { name: rotulo }).closest("select")!, { target: { value: valor } });
}
function abrirMenu(nome: string) {
  const linha = screen.getByText(nome).closest("tr")!;
  fireEvent.click(within(linha).getAllByRole("button")[0]);
}

describe("Alpinistas: lista", () => {
  it("carrega a primeira página", async () => {
    await abrirLista();
    expect(m.fetch.mock.calls[0][0]).toBe(LISTA);
    expect(screen.getByText("Caio Souza")).toBeTruthy();
    expect(screen.getByText("ana@example.test")).toBeTruthy();
  });

  it("busca pelo termo digitado", async () => {
    await abrirLista();
    fireEvent.change(screen.getByPlaceholderText("Buscar por nome, e-mail ou telefone..."), { target: { value: " Ana " } });
    const esperado = buildPaginatedPath("/alpinistas/", { search: "Ana" }, 1);
    await waitFor(() => expect(m.fetch.mock.calls.some(([url]) => url === esperado)).toBe(true), { timeout: 3000 });
  });

  it("filtra por situação", async () => {
    await abrirLista();
    situacao("Inativos", "inativo");
    expect(screen.queryByText("Ana Silva")).toBeNull();
    expect(screen.getByText("Caio Souza")).toBeTruthy();
    situacao("Ativos", "ativo");
    expect(screen.queryByText("Caio Souza")).toBeNull();
  });

  it("avança pela URL devolvida pelo servidor", async () => {
    await abrirLista();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: /Anterior/ }).disabled).toBe(true);
    clicar(/Próximo/);
    await waitFor(() => expect(m.fetch.mock.calls.some(([url]) => url === PROXIMA)).toBe(true));
  });

  it("mostra o erro do servidor", async () => {
    m.fetch.mockImplementation(async () => resposta({ detail: "Falha simulada" }, 500));
    render(<AlpinistasPage />);
    expect(await screen.findByText("Falha simulada", undefined, { timeout: 3000 })).toBeTruthy();
  });

  it("não consulta sem papel reconhecido", () => {
    m.estado = { session: sessao(), loading: false, error: null };
    render(<AlpinistasPage />);
    expect(screen.getByText("Seu papel não permite acessar Alpinistas.")).toBeTruthy();
    expect(m.fetch).not.toHaveBeenCalled();
  });

  it("perfil resumido não vê cadastro, e-mail nem ações", async () => {
    m.estado = { session: sessao("MME"), loading: false, error: null };
    pagina = { results: [resumido], next: null, previous: null, count: 1 };
    render(<AlpinistasPage />);
    fireEvent.click(await screen.findByText("Bia Resumo", undefined, { timeout: 3000 }));
    expect(screen.queryByRole("button", { name: /Novo Alpinista/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /^(Editar|Excluir)$/ })).toBeNull();
    expect(screen.getByText("Perfil resumido")).toBeTruthy();
    expect(screen.getAllByText("61000000009").length).toBeGreaterThan(0);
  });
});

describe("Alpinistas: ficha e histórico", () => {
  it("abre a ficha com contato, saúde e histórico", async () => {
    await abrirLista();
    fireEvent.click(screen.getByText("Ana Silva"));
    expect(screen.queryByText("Alergia fictícia")).toBeNull();
    escrita = () => resposta({
      restricaoSaude: "Alergia fictícia", medicacao: "Medicação fictícia",
      is_neurodivergente: true, tipo_neurodivergente: "Tipo fictício",
    });
    fireEvent.change(screen.getByLabelText("Motivo do acesso"), { target: { value: "pedido_titular" } });
    clicar("Ver cuidado");
    expect(await screen.findByText("Alergia fictícia")).toBeTruthy();
    expect(screen.getByText("Medicação fictícia")).toBeTruthy();
    expect(screen.getByText("Tipo fictício")).toBeTruthy();
    expect(screen.getByText("Rua Fictícia 1")).toBeTruthy();
    expect(screen.getByText("Encontro Um")).toBeTruthy();
    expect(screen.getByText("Equipe Cozinha")).toBeTruthy();
    expect(screen.getByText("Evento Fictício")).toBeTruthy();
    expect(screen.queryByText("00000000000")).toBeNull();
  });

  it("abre o histórico completo e troca de aba", async () => {
    await abrirLista();
    fireEvent.click(screen.getByText("Ana Silva"));
    fireEvent.click(screen.getByTitle("Clique para ver todos os trabalhos"));
    expect(screen.getByRole("heading", { name: "Histórico Completo de Participação" })).toBeTruthy();
    expect(screen.getAllByText("Encontro Dois").length).toBeGreaterThan(0);
    clicar("Eventos Gerais");
    expect(screen.getAllByText("Evento Fictício").length).toBeGreaterThan(1);
    clicar("Encontros Realizados");
    expect(screen.getAllByText("Encontro Um").length).toBeGreaterThan(1);
  });
});

describe("Alpinistas: cadastro e exclusão", () => {
  it("cria com o mesmo corpo e fecha o formulário", async () => {
    await abrirLista();
    clicar(/Novo Alpinista/);
    expect(campo("status")).toBeNull();
    preencher("nome", "Nova Pessoa");
    preencher("email", "nova@example.test");
    preencher("telefone", "61000000003");
    clicar("Salvar Alpinista");
    await waitFor(() => expect(escritas()).toHaveLength(1));
    const [url, opcoes] = escritas()[0];
    expect([url, opcoes.method]).toEqual(["/alpinistas/", "POST"]);
    expect(JSON.parse(opcoes.body!)).toEqual(buildAlpinistaCreatePayload({ ...vazio, nome: "Nova Pessoa", email: "nova@example.test", telefone: "61000000003" }));
    await waitFor(() => expect(campo("nome")).toBeNull());
  });

  it("edita pela ficha sem perder nenhum campo", async () => {
    await abrirLista();
    fireEvent.click(screen.getByText("Ana Silva"));
    clicar("Editar");
    preencher("nome", "Ana Editada");
    clicar("Salvar Alterações");
    await waitFor(() => expect(escritas()).toHaveLength(1));
    const [url, opcoes] = escritas()[0];
    expect([url, opcoes.method]).toEqual(["/alpinistas/1/", "PATCH"]);
    expect(JSON.parse(opcoes.body!)).toEqual(buildAlpinistaUpdatePayload({
      nome: "Ana Editada", email: ana.email, telefone: ana.telefone, cpf: "", dataNascimento: ana.dataNascimento,
      endereco: ana.endereco, nomePai: ana.nomePai, telefonePai: ana.telefonePai, nomeMae: ana.nomeMae,
      telefoneMae: ana.telefoneMae, restricaoSaude: "", medicacao: "",
      conheciaEscalada: ana.conheciaEscalada, grupo: ana.grupo, status: "ativo", is_neurodivergente: false,
      tipo_neurodivergente: "", batizado: "true", primeira_comunhao: "false", crismado: "",
    }));
  });

  it("mantém o formulário e avisa quando o servidor recusa", async () => {
    const aviso = vi.fn();
    vi.stubGlobal("alert", aviso);
    escrita = () => resposta({ email: ["já existe"] }, 400);
    await abrirLista();
    clicar(/Novo Alpinista/);
    preencher("nome", "Nova Pessoa");
    preencher("email", "nova@example.test");
    preencher("telefone", "61000000003");
    clicar("Salvar Alpinista");
    await waitFor(() => expect(aviso).toHaveBeenCalledWith("E-mail: já existe"));
    expect(campo("nome")?.value).toBe("Nova Pessoa");
  });

  it("só exclui depois da confirmação", async () => {
    await abrirLista();
    abrirMenu("Ana Silva");
    clicar("Excluir");
    clicar("Cancelar");
    expect(escritas()).toHaveLength(0);
    abrirMenu("Ana Silva");
    clicar("Excluir");
    clicar("Sim, Excluir");
    await waitFor(() => expect(escritas()).toHaveLength(1));
    expect([escritas()[0][0], escritas()[0][1].method]).toEqual(["/alpinistas/1/", "DELETE"]);
  });
});
