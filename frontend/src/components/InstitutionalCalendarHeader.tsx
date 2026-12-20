"use client";

import { ChevronLeft, ChevronRight, Download, Plus } from "lucide-react";

import { MONTH_LABELS, type CalendarFilter, type CalendarView } from "../lib/institutional-calendar";

interface InstitutionalCalendarHeaderProps {
  cursor: { year: number; month: number };
  view: CalendarView;
  filter: CalendarFilter;
  canManage: boolean;
  onMove: (delta: number) => void;
  onToday: () => void;
  onView: (view: CalendarView) => void;
  onFilter: (filter: CalendarFilter) => void;
  onExport: () => void;
  onCreate: () => void;
}

export function InstitutionalCalendarHeader({
  cursor, view, filter, canManage, onMove, onToday, onView, onFilter, onExport, onCreate,
}: InstitutionalCalendarHeaderProps) {
  return (
    <header className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="hidden text-xs font-semibold uppercase tracking-widest text-sia-texto-sec sm:block">Calendário do Movimento</p>
          <h1 className="text-3xl font-bold text-sia-tinta sm:mt-1 sm:text-4xl">Calendário</h1>
          <p className="mt-1 hidden text-sia-texto-sec sm:block">Os Encontros e a agenda de cada um: preparatórias, Pré-Encontro, dias e avaliação.</p>
        </div>

        {canManage ? <div className="flex gap-2">
          <button type="button" onClick={onExport} className="calendar-control gap-2 px-4 text-sm font-semibold"><Download size={18} /><span className="sr-only sm:hidden">Exportar calendário</span><span className="hidden sm:inline">Exportar</span></button>
          <button type="button" onClick={onCreate} className="hidden min-h-11 items-center gap-2 rounded-xl bg-sia-acao px-4 text-sm font-semibold text-sia-branco hover:bg-sia-acao-forte focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao sm:inline-flex"><Plus size={17} />Novo compromisso</button>
        </div> : null}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-sia-linha bg-sia-branco p-3">
        <div className="flex min-w-0 flex-1 items-center gap-1 sm:flex-none">
          <button type="button" onClick={() => onMove(-1)} aria-label={view === "month" ? "Mês anterior" : "Ano anterior"} className="calendar-control"><ChevronLeft size={18} /></button>
          <h2 aria-live="polite" className="min-w-0 flex-1 text-center text-base font-bold text-sia-tinta sm:min-w-40 sm:text-xl">{view === "month" ? `${MONTH_LABELS[cursor.month]} ${cursor.year}` : cursor.year}</h2>
          <button type="button" onClick={() => onMove(1)} aria-label={view === "month" ? "Próximo mês" : "Próximo ano"} className="calendar-control"><ChevronRight size={18} /></button>
        </div>
        <button type="button" onClick={onToday} className="calendar-control px-3 text-sm font-semibold">Hoje</button>
        <div role="group" aria-label="Modo de visualização" className="flex rounded-xl bg-sia-suave p-1">
          {(["month", "year"] as const).map((mode) => <button key={mode} type="button" aria-pressed={view === mode} onClick={() => onView(mode)} className={`min-h-11 rounded-lg px-3 text-sm font-semibold ${view === mode ? "bg-sia-branco text-sia-tinta shadow-sm" : "text-sia-texto-sec"}`}>{mode === "month" ? "Mês" : "Ano"}</button>)}
        </div>
        <div role="group" aria-label="Filtrar por categoria" className="flex w-full gap-2 overflow-x-auto lg:ml-auto lg:w-auto">
          <button type="button" aria-pressed={filter === "all"} onClick={() => onFilter("all")} className={`calendar-filter shrink-0 ${filter === "all" ? "calendar-filter-active" : ""}`}>Todos</button>
          <button type="button" aria-pressed={filter === "encounter"} onClick={() => onFilter("encounter")} className={`calendar-filter shrink-0 ${filter === "encounter" ? "calendar-filter-active" : ""}`}>Encontros</button>
          {(["Eventos", "Outros"] as const).map((label) => <button key={label} type="button" disabled className="calendar-filter shrink-0" title="Disponível quando o módulo existir">{label} <span className="text-xs">em breve</span></button>)}
        </div>
      </div>
    </header>
  );
}
