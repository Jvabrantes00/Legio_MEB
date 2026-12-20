// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Card } from "./Card";

afterEach(cleanup);
describe("Card", () => {
  it("aplica variantes e atributos", () => {
    const { rerender } = render(<Card data-testid="card">Conteúdo</Card>);
    const card = screen.getByTestId("card");
    expect(card.className).toContain("rounded-sia-card");
    expect(card.className).not.toContain("shadow-flutuante");
    rerender(<Card data-testid="card" grande flutuante className="extra">Conteúdo</Card>);
    expect(card.className).toContain("rounded-sia-card-g");
    expect(card.className).toContain("shadow-flutuante");
    expect(card.className).toContain("extra");
  });
});
