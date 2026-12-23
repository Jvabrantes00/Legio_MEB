// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { siaFetch } from "../../lib/sia-api";
import { EncounterQuadranteSection } from "./EncounterQuadranteSection";

vi.mock("../../lib/sia-api", () => ({ siaFetch: vi.fn() }));
const fetchMock = vi.mocked(siaFetch);
const version = (id: number) => ({ id, numero: id, gerado_em: "2030-01-01T12:00:00Z", gerado_por: { nome: "Pessoa" }, schema_version: 2, atual: id === 2 });
const context = { tipo: "Escalada", lifecycle: "agendado" };
beforeEach(() => fetchMock.mockReset());
afterEach(() => { cleanup(); vi.useRealTimers(); });

it.each(["Escape", "Cancelar"])("fecha o diálogo de saúde por %s, limpa motivo e devolve foco", async (action) => {
  fetchMock.mockImplementation(async () => Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={501} saude gerar={false} exigirJustificativa={false} context={context} />);
  const button = await screen.findByRole("button", { name: "PDF detalhado com saúde" });
  fireEvent.click(button);
  const dialog = screen.getByRole("dialog", { name: "PDF detalhado com saúde" });
  expect(document.activeElement).toBe(screen.getByLabelText("Motivo"));
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  expect(screen.getByText("Este PDF contém dados de saúde. O acesso é registrado com o motivo e o seu usuário. Use só para o fim informado e não compartilhe.")).toBeTruthy();
  const select = screen.getByLabelText("Motivo") as HTMLSelectElement;
  expect(select.value).toBe("");
  expect((screen.getByRole("button", { name: "Baixar" }) as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(select, { target: { value: "emergencia" } });
  expect((screen.getByRole("button", { name: "Baixar" }) as HTMLButtonElement).disabled).toBe(false);
  if (action === "Escape") fireEvent.keyDown(dialog, { key: "Escape" }); else fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  expect(document.activeElement).toBe(button);
  fireEvent.click(button);
  expect((screen.getByLabelText("Motivo") as HTMLSelectElement).value).toBe("");
});

it("oculta o botão de saúde sem capability", async () => {
  fetchMock.mockResolvedValue(Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={502} saude={false} gerar={false} exigirJustificativa={false} context={context} />);
  await screen.findByRole("button", { name: "PDF resumido" });
  expect(screen.queryByRole("button", { name: "PDF detalhado com saúde" })).toBeNull();
});

it.each([
  [403, "saude_sem_permissao", "Você não tem permissão para o PDF com saúde."],
  [400, "motivo_invalido", "Escolha um motivo."],
  [409, "versao_sem_saude", "Esta versão foi gerada antes do registro de saúde; gere uma nova versão."],
  [409, "saude_indisponivel", "Dados de saúde indisponíveis; contate o suporte."],
  [409, "versao_sem_pdf", "Esta versão não possui PDF."],
  [503, "pdf_indisponivel", "PDF indisponível."],
  [404, "", "Versão indisponível; pode ter sido substituída. Recarregue o histórico."],
  [500, "", "Não foi possível baixar o PDF."],
])("informa erro de saúde %s %s sem repetição", async (status, codigo, message) => {
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? Response.json({ codigo }, { status: status as number }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={503} saude gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado com saúde" }));
  fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "emergencia" } });
  fireEvent.click(screen.getByRole("button", { name: "Baixar" }));
  expect((await screen.findByRole("alert")).textContent).toBe(message);
  expect(screen.getByRole("dialog")).toBeTruthy();
  expect(fetchMock.mock.calls.filter(([path]) => String(path).includes("/pdf/"))).toHaveLength(1);
});

