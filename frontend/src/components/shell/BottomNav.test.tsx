// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BottomNav } from "./BottomNav";

const state = vi.hoisted(() => ({ roles: [] as string[], path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => state.path }));
vi.mock("../SiaSessionProvider", () => ({ useSiaSession: () => ({ session: { id: 1, username: "teste", roles: state.roles, superuser: false } }) }));
afterEach(cleanup);
describe("BottomNav", () => {
  it.each([
    ["Fichas", ["Início", "Alpinistas", "Encontros", "Calendário"]],
    ["Formação", ["Alpinistas", "Encontros", "Calendário"]],
    ["MME", ["Alpinistas", "Calendário"]],
  ])("mostra módulos de %s", (role, nomes) => {
    state.roles = [role]; state.path = "/calendario/1";
    render(<BottomNav />);
    expect(within(screen.getByRole("navigation", { name: "Navegação inferior" })).getAllByRole("link").map((link) => link.textContent)).toEqual(nomes);
    expect(screen.getByRole("link", { name: "Calendário" }).getAttribute("aria-current")).toBe("page");
  });
  it("não renderiza sem módulos", () => {
    state.roles = [];
    render(<BottomNav />);
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});
