// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmarAcaoDialog } from "./ConfirmarAcaoDialog";

afterEach(cleanup);
describe("ConfirmarAcaoDialog", () => {
  it("inicia em Voltar e encaminha confirmação e Escape", async () => {
    const voltar = vi.fn(); const confirmar = vi.fn();
    render(<ConfirmarAcaoDialog aberto titulo="Remover" consequencias="Ação definitiva" rotuloConfirmar="Remover" aoVoltar={voltar} aoConfirmar={confirmar} />);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.getByText("Ação definitiva")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Remover" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(confirmar).toHaveBeenCalledTimes(1); expect(voltar).toHaveBeenCalledTimes(1);
  });
  it("bloqueia ações quando ocupado", () => {
    render(<ConfirmarAcaoDialog aberto titulo="Remover" consequencias="Ação definitiva" rotuloConfirmar="Remover" aoVoltar={() => {}} aoConfirmar={() => {}} ocupado />);
    expect(screen.getByRole("button", { name: "Voltar" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Remover" }).getAttribute("aria-busy")).toBe("true");
  });
});