it("baixa saúde com motivo, nome seguro e apenas uma requisição", async () => {
  const create = vi.fn(() => "blob:quadrante"); const revoke = vi.fn();
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: create, revokeObjectURL: revoke }));
  const storage = vi.spyOn(Storage.prototype, "setItem"); const storageRead = vi.spyOn(Storage.prototype, "getItem");
  let filename = "";
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { filename = this.download; });
  let finish: (response: Response) => void = () => {};
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? new Promise<Response>((resolve) => { finish = resolve; }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={504} saude gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado com saúde" }));
  fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "preparacao_encontro" } });
  const download = screen.getByRole("button", { name: "Baixar" }); fireEvent.click(download); fireEvent.click(download);
  expect(fetchMock.mock.calls.filter(([path]) => String(path).includes("/pdf/"))).toHaveLength(1);
  expect(fetchMock).toHaveBeenCalledWith("/quadrante-versoes/1/pdf/detalhado-saude/?motivo=preparacao_encontro");
  await act(async () => finish(new Response("pdf", { headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="quadrante-504-v1-detalhado-saude.pdf"' } })));
  expect(filename).toBe("quadrante-504-v1-detalhado-saude.pdf"); expect(revoke).toHaveBeenCalledWith("blob:quadrante");
  expect(screen.queryByRole("dialog")).toBeNull(); expect(storage).not.toHaveBeenCalled(); expect(storageRead).not.toHaveBeenCalled();
  storage.mockRestore(); storageRead.mockRestore(); click.mockRestore(); vi.unstubAllGlobals();
});

it.each([[200, "text/plain"], [400, "application/pdf"]])("não cria arquivo de saúde com status %s e tipo %s", async (status, type) => {
  const create = vi.fn(); vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: create }));
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? new Response("texto", { status: status as number, headers: { "content-type": type as string } }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={505} saude gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado com saúde" }));
  fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "emergencia" } }); fireEvent.click(screen.getByRole("button", { name: "Baixar" }));
  await screen.findByRole("alert"); expect(create).not.toHaveBeenCalled(); vi.unstubAllGlobals();
});

it("usa nome padrão quando nome do PDF de saúde é inseguro", async () => {
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: vi.fn(() => "blob:quadrante"), revokeObjectURL: vi.fn() }));
  let filename = "";
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { filename = this.download; });
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? new Response("pdf", { headers: { "content-type": "application/pdf", "content-disposition": 'attachment; filename="pessoa.pdf"' } }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={506} saude gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado com saúde" }));
  fireEvent.change(screen.getByLabelText("Motivo"), { target: { value: "emergencia" } }); fireEvent.click(screen.getByRole("button", { name: "Baixar" }));
  await waitFor(() => expect(filename).toBe("quadrante-506-v1-detalhado-saude.pdf")); click.mockRestore(); vi.unstubAllGlobals();
});

it("mostra histórico e bloqueia geração para leitura", async () => {
  fetchMock.mockResolvedValue(Response.json([version(2), version(1)]));
  render(<EncounterQuadranteSection encontroId={11} gerar={false} exigirJustificativa={false} context={context} />);
  expect(await screen.findByText(/Versão 2/)).toBeTruthy();
  expect(screen.getByText(/não tem permissão/)).toBeTruthy();
  expect(screen.getAllByText("Confidencial: contém contatos pessoais")).toHaveLength(2);
  expect(fetchMock.mock.calls.every(([path]) => path === "/quadrante-versoes/?encontro=11")).toBe(true);
});

it("exige confirmação da versão mais antiga e justificativa", async () => {
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json(version(3), { status: 201 }) : Response.json([version(2), version(1)]));
  render(<EncounterQuadranteSection encontroId={12} gerar exigirJustificativa context={context} />);
  await screen.findByText(/Versão 2/);
  fireEvent.change(screen.getByLabelText(/Justificativa/), { target: { value: "Motivo" } });
  fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  fireEvent.click(await screen.findByRole("button", { name: "Gerar e remover a versão 1" }));
  await waitFor(() => expect(fetchMock).toHaveBeenCalledWith("/quadrante-versoes/", expect.objectContaining({ body: JSON.stringify({ encontro_id: 12, justificativa: "Motivo", confirmar_remocao_id: 1 }) })));
});

