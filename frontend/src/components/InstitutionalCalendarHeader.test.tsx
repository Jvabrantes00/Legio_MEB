// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { InstitutionalCalendarHeader } from "./InstitutionalCalendarHeader";

afterEach(cleanup);
const props = { cursor: { year: 2027, month: 2 }, view: "month" as const, filter: "all" as const, canManage: true, onMove: vi.fn(), onToday: vi.fn(), onView: vi.fn(), onFilter: vi.fn(), onExport: vi.fn(), onCreate: vi.fn() };

it("apresenta controles e ações para gestão", () => {
  render(<InstitutionalCalendarHeader {...props} />);
  expect(screen.getByRole("heading", { name: "Calendário" })).toBeTruthy();
  expect(screen.getByRole("heading", { name: "Março 2027" }).getAttribute("aria-live")).toBe("polite");
  expect(screen.getByRole("button", { name: "Mês" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Todos" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByRole("button", { name: "Encontros" }).getAttribute("aria-pressed")).toBe("false");
  expect((screen.getByRole("button", { name: /Eventos/ }) as HTMLButtonElement).disabled).toBe(true);
  expect((screen.getByRole("button", { name: /Outros/ }) as HTMLButtonElement).title).toBe("Disponível quando o módulo existir");
  expect(screen.getByRole("button", { name: "Novo compromisso" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Mês anterior" }));
  expect(props.onMove).toHaveBeenCalledWith(-1);
});

it("oculta ações para consulta e nomeia navegação anual", () => {
  render(<InstitutionalCalendarHeader {...props} canManage={false} view="year" filter="encounter" />);
  expect(screen.queryByRole("button", { name: /Exportar/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Novo compromisso" })).toBeNull();
  expect(screen.getByRole("button", { name: "Ano anterior" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Próximo ano" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Encontros" }).getAttribute("aria-pressed")).toBe("true");
});
