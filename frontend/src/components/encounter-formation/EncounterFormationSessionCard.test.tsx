// @vitest-environment jsdom
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EncounterFormationSessionCard } from "./EncounterFormationSessionCard";
import type { FormationSession } from "../../lib/encounter-formation/encounter-formation-contract";
import { siaFetch } from "../../lib/sia-api";

vi.mock("../../lib/sia-api", () => ({ siaFetch: vi.fn() }));

const session: FormationSession = { id: 1, encontro_id: 2, tema_codigo: "T", titulo_snapshot: "Tema", tipo_conteudo: "palestra", status: "planejada", realizada_em: null, palestrantes: [{ id: 3, perfil_alpinista_id: 4, nome_alpinista: "Ana", nome_externo: "", status: "previsto", ministrou_em: null, criado_em: "data", atualizado_em: "data" }], criado_em: "data", atualizado_em: "data" };
describe("cartão de sessão formativa", () => {
  const showModalDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "showModal");
  const closeDescriptor = Object.getOwnPropertyDescriptor(HTMLDialogElement.prototype, "close");
  beforeEach(() => {
    vi.mocked(siaFetch).mockReset();
    Object.defineProperty(HTMLDialogElement.prototype, "showModal", { configurable: true, value: function (this: HTMLDialogElement) { this.setAttribute("open", ""); } });
    Object.defineProperty(HTMLDialogElement.prototype, "close", { configurable: true, value: function (this: HTMLDialogElement) { this.removeAttribute("open"); } });
  });
  afterEach(() => {
    cleanup();
    if (showModalDescriptor) Object.defineProperty(HTMLDialogElement.prototype, "showModal", showModalDescriptor); else Reflect.deleteProperty(HTMLDialogElement.prototype, "showModal");
    if (closeDescriptor) Object.defineProperty(HTMLDialogElement.prototype, "close", closeDescriptor); else Reflect.deleteProperty(HTMLDialogElement.prototype, "close");
  });
  it("não oferece palestrante externo em AVC", () => {
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="AVC" canPlan canRealize={false} busy={false} action={vi.fn()} />);
    expect(screen.queryByLabelText("Nome externo")).toBeNull();
  });
  it.each([["planejada", "previsto", "Planejada", "Previsto"], ["realizada", "ministrou", "Realizada", "Ministrou"], ["cancelada", "nao_ministrou", "Cancelada", "Não ministrou"]] as const)("traduz os estados da sessão e do palestrante", (sessionStatus, speakerStatus, sessionLabel, speakerLabel) => {
    render(<EncounterFormationSessionCard session={{ ...session, status: sessionStatus, palestrantes: [{ ...session.palestrantes[0], status: speakerStatus }] }} themes={[]} encontroId={2} tipo="ESCALADA" canPlan={false} canRealize={false} busy={false} action={vi.fn().mockResolvedValue(null)} />);
    expect(screen.getByText(`Estado: ${sessionLabel}`)).toBeTruthy();
    expect(screen.getByText(new RegExp(`Ana — ${speakerLabel}`))).toBeTruthy();
  });
  it("pede confirmação antes de cancelar", async () => {
    const action = vi.fn().mockResolvedValue(null);
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize busy={false} action={action} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Cancelar sessão" }));
    expect(action).not.toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: "Confirmar" }));
    expect(action).toHaveBeenCalledWith("/sessoes-formativas/1/cancelar/", "POST", {}, true);
  });
  it("explica por que não é possível confirmar a realização sem palestrante", async () => {
    render(<EncounterFormationSessionCard session={{ ...session, palestrantes: [] }} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize busy={false} action={vi.fn()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Registrar realização" }));
    const message = screen.getByText("Adicione ao menos um palestrante antes de confirmar a realização.");
    const confirm = screen.getByRole("button", { name: "Confirmar" }) as HTMLButtonElement;
    expect(screen.getByRole("dialog").contains(message)).toBe(true);
    expect(confirm.disabled).toBe(true);
    expect(confirm.getAttribute("aria-describedby")).toBe(message.id);
  });
  it.each(["realizar", "cancelar"])("não mostra a explicação no diálogo de %s quando não se aplica", async (operation) => {
    render(<EncounterFormationSessionCard session={operation === "cancelar" ? { ...session, palestrantes: [] } : session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize busy={false} action={vi.fn()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: operation === "cancelar" ? "Cancelar sessão" : "Registrar realização" }));
    expect(screen.queryByText("Adicione ao menos um palestrante antes de confirmar a realização.")).toBeNull();
    expect(screen.getByRole("button", { name: "Confirmar" }).getAttribute("aria-describedby")).toBeNull();
  });
  it.each(["cancelar", "realizar"])("mostra erro de %s dentro do diálogo sem fechá-lo", async (operation) => {
    const action = vi.fn().mockResolvedValue("Ação negada.");
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize busy={false} action={action} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: operation === "cancelar" ? "Cancelar sessão" : "Registrar realização" }));
    if (operation === "realizar") await user.selectOptions(screen.getByLabelText("Ana"), "ministrou");
    await user.click(screen.getByRole("button", { name: "Confirmar" }));
    expect((await screen.findByRole("alert")).textContent).toBe("Ação negada.");
    expect(screen.getByRole("dialog").contains(screen.getByRole("alert"))).toBe(true);
    expect(action).toHaveBeenCalledTimes(1);
  });
  it.each([200, 400, 403, 404])("paginação mantém o termo enviado e trata resposta %s", async (status) => {
    const fetchMock = vi.mocked(siaFetch);
    fetchMock.mockImplementation(async (path) => {
      const params = new URLSearchParams(String(path).split("?")[1]);
      if (params.get("page") === "2" && status !== 200) return Response.json({ detail: `Erro ${status}` }, { status });
      return Response.json({ count: 2, next: params.get("page") === "1" ? "?page=2" : null, previous: null, results: [{ perfil_alpinista_id: params.get("page") === "1" ? 4 : 5, nome: params.get("page") === "1" ? "Ana" : "Anita" }] });
    });
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize={false} busy={false} action={vi.fn().mockResolvedValue(null)} />);
    const user = userEvent.setup();
    const field = screen.getByLabelText("Buscar Alpinista");
    await user.type(field, "Ana");
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    await screen.findByRole("button", { name: "Mais resultados" });
    await user.clear(field);
    await user.type(field, "Outro");
    await user.click(screen.getByRole("button", { name: "Mais resultados" }));
    if (status === 200) expect(await screen.findByText("Anita")).toBeTruthy();
    else expect((await screen.findByRole("alert")).textContent).toBe(`Erro ${status}`);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const params = new URLSearchParams(String(fetchMock.mock.calls[1][0]).split("?")[1]);
    expect(params.get("search")).toBe("Ana");
    expect(params.get("page")).toBe("2");
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    expect(new URLSearchParams(String(fetchMock.mock.calls[2][0]).split("?")[1]).get("search")).toBe("Outro");
    expect(screen.queryByText("Anita")).toBeNull();
  });
  it("fecha a lista, limpa erro, preserva o texto e permite nova busca", async () => {
    vi.mocked(siaFetch).mockImplementation(async (path) => new URLSearchParams(String(path).split("?")[1]).get("page") === "2"
      ? Response.json({ detail: "Erro na busca" }, { status: 400 })
      : Response.json({ count: 2, next: "?page=2", previous: null, results: [{ perfil_alpinista_id: 5, nome: "Anita" }] }));
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize={false} busy={false} action={vi.fn()} />);
    const user = userEvent.setup();
    const field = screen.getByLabelText("Buscar Alpinista") as HTMLInputElement;
    await user.type(field, "Anita");
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    await user.click(await screen.findByRole("button", { name: "Mais resultados" }));
    await screen.findByRole("alert");
    await user.click(screen.getByRole("button", { name: "Fechar lista" }));
    expect(screen.queryByText("Anita")).toBeNull();
    expect(screen.queryByRole("button", { name: "Mais resultados" })).toBeNull();
    expect(screen.queryByRole("alert")).toBeNull();
    expect(field.value).toBe("Anita");
    expect(document.activeElement).toBe(field);
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    expect(await screen.findByText("Anita")).toBeTruthy();
  });
  it.each(["fechamento", "nova busca"])("ignora resposta atrasada após %s", async (operation) => {
    let release: ((response: Response) => void) | undefined;
    vi.mocked(siaFetch).mockImplementation(async (path) => {
      const params = new URLSearchParams(String(path).split("?")[1]);
      if (params.get("page") === "2") return new Promise<Response>((resolve) => { release = resolve; });
      return Response.json({ count: 2, next: "?page=2", previous: null, results: [{ perfil_alpinista_id: 5, nome: params.get("search") === "Nova" ? "Nova pessoa" : "Primeira pessoa" }] });
    });
    render(<EncounterFormationSessionCard session={session} themes={[]} encontroId={2} tipo="ESCALADA" canPlan canRealize={false} busy={false} action={vi.fn()} />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Buscar" }));
    await user.click(await screen.findByRole("button", { name: "Mais resultados" }));
    if (operation === "fechamento") await user.click(screen.getByRole("button", { name: "Fechar lista" }));
    else {
      await user.type(screen.getByLabelText("Buscar Alpinista"), "Nova");
      await user.click(screen.getByRole("button", { name: "Buscar" }));
      await screen.findByText("Nova pessoa");
    }
    await act(async () => { release?.(Response.json({ count: 2, next: "?page=3", previous: null, results: [{ perfil_alpinista_id: 6, nome: "Resposta antiga" }] })); });
    expect(screen.queryByText("Resposta antiga")).toBeNull();
    if (operation === "fechamento") expect(screen.queryByRole("button", { name: "Mais resultados" })).toBeNull();
    else expect(screen.getByText("Nova pessoa")).toBeTruthy();
  });
});
