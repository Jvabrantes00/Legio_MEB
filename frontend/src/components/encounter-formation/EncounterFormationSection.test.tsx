// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siaFetch } from "../../lib/sia-api";
import { EncounterFormationSection } from "./EncounterFormationSection";
import { within } from "@testing-library/react";

vi.mock("../../lib/sia-api", () => ({ siaFetch: vi.fn() }));
const fetchMock = vi.mocked(siaFetch);
const session = { id: 1, encontro_id: 2, tema_codigo: "T", titulo_snapshot: "Tema", tipo_conteudo: "palestra", status: "planejada", realizada_em: null, palestrantes: [], criado_em: "data", atualizado_em: "data" };
describe("seção de formação", () => {
  beforeEach(() => { fetchMock.mockReset(); fetchMock.mockImplementation(async (path) => Response.json(String(path).includes("catalogo") ? [{ tema_codigo: "T", titulo: "Tema", tipo: "palestra", ordem: 1, bloco: "A" }] : [session])); });
  afterEach(cleanup);
  it.each([["em_agendamento", false, false], ["agendado", true, false], ["em_preparacao", true, false], ["em_andamento", true, true], ["finalizado", false, true], ["adiado", false, false], ["cancelado", false, false]])("respeita ações no lifecycle %s", async (lifecycle, plan, realize) => {
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle }} />);
    await screen.findByText("Estado: Planejada");
    if (plan) await userEvent.setup().selectOptions(screen.getByLabelText("Tema da nova sessão"), "T");
    expect((screen.getByRole("button", { name: "Planejar sessão" }) as HTMLButtonElement).disabled).toBe(!plan);
    expect(!!screen.queryByRole("button", { name: "Alterar tema" })).toBe(plan);
    expect(!!screen.queryByRole("button", { name: "Registrar realização" })).toBe(realize);
  });
  it("mantém somente consulta sem permissão ou contexto", async () => {
    render(<EncounterFormationSection encontroId={2} gerenciar context={null} />);
    expect(await screen.findByText(/Consulta disponível/)).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Planejar sessão" })).toBeNull();
  });
  it.each([false, true])("oculta sessões canceladas (somente canceladas: %s)", async (onlyCancelled) => {
    fetchMock.mockImplementation(async (path) => Response.json(String(path).includes("catalogo") ? [] : [
      { ...session, id: 2, titulo_snapshot: "Sessão cancelada", status: "cancelada" },
      ...(onlyCancelled ? [] : [session, { ...session, id: 3, titulo_snapshot: "Sessão realizada", status: "realizada" }]),
    ]));
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "agendado" }} />);
    if (onlyCancelled) expect(await screen.findByText("Nenhuma sessão formativa cadastrada.")).toBeTruthy();
    else {
      expect(await screen.findByText("Estado: Planejada")).toBeTruthy();
      expect(screen.getByText("Estado: Realizada")).toBeTruthy();
    }
    expect(screen.queryByText("Sessão cancelada")).toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});

