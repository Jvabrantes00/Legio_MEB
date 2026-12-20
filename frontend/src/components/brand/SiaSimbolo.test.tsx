// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SiaSimbolo } from "./SiaSimbolo";

afterEach(cleanup);

describe("SiaSimbolo", () => {
  it.each(["cor", "mono-navy", "negativo"] as const)("renderiza a variante %s", (variante) => {
    const aviso = vi.spyOn(console, "error").mockImplementation(() => {});
    const alerta = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      render(<SiaSimbolo variante={variante} tamanho={40} label="Símbolo fictício" />);
      const imagem = screen.getByRole("img", { name: "Símbolo fictício" });
      expect(imagem.getAttribute("src")).toBe(`/brand/sia-simbolo-${variante}.svg`);
      expect(imagem.getAttribute("width")).toBe("40");
      expect(imagem.getAttribute("height")).toBe("40");
      expect(aviso).not.toHaveBeenCalled();
      expect(alerta).not.toHaveBeenCalled();
    } finally {
      aviso.mockRestore();
      alerta.mockRestore();
    }
  });

  it("usa cor por padrão e é decorativo sem label", () => {
    const { container } = render(<SiaSimbolo tamanho={24} />);
    const imagem = container.querySelector("img");
    expect(imagem?.getAttribute("src")).toBe("/brand/sia-simbolo-cor.svg");
    expect(imagem?.getAttribute("alt")).toBe("");
    expect(imagem?.getAttribute("aria-hidden")).toBe("true");
  });
});
