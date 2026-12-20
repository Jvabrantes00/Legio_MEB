// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

afterEach(cleanup);
describe("Dialog", () => {
  it("renderiza fechado como vazio e aberto sem portal", () => {
    expect(renderToStaticMarkup(<Dialog aberto={false} titulo="Exemplo" aoFechar={() => {}}>Conteúdo</Dialog>)).toBe("");
    expect(renderToStaticMarkup(<Dialog aberto titulo="Exemplo" aoFechar={() => {}}>Conteúdo</Dialog>)).toContain('role="dialog"');
  });
  it("mantém foco, não o reinicia na atualização e o devolve ao fechar", async () => {
    const fechar = vi.fn();
    render(<button>Origem</button>);
    const origem = screen.getByRole("button", { name: "Origem" });
    origem.focus();
    const { rerender } = render(<Dialog aberto titulo="Exemplo" aoFechar={fechar}><button data-foco-inicial>Primeiro</button><button>Último</button></Dialog>);
    expect(document.activeElement).toBe(screen.getByText("Primeiro"));
    expect(screen.getByRole("dialog", { name: "Exemplo" }).getAttribute("aria-modal")).toBe("true");
    screen.getByText("Último").focus();
    rerender(<Dialog aberto titulo="Exemplo" aoFechar={() => fechar()}><button data-foco-inicial>Primeiro</button><button>Último</button></Dialog>);
    expect(document.activeElement).toBe(screen.getByText("Último"));
    await userEvent.tab();
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fechar" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(fechar).toHaveBeenCalledTimes(1);
    rerender(<Dialog aberto={false} titulo="Exemplo" aoFechar={fechar}>Conteúdo</Dialog>);
    expect(document.activeElement).toBe(origem);
  });
  it("impede fechamento ocupado e restaura foco ao desmontar", async () => {
    const fechar = vi.fn();
    render(<button>Origem</button>);
    const origem = screen.getByText("Origem"); origem.focus();
    const { unmount } = render(<Dialog aberto titulo="Exemplo" ocupado aoFechar={fechar}>Conteúdo</Dialog>);
    fireEvent.keyDown(document, { key: "Escape" });
    await userEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(fechar).not.toHaveBeenCalled();
    unmount();
    expect(document.activeElement).toBe(origem);
  });
  it("usa o primeiro foco disponível e depois o próprio diálogo", () => {
    const { rerender } = render(<Dialog aberto titulo="Exemplo" aoFechar={() => {}}>Conteúdo</Dialog>);
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "Fechar" }));
    rerender(<Dialog aberto={false} titulo="Exemplo" aoFechar={() => {}}>Conteúdo</Dialog>);
    rerender(<Dialog aberto titulo="Exemplo" ocupado aoFechar={() => {}}>Conteúdo</Dialog>);
    expect(document.activeElement).toBe(screen.getByRole("dialog"));
  });
});