describe("operações da formação", () => {
  const speaker = { id: 3, perfil_alpinista_id: 4, nome_alpinista: "Ana", nome_externo: "", status: "previsto", ministrou_em: null, criado_em: "data", atualizado_em: "data" };
  const theme = { tema_codigo: "T", titulo: "Tema", tipo: "palestra", ordem: 1, bloco: "A" };
  const showModalDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "showModal");
  const closeDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "close");
  beforeEach(() => {
    fetchMock.mockReset();
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); } });
    Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute("open"); } });
  });
  afterEach(() => {
    cleanup();
    if (showModalDescriptor) Object.defineProperty(HTMLDialogElement.prototype, "showModal", showModalDescriptor); else Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    if (closeDescriptor) Object.defineProperty(HTMLDialogElement.prototype, "close", closeDescriptor); else Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  });
  const operations = ["planejar", "alterar", "alpinista", "externo", "remover", "cancelar", "realizar"] as const;
  it.each(operations.flatMap((operation) => [200, 400, 403, 404].map((status) => ({ operation, status }))))("$operation apresenta resultado HTTP $status sem repetir a ação", async ({ operation, status }) => {
    fetchMock.mockImplementation(async (path, init) => {
      const url = String(path);
      if (init?.method && init.method !== "GET") return status === 200 ? Response.json({}) : Response.json({ detail: `Erro ${status}` }, { status });
      if (url.includes("seletor-palestrantes")) return Response.json({ count: 1, next: null, previous: null, results: [{ perfil_alpinista_id: 4, nome: "Ana Busca" }] });
      if (url.includes("catalogo-formacao")) return Response.json([theme]);
      return Response.json([{ ...session, palestrantes: [speaker] }]);
    });
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "em_andamento" }} />);
    await screen.findByText("Estado: Planejada");
    const user = userEvent.setup();
    if (operation === "planejar") { await user.selectOptions(screen.getByLabelText("Tema da nova sessão"), "T"); await user.click(screen.getByRole("button", { name: "Planejar sessão" })); }
    if (operation === "alterar") await user.click(screen.getByRole("button", { name: "Alterar tema" }));
    if (operation === "alpinista") { await user.type(screen.getByLabelText("Buscar Alpinista"), "Ana"); await user.click(screen.getByRole("button", { name: "Buscar" })); await user.click(await screen.findByRole("button", { name: "Adicionar" })); }
    if (operation === "externo") { await user.type(screen.getByLabelText("Nome externo"), "Pessoa externa"); await user.click(screen.getByRole("button", { name: "Adicionar externo" })); }
    if (operation === "remover") await user.click(screen.getByRole("button", { name: "Remover palestrante" }));
    if (operation === "cancelar" || operation === "realizar") {
      await user.click(screen.getByRole("button", { name: operation === "cancelar" ? "Cancelar sessão" : "Registrar realização" }));
      const dialog = screen.getByRole("dialog");
      if (operation === "realizar") await user.selectOptions(within(dialog).getByLabelText("Ana"), "ministrou");
      await user.click(within(dialog).getByRole("button", { name: "Confirmar" }));
    }
    if (status !== 200) {
      const alert = await screen.findByRole("alert");
      expect(alert.textContent).toContain(`Erro ${status}`);
      if (operation === "cancelar" || operation === "realizar") expect(screen.getByRole("dialog").contains(alert)).toBe(true);
    } else await screen.findByText("Estado: Planejada");
    const calls = fetchMock.mock.calls.filter(([, init]) => init?.method && init.method !== "GET");
    expect(calls).toHaveLength(1);
    if (operation === "realizar") expect(JSON.parse(String(calls[0][1]?.body))).toEqual({ resultados: [{ palestrante_id: 3, status: "ministrou" }] });
  });
  it.each([200, 400, 403, 404])("catálogo apresenta resposta %s sem repetição", async (status) => {
    fetchMock.mockImplementation(async (path) => String(path).includes("catalogo-formacao") && status !== 200 ? Response.json({ detail: `Erro ${status}` }, { status }) : Response.json(String(path).includes("catalogo-formacao") ? [theme] : []));
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "agendado" }} />);
    if (status === 200) expect(await screen.findByText("Nenhuma sessão formativa cadastrada.")).toBeTruthy();
    else expect((await screen.findByRole("alert")).textContent).toContain(`Erro ${status}`);
    expect(fetchMock.mock.calls.filter(([path]) => String(path).includes("catalogo-formacao"))).toHaveLength(1);
  });
  it.each([200, 400, 403, 404])("seletor apresenta resposta %s sem repetição", async (status) => {
    fetchMock.mockImplementation(async (path) => {
      const url = String(path);
      if (url.includes("seletor-palestrantes")) return status === 200 ? Response.json({ count: 1, next: null, previous: null, results: [{ perfil_alpinista_id: 4, nome: "Ana Busca" }] }) : Response.json({ detail: `Erro ${status}` }, { status });
      return Response.json(url.includes("catalogo-formacao") ? [theme] : [session]);
    });
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "agendado" }} />);
    await screen.findByText("Estado: Planejada");
    await userEvent.setup().click(screen.getByRole("button", { name: "Buscar" }));
    if (status === 200) expect(await screen.findByText("Ana Busca")).toBeTruthy();
    else expect((await screen.findByRole("alert")).textContent).toContain(`Erro ${status}`);
    expect(fetchMock.mock.calls.filter(([path]) => String(path).includes("seletor-palestrantes"))).toHaveLength(1);
  });
  it("preserva o cartão e a busca durante a atualização após uma ação", async () => {
    let release: ((response: Response) => void) | undefined;
    let sessionReads = 0;
    fetchMock.mockImplementation(async (path, init) => {
      if (init?.method === "PATCH") return Response.json({});
      if (String(path).includes("catalogo-formacao")) return Response.json([theme]);
      sessionReads += 1;
      if (sessionReads === 2) return new Promise<Response>((resolve) => { release = resolve; });
      return Response.json([session]);
    });
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "agendado" }} />);
    await screen.findByText("Estado: Planejada");
    const user = userEvent.setup();
    const search = screen.getByLabelText("Buscar Alpinista") as HTMLInputElement;
    await user.type(search, "Ana");
    await user.click(screen.getByRole("button", { name: "Alterar tema" }));
    expect(await screen.findByText("Atualizando formação...")).toBeTruthy();
    expect(screen.getByLabelText("Buscar Alpinista")).toBe(search);
    expect(search.value).toBe("Ana");
    search.focus();
    release?.(Response.json([session]));
    await waitFor(() => expect(screen.queryByText("Atualizando formação...")).toBeNull());
    expect(screen.getByLabelText("Buscar Alpinista")).toBe(search);
    expect(document.activeElement).toBe(search);
  });
  it.each([true, false])("cancelamento com sucesso %s preserva foco e diálogo conforme resultado", async (success) => {
    let cancelled = false;
    fetchMock.mockImplementation(async (path, init) => {
      if (init?.method === "POST") {
        if (!success) return Response.json({ detail: "Cancelamento negado" }, { status: 400 });
        cancelled = true;
        return Response.json({});
      }
      return Response.json(String(path).includes("catalogo-formacao") ? [theme] : [{ ...session, status: cancelled ? "cancelada" : "planejada" }]);
    });
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "ESCALADA", lifecycle: "agendado" }} />);
    await screen.findByText("Estado: Planejada");
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Cancelar sessão" }));
    await user.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Confirmar" }));
    if (success) {
      await screen.findByText("Nenhuma sessão formativa cadastrada.");
      expect(screen.queryByText("Estado: Planejada")).toBeNull();
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Formação" }));
    } else {
      const alert = await screen.findByRole("alert");
      expect(alert.textContent).toBe("Cancelamento negado");
      expect(screen.getByRole("dialog").contains(alert)).toBe(true);
      expect(screen.getByText("Estado: Planejada")).toBeTruthy();
    }
  });
});


