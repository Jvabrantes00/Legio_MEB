// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { CalendarOccurrence } from "../lib/institutional-calendar";
import { MonthView, YearView } from "./InstitutionalCalendarViews";

afterEach(cleanup);
const occurrence: CalendarOccurrence = { id: "1", origem_id: 1, origem: "DIA_ENCONTRO", data: "2027-03-10", titulo: "Primeiro dia", subtitulo: null, confirmacao: "PROVISORIA", publicavel_externamente: false, encontro_id: 1, conflito: null, encontro_titulo: "Encontro fictício", encontro_tipo: "Escalada", encontro_status: "ativo", pode_editar_calendario: true };
const items = [occurrence, { ...occurrence, id: "2" }, { ...occurrence, id: "3" }, { ...occurrence, id: "4" }];

it("limita cartões, preserva provisório e mostra até três pontos", () => {
  render(<MonthView year={2027} month={2} occurrences={items} canManage selectedDate={null} onSelectDate={vi.fn()} onOpenEncounter={vi.fn()} onCreateAt={vi.fn()} />);
  expect(screen.getAllByRole("button", { name: /Encontro fictício, data sujeita a confirmação/ })).toHaveLength(2);
  expect(screen.getByRole("button", { name: "Ver mais 2 compromissos de 10/03/2027" })).toBeTruthy();
  expect(screen.getByLabelText("4 compromisso(s)").children).toHaveLength(3);
});

it("mostra selos e nomes acessíveis dos meses", () => {
  render(<YearView year={2027} occurrences={[occurrence]} current={{ year: 2027, month: 2 }} onOpenMonth={vi.fn()} />);
  expect(screen.getByRole("button", { name: "Abrir Março de 2027, 1 compromissos" }).textContent).toContain("1 compromisso");
  expect(screen.getByRole("button", { name: "Abrir Abril de 2027" }).textContent).toContain("Livre");
});
