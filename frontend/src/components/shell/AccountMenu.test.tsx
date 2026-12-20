// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AccountMenu } from "./AccountMenu";

const mocks = vi.hoisted(() => ({ push: vi.fn(), refresh: vi.fn(), auth: vi.fn(), toast: vi.fn(), session: true }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: mocks.push, refresh: mocks.refresh }) }));
vi.mock("react-hot-toast", () => ({ default: { error: mocks.toast } }));
vi.mock("../../lib/sia-api", () => ({ authMutation: mocks.auth }));
vi.mock("../SiaSessionProvider", () => ({ useSiaSession: () => ({ session: mocks.session ? { username: "teste" } : null, loading: !mocks.session, error: null }) }));
beforeEach(() => { vi.clearAllMocks(); mocks.session = true; });
afterEach(cleanup);
describe("AccountMenu", () => {
  it("exibe usuário e fecha com Escape devolvendo foco", async () => {
    render(<AccountMenu />);
    const button = screen.getByRole("button", { name: "Conta" });
    await userEvent.click(button);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("teste")).toBeTruthy();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
    expect(document.activeElement).toBe(button);
  });
  it("fecha ao clicar fora", async () => {
    render(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Conta" }));
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("button", { name: "Sair" })).toBeNull();
  });
  it("encerra sessão mesmo durante carregamento", async () => {
    mocks.session = false; mocks.auth.mockResolvedValue({ ok: true });
    render(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Conta" }));
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(mocks.refresh).toHaveBeenCalledOnce());
    expect(mocks.auth).toHaveBeenCalledWith("/api/auth/logout");
    expect(mocks.push).toHaveBeenCalledWith("/login");
  });
  it("mostra erro da resposta", async () => {
    mocks.auth.mockResolvedValue({ ok: false, status: 400, json: async () => ({ detail: "Falha fictícia" }) });
    render(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Conta" }));
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith("Falha fictícia"));
    expect(mocks.push).not.toHaveBeenCalled();
  });
  it("mostra erro de exceção", async () => {
    mocks.auth.mockRejectedValue(new Error("Erro fictício"));
    render(<AccountMenu />);
    await userEvent.click(screen.getByRole("button", { name: "Conta" }));
    await userEvent.click(screen.getByRole("button", { name: "Sair" }));
    await waitFor(() => expect(mocks.toast).toHaveBeenCalledWith("Erro fictício"));
    expect(mocks.push).not.toHaveBeenCalled();
  });
});
