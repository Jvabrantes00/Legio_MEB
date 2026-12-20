// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "./Button";

afterEach(cleanup);
describe("Button", () => {
  it.each(["primario", "secundario", "discreto", "solicitar-destrutivo", "confirmar-destrutivo"] as const)("renderiza %s", (variante) => {
    render(<Button variante={variante}>Ação</Button>);
    expect(screen.getByRole("button", { name: "Ação" }).getAttribute("type")).toBe("button");
  });
  it("bloqueia o clique durante o carregamento e informa o estado", async () => {
    const clique = vi.fn();
    const { rerender } = render(<Button carregando onClick={clique}>Salvar</Button>);
    const botao = screen.getByRole("button", { name: "Salvar" });
    expect(botao.getAttribute("aria-busy")).toBe("true");
    expect(botao.hasAttribute("disabled")).toBe(true);
    expect(botao.querySelector('[aria-hidden="true"]')).not.toBeNull();
    await userEvent.click(botao);
    expect(clique).not.toHaveBeenCalled();
    rerender(<Button disabled>Salvar</Button>);
    expect(botao.className).toContain("sia-desativado");
  });
});
