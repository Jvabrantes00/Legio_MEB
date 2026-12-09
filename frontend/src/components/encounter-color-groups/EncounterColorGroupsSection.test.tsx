// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siaFetch } from "../../lib/sia-api";
import { EncounterColorGroupsSection } from "./EncounterColorGroupsSection";

vi.mock("../../lib/sia-api", () => ({ siaFetch: vi.fn() }));
const fetchMock = vi.mocked(siaFetch);
const context = { tipo: "Escalada", lifecycle: "em_preparacao" };
const groups = [{ id: 1, encontro_id: 7, nome: "Azul", cor: "#0000FF", total: 1 }, { id: 2, encontro_id: 7, nome: "Verde", cor: "#00FF00", total: 0 }];
const people = [{ pessoa_id: 3, nome: "Ana", grupo_id: 1 }, { pessoa_id: 4, nome: "Bia", grupo_id: null }];
function json(value: unknown, status = 200) { return Response.json(value, { status }); }
function mockLoad(groupData = groups, peopleData = people) {
  fetchMock.mockImplementation(async (path, init) => {
    if (init?.method) return json({});
    return json(String(path).includes("encontristas") ? peopleData : groupData);
  });
}
async function show(props: Partial<Parameters<typeof EncounterColorGroupsSection>[0]> = {}) {
  render(<EncounterColorGroupsSection encontroId={7} gerenciar context={context} {...props} />);
  await screen.findByText("Sem grupo: 1");
}
describe("grupos por cores", () => {
  beforeEach(() => fetchMock.mockReset());
  afterEach(() => cleanup());

  it("carrega grupos e encontristas com contagens acessíveis", async () => {
    mockLoad(); await show();
    expect(screen.getByText("Azul", { selector: "strong" })).toBeTruthy();
    expect(screen.getByLabelText("Ana")).toBeTruthy();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
  it("mostra estados vazios", async () => {
    mockLoad([], []); render(<EncounterColorGroupsSection encontroId={7} gerenciar context={context} />);
    expect(await screen.findByText("Nenhum grupo por cores cadastrado.")).toBeTruthy();
    expect(screen.getByText("Nenhum encontrista elegível.")).toBeTruthy();
  });
  it.each([400, 403, 404, 409])("mostra erro %s da API", async (status) => {
    fetchMock.mockResolvedValue(json({ detail: "Falha do servidor" }, status));
    render(<EncounterColorGroupsSection encontroId={7} gerenciar context={context} />);
    expect((await screen.findByRole("alert")).textContent).toContain("Falha do servidor");
  });
  it("cria um grupo", async () => {
    mockLoad(); await show(); const user = userEvent.setup();
    await user.type(screen.getByLabelText("Nome do grupo"), "Amarelo");
    await user.click(screen.getByRole("button", { name: "Criar grupo" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/grupos-cores/", expect.objectContaining({ method: "POST", body: JSON.stringify({ encontro_id: 7, nome: "Amarelo", cor: "#000000" }) })));
  });
  it("edita nome e cor", async () => {
    mockLoad(); await show(); const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Editar Azul" }));
    await user.clear(screen.getByLabelText("Nome do grupo")); await user.type(screen.getByLabelText("Nome do grupo"), "Novo");
    await user.click(screen.getByRole("button", { name: "Salvar grupo" }));
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/grupos-cores/1/", expect.objectContaining({ method: "PATCH", body: JSON.stringify({ nome: "Novo", cor: "#0000FF" }) })));
  });
  it("exibe recusa ao remover grupo atribuído", async () => {
    mockLoad(); fetchMock.mockImplementation(async (path, init) => init?.method === "DELETE" ? json({ detail: "Grupo possui pessoas elegíveis." }, 400) : json(String(path).includes("encontristas") ? people : groups));
    await show(); await userEvent.setup().click(screen.getByRole("button", { name: "Remover Azul" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Grupo possui pessoas elegíveis.");
  });
  it("devolve foco ao título após remoção", async () => {
    mockLoad(); await show(); await userEvent.setup().click(screen.getByRole("button", { name: "Remover Verde" }));
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Grupos por cores" })));
  });
  it.each([["atribuir", "Bia", "1", 4, 1], ["trocar", "Ana", "2", 3, 2], ["retirar", "Ana", "", 3, null]])("permite %s encontrista", async (_action, name, value, pessoa_id, grupo_id) => {
    mockLoad(); await show(); await userEvent.setup().selectOptions(screen.getByLabelText(name as string), value as string);
    await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/grupos-cores/atribuir/", expect.objectContaining({ method: "POST", body: JSON.stringify({ encontro_id: 7, pessoa_id, grupo_id }) })));
  });
  it("permite consulta sem ações para Diretoria", async () => {
    mockLoad(); await show({ gerenciar: false });
    expect(screen.queryByRole("button", { name: "Criar grupo" })).toBeNull();
    expect((screen.getByLabelText("Ana") as HTMLSelectElement).disabled).toBe(true);
  });
  it("bloqueia ações por status", async () => {
    mockLoad(); await show({ context: { ...context, lifecycle: "cancelado" } });
    expect(screen.getByText(/status atual/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Criar grupo" })).toBeNull();
  });
  it("não consulta tipo não suportado", () => {
    render(<EncounterColorGroupsSection encontroId={7} gerenciar context={{ tipo: "AVC", lifecycle: "agendado" }} />);
    expect(screen.getByText(/não se aplicam/)).toBeTruthy(); expect(fetchMock).not.toHaveBeenCalled();
  });
  it("consulta sem ações quando o contexto está indisponível", async () => {
    mockLoad(); await show({ context: null });
    expect(screen.getByText(/Contexto do Encontro/)).toBeTruthy(); expect(screen.queryByRole("button", { name: "Criar grupo" })).toBeNull();
  });
  it("impede envio duplo durante operação pendente", async () => {
    mockLoad(); await show();
    fetchMock.mockImplementation((_path, init) => init?.method ? new Promise<Response>(() => {}) : Promise.resolve(json([])));
    fireEvent.change(screen.getByLabelText("Nome do grupo"), { target: { value: "Novo" } });
    const form = screen.getByRole("button", { name: "Criar grupo" }).closest("form")!;
    fireEvent.submit(form); fireEvent.submit(form);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect((screen.getByRole("button", { name: "Criar grupo" }) as HTMLButtonElement).disabled).toBe(true);
  });
});
