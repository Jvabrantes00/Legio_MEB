// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppHeader } from "./AppHeader";

const state = vi.hoisted(() => ({ loading: false, error: null as string | null }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
vi.mock("../SiaSessionProvider", () => ({ useSiaSession: () => ({ session: { id: 1, username: "teste", roles: [], superuser: false }, ...state }) }));
afterEach(cleanup);
describe("AppHeader", () => {
  it("informa ausência de módulos", () => {
    state.loading = false; state.error = null;
    render(<AppHeader />);
    expect(screen.getByText("Nenhum módulo disponível para seu papel.")).toBeTruthy();
  });
  it("não informa ausência durante carregamento ou erro", () => {
    state.loading = true; state.error = null;
    const { rerender } = render(<AppHeader />);
    expect(screen.queryByText("Nenhum módulo disponível para seu papel.")).toBeNull();
    state.loading = false; state.error = "erro"; rerender(<AppHeader />);
    expect(screen.queryByText("Nenhum módulo disponível para seu papel.")).toBeNull();
  });
});
