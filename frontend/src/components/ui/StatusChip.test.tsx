// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { StatusChip } from "./StatusChip";

afterEach(cleanup);
describe("StatusChip", () => {
  it.each([["confirmado", "●"], ["pendente", "▲"], ["preparacao", "◆"], ["recusado", "■"], ["neutro", "▬"]] as const)("identifica %s por texto e forma", (status, forma) => {
    render(<StatusChip status={status}>Exemplo</StatusChip>);
    expect(screen.getByText("Exemplo")).toBeTruthy();
    expect(screen.getByText(forma).getAttribute("aria-hidden")).toBe("true");
  });
});
