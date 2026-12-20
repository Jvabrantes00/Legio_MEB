// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { siaFetchMock } = vi.hoisted(() => ({ siaFetchMock: vi.fn() }));
vi.mock("../lib/sia-api", () => ({ siaFetch: siaFetchMock }));
import { CalendarExportDialog } from "./CalendarExportDialog";

const publication = { id: 1, escopo: "PUBLICO", periodo: "MES", layout: "MENSAL", ano: 2027, mes: 3, publicado_em: "2027-03-01T12:00:00Z", publicado_por: "Pessoa Exemplo", sha256: "abc", hash_abreviado: "abc", download_url: "/download/1/" };

beforeEach(() => {
  vi.stubGlobal("URL", Object.assign(URL, { createObjectURL: vi.fn(() => "blob:preview"), revokeObjectURL: vi.fn() }));
  siaFetchMock.mockImplementation(async (path: string, init?: RequestInit) => {
    if (path.includes("preview-pdf")) return new Response("pdf", { status: 200 });
    if (init?.method === "POST") return new Response("{}", { status: 201 });
    return new Response(JSON.stringify([publication]), { status: 200 });
  });
});
afterEach(() => { cleanup(); vi.clearAllMocks(); vi.unstubAllGlobals(); });

function showDialog() {
  render(<CalendarExportDialog open year={2027} month={2} view="month" canManage onClose={vi.fn()} />);
}

it("exige preview antes de confirmar e publicar, mantendo o histórico", async () => {
  const user = userEvent.setup();
  showDialog();
  expect(screen.queryByRole("button", { name: "Publicar versão" })).toBeNull();
  expect(await screen.findByText(/Pessoa Exemplo/)).toBeTruthy();
  expect(screen.getAllByText(/SHA-256 abc/)).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Gerar preview" }));
  expect(await screen.findByRole("link", { name: "Abrir/baixar preview" })).toBeTruthy();
  await user.click(screen.getByRole("button", { name: "Publicar versão" }));
  const confirmation = screen.getByRole("alertdialog");
  expect(within(confirmation).getByText(/não poderá ser alterada/)).toBeTruthy();
  expect(siaFetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(false);
  await user.click(within(confirmation).getByRole("button", { name: "Publicar versão" }));
  expect(await screen.findByText("Versão publicada e preservada no histórico.")).toBeTruthy();
  expect(siaFetchMock.mock.calls.some(([, init]) => init?.method === "POST")).toBe(true);
});

it("descarta o preview ao trocar o escopo", async () => {
  const user = userEvent.setup();
  showDialog();
  await screen.findByText(/Pessoa Exemplo/);
  await user.click(screen.getByRole("button", { name: "Gerar preview" }));
  await screen.findByRole("link", { name: "Abrir/baixar preview" });
  await user.click(screen.getByRole("radio", { name: /Interno/ }));
  expect(screen.queryByRole("link", { name: "Abrir/baixar preview" })).toBeNull();
  expect(screen.queryByRole("button", { name: "Publicar versão" })).toBeNull();
});

it("mostra erro ao falhar a geração do preview", async () => {
  const user = userEvent.setup();
  showDialog();
  await screen.findByText(/Pessoa Exemplo/);
  siaFetchMock.mockResolvedValueOnce(new Response(JSON.stringify({ detail: "Falha fictícia" }), { status: 400 }));
  await user.click(screen.getByRole("button", { name: "Gerar preview" }));
  await waitFor(() => expect(screen.getByRole("alert").textContent).toContain("Falha fictícia"));
  expect(screen.queryByRole("button", { name: "Publicar versão" })).toBeNull();
});

it("mantém uma lista de cartões com colunas e rótulos para computador", async () => {
  siaFetchMock.mockResolvedValueOnce(new Response(JSON.stringify([publication, { ...publication, id: 2, hash_abreviado: "def" }]), { status: 200 }));
  showDialog();
  await screen.findByText("SHA-256 abc");
  const history = screen.getByRole("region", { name: "Histórico de publicações" });
  const labels = history.querySelector('[aria-hidden="true"].sm\\:grid');
  expect(labels?.textContent).toBe("EscopoPeríodo/layoutPublicado emPorHashBaixar");
  const lists = within(history).getAllByRole("list");
  expect(lists).toHaveLength(1);
  const rows = within(lists[0]).getAllByRole("listitem");
  expect(rows).toHaveLength(2);
  expect(rows[0].className).toContain("sm:grid-cols-");
  expect(rows[1].className).toBe(rows[0].className);
  expect(within(rows[0]).getByText("SHA-256 abc")).toBeTruthy();
  expect(within(rows[1]).getByText("SHA-256 def")).toBeTruthy();
});