it("impede clique duplo durante a preparação", async () => {
  let resolveHistory: (value: Response) => void = () => {};
  fetchMock.mockResolvedValueOnce(Response.json([])).mockImplementationOnce(() => new Promise((resolve) => { resolveHistory = resolve; })).mockResolvedValue(Response.json(version(1), { status: 201 }));
  render(<EncounterQuadranteSection encontroId={13} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada.");
  const generate = screen.getByRole("button", { name: "Gerar Quadrante" });
  fireEvent.click(generate); fireEvent.click(generate);
  resolveHistory(Response.json([]));
  await waitFor(() => expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1));
});

it("não salva resposta de download que não seja PDF", async () => {
  const create = vi.fn(); vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: create }));
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? Response.json({ codigo: "versao_sem_pdf" }, { status: 409 }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={14} gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF resumido" }));
  expect(await screen.findByRole("alert")).toBeTruthy(); expect(create).not.toHaveBeenCalled(); vi.unstubAllGlobals();
});

it("mantém resultado desconhecido até consulta depois de 120 segundos", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(1000);
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json({}, { status: 502 }) : Response.json([]));
  render(<EncounterQuadranteSection encontroId={15} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await screen.findByText(/Resultado desconhecido/);
  expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(true);
  vi.setSystemTime(121000); fireEvent.click(screen.getByRole("button", { name: "Consultar histórico" }));
  await screen.findByText(/Confira o histórico antes/);
  expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(false);
});

it("libera resultado desconhecido quando aparece uma nova versão", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(1000);
  let count = 0;
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json({}, { status: 500 }) : Response.json(++count >= 3 ? [version(1)] : []));
  render(<EncounterQuadranteSection encontroId={16} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  expect(await screen.findByText(/versão nova no histórico, gerada por Pessoa/i)).toBeTruthy();
});

it.each([[403, /Acesso negado/], [409, /modelo de equipes legado/], [503, /carregar o histórico/]])("mostra erro de lista %s", async (status, message) => {
  fetchMock.mockResolvedValue(Response.json({}, { status: status as number }));
  render(<EncounterQuadranteSection encontroId={17 + Number(status)} gerar exigirJustificativa={false} context={context} />);
  expect(await screen.findByText(message as RegExp)).toBeTruthy();
});

it("recarrega e exige nova confirmação após conflito de retenção", async () => {
  let reads = 0;
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json({ codigo: "confirmacao_remocao" }, { status: 409 }) : Response.json(++reads < 3 ? [version(2), version(1)] : [version(3), version(2)]));
  render(<EncounterQuadranteSection encontroId={20} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText(/Versão 2/); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  fireEvent.click(await screen.findByRole("button", { name: "Gerar e remover a versão 1" }));
  expect(await screen.findByRole("button", { name: "Gerar e remover a versão 2" })).toBeTruthy();
  expect(fetchMock.mock.calls.filter(([, init]) => init?.method === "POST")).toHaveLength(1);
});

it("preserva a geração durante a troca de aba", async () => {
  let finish: (value: Response) => void = () => {};
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? new Promise<Response>((resolve) => { finish = resolve; }) : Response.json([]));
  const view = render(<EncounterQuadranteSection encontroId={21} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
  view.unmount(); render(<EncounterQuadranteSection encontroId={21} gerar exigirJustificativa={false} context={context} />);
  expect(screen.getByText(/Gerando\.\.\./)).toBeTruthy(); finish(Response.json(version(1), { status: 201 }));
  await waitFor(() => expect(screen.queryByText(/Gerando\.\.\./)).toBeNull());
});

it.each([
  [400, { detail: "Calendário ausente." }, /Calendário ausente/],
  [400, { codigo: "limite_excedido" }, /excede os limites/],
  [409, { codigo: "conflito_concorrencia" }, /Outra geração/],
  [409, { codigo: "retencao_inconsistente" }, /Retenção inconsistente/],
  [503, { codigo: "pdf_indisponivel" }, /nada foi gravado/],
])("informa erro de geração %s", async (status, body, message) => {
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json(body, { status: status as number }) : Response.json([]));
  render(<EncounterQuadranteSection encontroId={100 + Number(status)} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  expect(await screen.findByText(message as RegExp)).toBeTruthy();
});

