// @vitest-environment jsdom
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Login from "./page";

const mocks = vi.hoisted(() => ({ push: vi.fn(), authMutation: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push }) }));
vi.mock("../../lib/sia-api", () => ({ authMutation: mocks.authMutation }));

const sessao = { id: 1, username: "pessoa", roles: [], superuser: false };
function resposta(status: number, body: unknown) {
  return { status, ok: status >= 200 && status < 300, json: async () => body };
}
async function preencher() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Usuário"), "pessoa");
  await user.type(screen.getByLabelText("Senha"), "senha-ficticia");
  return user;
}

beforeEach(() => {
  mocks.push.mockReset();
  mocks.authMutation.mockReset();
});
afterEach(cleanup);

describe("Login", () => {
  it("associa rótulos e autocomplete e não apresenta link", () => {
    render(<Login />);
    const usuario = screen.getByLabelText("Usuário");
    const senha = screen.getByLabelText("Senha");
    expect(usuario.getAttribute("autocomplete")).toBe("username");
    expect(usuario.getAttribute("autocapitalize")).toBe("none");
    expect(usuario.getAttribute("name")).toBe("username");
    expect(senha.getAttribute("autocomplete")).toBe("current-password");
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("valida campos vazios, foca o primeiro e limpa os erros ao reenviar", async () => {
    render(<Login />);
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.getByText("Informe o usuário.")).toBeTruthy();
    expect(screen.getByText("Informe a senha.")).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByLabelText("Usuário"));
    expect(mocks.authMutation).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Usuário"), "pessoa");
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(document.activeElement).toBe(screen.getByLabelText("Senha"));
    expect(screen.queryByText("Informe o usuário.")).toBeNull();
    expect(mocks.authMutation).not.toHaveBeenCalled();
    await user.type(screen.getByLabelText("Senha"), "senha-ficticia");
    mocks.authMutation.mockResolvedValue(resposta(200, sessao));
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(screen.queryByText("Informe a senha.")).toBeNull();
  });

  it("envia o contrato existente e navega para a raiz", async () => {
    mocks.authMutation.mockResolvedValue(resposta(200, sessao));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect(mocks.authMutation).toHaveBeenCalledWith("/api/auth/login", {
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "pessoa", password: "senha-ficticia" }),
    });
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/"));
  });

  it("mostra erro 401 e limpa apenas a senha", async () => {
    mocks.authMutation.mockResolvedValue(resposta(401, {}));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Usuário ou senha incorretos.");
    expect((screen.getByLabelText("Usuário") as HTMLInputElement).value).toBe("pessoa");
    expect((screen.getByLabelText("Senha") as HTMLInputElement).value).toBe("");
  });

  it.each(["502", "exceção"])("informa indisponibilidade (%s) e permite reenviar", async (falha) => {
    if (falha === "502") mocks.authMutation.mockResolvedValueOnce(resposta(502, {}));
    else mocks.authMutation.mockRejectedValueOnce(new Error("detalhe técnico"));
    mocks.authMutation.mockResolvedValueOnce(resposta(200, sessao));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("status")).textContent).toContain("Não foi possível conectar ao SIA agora.");
    expect(screen.queryByText("detalhe técnico")).toBeNull();
    expect((screen.getByLabelText("Usuário") as HTMLInputElement).value).toBe("pessoa");
    expect((screen.getByLabelText("Senha") as HTMLInputElement).value).toBe("senha-ficticia");
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await waitFor(() => expect(mocks.push).toHaveBeenCalledWith("/"));
    expect(mocks.authMutation).toHaveBeenCalledTimes(2);
  });

  it("mostra detail da resposta 400", async () => {
    mocks.authMutation.mockResolvedValue(resposta(400, { detail: "Solicitação inválida." }));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Solicitação inválida.");
  });

  it("recusa uma sessão inválida", async () => {
    mocks.authMutation.mockResolvedValue(resposta(200, { id: "inválido" }));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect((await screen.findByRole("alert")).textContent).toContain("O servidor retornou uma sessão inválida.");
    expect(mocks.push).not.toHaveBeenCalled();
  });

  it("permite mostrar e ocultar a senha", async () => {
    render(<Login />);
    const user = userEvent.setup();
    expect(screen.getByLabelText("Senha").getAttribute("type")).toBe("password");
    await user.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(screen.getByLabelText("Senha").getAttribute("type")).toBe("text");
    await user.click(screen.getByRole("button", { name: "Ocultar senha" }));
    expect(screen.getByLabelText("Senha").getAttribute("type")).toBe("password");
  });

  it("trava campos e controles durante o envio", async () => {
    let resolver!: (value: ReturnType<typeof resposta>) => void;
    mocks.authMutation.mockReturnValue(new Promise((resolve) => { resolver = resolve; }));
    render(<Login />);
    const user = await preencher();
    await user.click(screen.getByRole("button", { name: "Entrar" }));
    expect((screen.getByLabelText("Usuário") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText("Senha") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Mostrar senha" }) as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByRole("button", { name: "Entrando…" }) as HTMLButtonElement).disabled).toBe(true);
    await act(async () => { resolver(resposta(200, sessao)); });
  });
});
