// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EncounterCategoryIcon } from "./EncounterCategoryIcon";
import { SiaIcon } from "./SiaIcon";

afterEach(cleanup);

describe("EncounterCategoryIcon", () => {
  it("mantém a API e usa a geometria de encontros", () => {
    const { container, rerender } = render(<EncounterCategoryIcon label="Encontro fictício" className="teste" />);
    const svg = screen.getByRole("img", { name: "Encontro fictício" });
    expect(svg.getAttribute("class")).toBe("teste");
    expect(svg.getAttribute("stroke-width")).toBe("1.75");
    const geometria = Array.from(svg.querySelectorAll("path"), (path) => path.getAttribute("d"));
    rerender(<SiaIcon name="encontros" />);
    expect(Array.from(container.querySelectorAll("path"), (path) => path.getAttribute("d"))).toEqual(geometria);
    rerender(<EncounterCategoryIcon />);
    expect(container.querySelector("svg")?.getAttribute("class")).toBe("h-5 w-5");
    expect(container.querySelector("svg")?.getAttribute("aria-hidden")).toBe("true");
  });
});