it("não libera após consulta malsucedida mesmo transcorridos 120 segundos", async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(1000);
  let reads = 0;
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json({}, { status: 502 }) : ++reads > 3 ? Response.json({}, { status: 503 }) : Response.json([]));
  render(<EncounterQuadranteSection encontroId={22} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await screen.findByText(/Resultado desconhecido/); vi.setSystemTime(121000);
  fireEvent.click(screen.getByRole("button", { name: "Consultar histórico" }));
  await screen.findByText(/Não foi possível carregar o histórico/);
  expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(true);
});

it.each([500, 502, 503, 504, 201])("trata resposta %s ilegível ou incerta como resultado desconhecido", async (status) => {
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? Response.json({}, { status }) : Response.json([]));
  render(<EncounterQuadranteSection encontroId={1000 + status} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  expect(await screen.findByText(/Resultado desconhecido/)).toBeTruthy();
  expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(true);
});

it.each([[404, {}, /Versão indisponível/], [409, { codigo: "versao_sem_pdf" }, /não possui PDF/], [503, { codigo: "pdf_indisponivel" }, /PDF indisponível/]])("informa erro %s ao baixar", async (status, body, message) => {
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? Response.json(body, { status: status as number }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={2000 + Number(status)} gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado" }));
  expect(await screen.findByText(message as RegExp)).toBeTruthy();
});

it("não mostra justificativa para quem não precisa e impede geração em contexto inválido", async () => {
  fetchMock.mockResolvedValue(Response.json([]));
  render(<EncounterQuadranteSection encontroId={23} gerar exigirJustificativa={false} context={{ tipo: "AVC", lifecycle: "cancelado" }} />);
  await screen.findByText("Nenhuma versão gerada.");
  expect(screen.queryByLabelText(/Justificativa/)).toBeNull();
  expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(true);
});

it("baixa PDF válido e revoga a URL", async () => {
  const create = vi.fn(() => "blob:quadrante"); const revoke = vi.fn();
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: create, revokeObjectURL: revoke }));
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? new Response("pdf", { status: 200, headers: { "content-type": "application/pdf" } }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={24} gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado" }));
  await waitFor(() => expect(revoke).toHaveBeenCalledWith("blob:quadrante"));
  expect(click).toHaveBeenCalledTimes(1); click.mockRestore(); vi.unstubAllGlobals();
});

it.each([
  ['attachment; filename="quadrante-99-v3-detalhado.pdf"', "quadrante-99-v3-detalhado.pdf"],
  ['attachment; filename="../../dados.pdf"', "quadrante-25-v1-detalhado.pdf"],
])("usa nome seguro do servidor ou nome alternativo: %s", async (disposition, expected) => {
  const create = vi.fn(() => "blob:quadrante"); const revoke = vi.fn();
  vi.stubGlobal("URL", Object.assign(class extends URL {}, { createObjectURL: create, revokeObjectURL: revoke }));
  let downloaded = "";
  const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { downloaded = this.download; });
  fetchMock.mockImplementation(async (path) => String(path).includes("/pdf/") ? new Response("pdf", { headers: { "content-type": "application/pdf", "content-disposition": disposition } }) : Response.json([version(1)]));
  render(<EncounterQuadranteSection encontroId={25} gerar={false} exigirJustificativa={false} context={context} />);
  fireEvent.click(await screen.findByRole("button", { name: "PDF detalhado" }));
  await waitFor(() => expect(downloaded).toBe(expected));
  click.mockRestore(); vi.unstubAllGlobals();
});