describe("layout da formação", () => {
  afterEach(cleanup);
  it("ordena momentos e sessões, incluindo temas desconhecidos por último", async () => {
    const catalog = [
      { tema_codigo: "D", titulo: "D", tipo: "palestra", ordem: 1, bloco: "DOMINGO" },
      { tema_codigo: "P2", titulo: "P2", tipo: "palestra", ordem: 2, bloco: "PRE_AVC" },
      { tema_codigo: "P1", titulo: "P1", tipo: "palestra", ordem: 1, bloco: "PRE_AVC" },
      { tema_codigo: "E", titulo: "E", tipo: "palestra", ordem: 1, bloco: "PRE_ESCALADA" },
      { tema_codigo: "S", titulo: "S", tipo: "palestra", ordem: 1, bloco: "SEXTA" },
      { tema_codigo: "B", titulo: "B", tipo: "palestra", ordem: 1, bloco: "SABADO" },
    ];
    const entries = ["D", "P2", "P1", "E", "S", "B", "desconhecido"].map((code, index) => ({ ...session, id: index + 1, tema_codigo: code, titulo_snapshot: `Sessão ${code}` }));
    fetchMock.mockImplementation(async (path) => Response.json(String(path).includes("catalogo") ? catalog : entries));
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "AVC", lifecycle: "agendado" }} />);
    await screen.findByRole("heading", { level: 4, name: "Sessão D" });
    expect(screen.getAllByRole("heading", { level: 3 }).map((item) => item.textContent)).toEqual(["Pré-Escalada 1 sessão", "Pré-AVC 2 sessões", "Sexta 1 sessão", "Sábado 1 sessão", "Domingo 1 sessão", "Outros momentos 1 sessão"]);
    expect(screen.getAllByRole("heading", { level: 4 }).map((item) => item.textContent)).toEqual(["Sessão E", "Sessão P1", "Sessão P2", "Sessão S", "Sessão B", "Sessão D", "Sessão desconhecido"]);
  });
  it("conta apenas sessões não canceladas e inicia Gerenciar fechado", async () => {
    const speaker = { id: 3, perfil_alpinista_id: 4, nome_alpinista: "Ana", nome_externo: "", status: "previsto", ministrou_em: null, criado_em: "data", atualizado_em: "data" };
    fetchMock.mockImplementation(async (path) => Response.json(String(path).includes("catalogo") ? [] : [session, { ...session, id: 2, status: "realizada", palestrantes: [speaker] }, { ...session, id: 3, status: "cancelada" }]));
    render(<EncounterFormationSection encontroId={2} gerenciar context={{ tipo: "AVC", lifecycle: "agendado" }} />);
    await screen.findByText("Estado: Planejada");
    for (const label of ["Sessões planejadas", "Realizadas", "Sem palestrante"]) expect(screen.getByText(label).parentElement?.textContent).toBe(`${label}1`);
    const details = screen.getByText("Gerenciar", { exact: false }).closest("details");
    expect(details?.hasAttribute("open")).toBe(false);
  });
});
