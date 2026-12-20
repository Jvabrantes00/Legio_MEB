// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModuleNav } from "./ModuleNav";

const state = vi.hoisted(() => ({ roles: [] as string[], path: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => state.path }));
vi.mock("../SiaSessionProvider", () => ({ useSiaSession: () => ({ session: { id: 1, username: "teste", roles: state.roles, superuser: false } }) }));
afterEach(cleanup);
describe("ModuleNav", () => {
  it.each([
    ["Fichas", ["Início", "Alpinistas", "Encontros", "Calendário"]],
    ["Formação", ["Alpinistas", "Encontros", "Calendário"]],
    ["MME", ["Alpinistas", "Calendário"]],
  ])("mostra módulos de %s", (role, nomes) => {
    state.roles = [role]; state.path = "/";
    render(<ModuleNav />);
    expect(within(screen.getByRole("navigation", { name: "Navegação principal" })).getAllByRole("link").map((link) => link.textContent)).toEqual(nomes);
  });
  it("marca a rota aninhada e não marca início", () => {
    state.roles = ["Fichas"]; state.path = "/encontros/1";
    render(<ModuleNav />);
    expect(screen.getByRole("link", { name: "Encontros" }).getAttribute("aria-current")).toBe("page");
    expect(screen.getByRole("link", { name: "Início" }).hasAttribute("aria-current")).toBe(false);
  });
});