it.each([
  [400, { detail: "Calendário ausente." }, "Calendário ausente."],
  [409, { codigo: "confirmacao_remocao" }, "O histórico mudou; confira e gere novamente."],
])("preserva falha %s recebida após desmontagem", async (status, body, message) => {
  let finish: (value: Response) => void = () => {};
  let posts = 0;
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? ++posts === 1 ? new Promise<Response>((resolve) => { finish = resolve; }) : Response.json(version(1), { status: 201 }) : Response.json([]));
  const id = 3000 + Number(status);
  const view = render(<EncounterQuadranteSection encontroId={id} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
  view.unmount();
  await act(async () => { finish(Response.json(body, { status: status as number })); });
  render(<EncounterQuadranteSection encontroId={id} gerar exigirJustificativa={false} context={context} />);
  expect(await screen.findByText(message as string)).toBeTruthy();
  await waitFor(() => expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(false));
  fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await waitFor(() => expect(screen.queryByText(message as string)).toBeNull());
});

it.each(["Cancelar", "Escape"])("%s fecha a confirmação e devolve foco", async (action) => {
  fetchMock.mockImplementation(async () => Response.json([version(2), version(1)]));
  render(<EncounterQuadranteSection encontroId={action === "Cancelar" ? 26 : 27} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText(/Versão 2/); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancelar" })));
  expect(dialog.getAttribute("aria-modal")).toBe("true");
  if (action === "Cancelar") fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
  else fireEvent.keyDown(dialog, { key: "Escape" });
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Gerar Quadrante" }));
});

it("mostra na nova instância a falha que chega depois da troca de aba", async () => {
  let finish: (value: Response) => void = () => {};
  fetchMock.mockImplementation(async (_path, init) => init?.method === "POST" ? new Promise<Response>((resolve) => { finish = resolve; }) : Response.json([]));
  const view = render(<EncounterQuadranteSection encontroId={31} gerar exigirJustificativa={false} context={context} />);
  await screen.findByText("Nenhuma versão gerada."); fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  await waitFor(() => expect(fetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true));
  view.unmount(); render(<EncounterQuadranteSection encontroId={31} gerar exigirJustificativa={false} context={context} />);
  await act(async () => { finish(Response.json({ codigo: "pdf_indisponivel" }, { status: 503 })); });
  expect(await screen.findByText("PDF indisponível; nada foi gravado.")).toBeTruthy();
  await waitFor(() => expect((screen.getByRole("button", { name: "Gerar Quadrante" }) as HTMLButtonElement).disabled).toBe(false));
});

it("desabilita confirmação quando justificativa ou permissão deixam de valer", async () => {
  fetchMock.mockImplementation(async () => Response.json([version(2), version(1)]));
  const view = render(<EncounterQuadranteSection encontroId={28} gerar exigirJustificativa context={context} />);
  await screen.findByText(/Versão 2/);
  fireEvent.change(screen.getByLabelText(/Justificativa/), { target: { value: "Motivo" } });
  fireEvent.click(screen.getByRole("button", { name: "Gerar Quadrante" }));
  const confirm = await screen.findByRole("button", { name: "Gerar e remover a versão 1" });
  expect((confirm as HTMLButtonElement).disabled).toBe(false);
  fireEvent.change(screen.getByLabelText(/Justificativa/), { target: { value: " " } });
  expect((confirm as HTMLButtonElement).disabled).toBe(true);
  fireEvent.change(screen.getByLabelText(/Justificativa/), { target: { value: "Motivo" } });
  view.rerender(<EncounterQuadranteSection encontroId={28} gerar={false} exigirJustificativa context={context} />);
  expect((confirm as HTMLButtonElement).disabled).toBe(true);
});

it("não oferece nova tentativa nem geração após 403 na lista", async () => {
  fetchMock.mockResolvedValue(Response.json({}, { status: 403 }));
  render(<EncounterQuadranteSection encontroId={29} gerar exigirJustificativa context={context} />);
  expect(await screen.findByText("Acesso negado ao Quadrante.")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Tentar novamente" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Gerar Quadrante" })).toBeNull();
  expect(screen.queryByLabelText(/Justificativa/)).toBeNull();
});
