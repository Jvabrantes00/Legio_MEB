// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Esqueleto, EstadoTela } from "./EstadoTela";

afterEach(cleanup);
describe("EstadoTela", () => {
  it.each([["carregando", "Carregando…"], ["atualizando", "Atualizando…"], ["vazio", "Nenhum item encontrado"], ["erro", "Não foi possível carregar os dados"], ["desatualizado", "Os dados podem estar desatualizados"], ["sem-permissao", "Acesso limitado"], ["nao-se-aplica", "Não se aplica"]] as const)("apresenta %s", (tipo, texto) => {
    render(<EstadoTela tipo={tipo}>Dados</EstadoTela>);
    expect(screen.getByText(texto)).toBeTruthy(); expect(screen.getByText("Dados")).toBeTruthy();
    if (tipo === "erro") expect(screen.getByRole("alert")).toBeTruthy();
    if (tipo === "carregando" || tipo === "atualizando") expect(screen.getByRole("status")).toBeTruthy();
  });
  it("oferece nova tentativa", async () => {
    const tentar = vi.fn(); render(<EstadoTela tipo="erro" aoTentarNovamente={tentar} />);
    await userEvent.click(screen.getByRole("button", { name: "Tentar novamente" }));
    expect(tentar).toHaveBeenCalledTimes(1);
  });
  it("limita linhas do esqueleto e respeita movimento reduzido", () => {
    const { container } = render(<Esqueleto linhas={4} />);
    expect(container.querySelectorAll(".motion-reduce\\:animate-none")).toHaveLength(4);
  });
  it("destaca as barras de carregamento em relação ao painel", () => {
    render(<EstadoTela tipo="carregando" />);
    const painel = screen.getByRole("status");
    const barra = painel.querySelector('[aria-hidden="true"] > div');
    expect(barra).not.toBeNull();
    const fundo = Array.from(barra!.classList).find((classe) => classe.startsWith("bg-"));
    expect(fundo).toBeTruthy();
    expect(painel.classList.contains(fundo!)).toBe(false);
  });
});
