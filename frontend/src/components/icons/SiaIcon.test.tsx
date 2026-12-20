// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SiaIcon } from "./SiaIcon";
import { siaIconPaths, type SiaIconElement, type SiaIconName } from "./sia-icon-paths";

afterEach(cleanup);

describe("SiaIcon", () => {
  const nomes: SiaIconName[] = [
    "inicio", "alpinistas", "encontros", "calendario", "equipes", "formacao",
    "quadrante", "preencontro", "ficha", "convites", "musica", "galeria",
    "materiais", "liturgia", "acaosocial", "eventos", "ajustes", "sair",
  ];

  it.each(nomes)("renderiza %s com traço e acessibilidade", (name) => {
    const { container, rerender } = render(<SiaIcon name={name} label="Exemplo" className="icone" />);
    const svg = screen.getByRole("img", { name: "Exemplo" });
    expect(svg.getAttribute("stroke-width")).toBe("1.75");
    expect(svg.getAttribute("class")).toBe("icone");
    expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
    rerender(<SiaIcon name={name} />);
    expect(container.querySelector("svg")?.getAttribute("class")).toBe("h-5 w-5");
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
    expect(container.querySelector("title")).toBeNull();
  });

  it.each(nomes)("preenche apenas os destaques de %s quando ativo", (name) => {
    const { container, rerender } = render(<SiaIcon name={name} />);
    const elements = siaIconPaths[name] as SiaIconElement[];
    const shapes = () => Array.from(container.querySelectorAll("path, circle, rect"));
    expect(shapes()).toHaveLength(elements.length);
    expect(shapes().every((shape) => !shape.hasAttribute("fill"))).toBe(true);
    for (const [sobreNavy, cor] of [[false, "var(--sia-acao)"], [true, "var(--sia-acao-noturno)"]] as const) {
      rerender(<SiaIcon name={name} ativo sobreNavy={sobreNavy} />);
      shapes().forEach((shape, index) => {
        const element = elements[index];
        expect(shape.getAttribute("fill")).toBe(element.destaque ? cor : null);
        const check = "check" in element && element.check;
        expect(shape.getAttribute("stroke")).toBe(check ? "var(--sia-branco)" : null);
      });
    }
  });
});
