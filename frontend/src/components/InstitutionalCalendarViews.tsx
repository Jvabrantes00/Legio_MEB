"use client";

import { Plus } from "lucide-react";

import {
  MONTH_LABELS,
  WEEKDAY_LABELS,
  agendaItemDisplayTitle,
  formatDateOnly,
  monthGrid,
  occurrencesByDate,
  type CalendarOccurrence,
} from "../lib/institutional-calendar";
import { EncounterCategoryIcon } from "./icons/EncounterCategoryIcon";

interface OccurrenceCardProps {
  item: CalendarOccurrence;
  compact?: boolean;
  onOpen: (item: CalendarOccurrence) => void;
}

export function OccurrenceCard({ item, compact = false, onOpen }: OccurrenceCardProps) {
  const provisional = item.confirmacao === "PROVISORIA";
  const secondary = item.origem === "DIA_ENCONTRO"
    ? (item.subtitulo ? item.titulo : "Dia do Encontro")
    : agendaItemDisplayTitle(item);
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className={`calendar-event-card group/event w-full text-center focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao ${compact ? "px-1.5 py-1" : "px-2 py-1.5"}`}
      aria-label={`${item.encontro_titulo}${provisional ? ", data sujeita a confirmação" : ""}; ${secondary}; ${formatDateOnly(item.data)}`}
    >
      <span className="flex items-center justify-center gap-1 truncate text-xs font-bold text-sia-tinta">
        <EncounterCategoryIcon className="h-3.5 w-3.5 shrink-0 text-sia-acao" />
        <span className="truncate">{item.encontro_titulo}{provisional ? <span aria-hidden="true"> *</span> : null}</span>
        {provisional ? <span className="sr-only"> Data ainda sujeita a confirmação.</span> : null}
      </span>
      {!compact ? <span className="mt-0.5 block truncate text-xs font-medium text-sia-acao-forte">{secondary}</span> : null}
      {!compact && item.origem === "REUNIAO_PREPARATORIA" && item.subtitulo ? <span className="block truncate text-xs text-sia-texto-sec">{item.subtitulo}</span> : null}
    </button>
  );
}

interface MonthViewProps {
  year: number;
  month: number;
  occurrences: CalendarOccurrence[];
  canManage: boolean;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
  onOpenEncounter: (item: CalendarOccurrence) => void;
  onCreateAt: (date: string) => void;
}

export function MonthView({
  year, month, occurrences, canManage, selectedDate,
  onSelectDate, onOpenEncounter, onCreateAt,
}: MonthViewProps) {
  const cells = monthGrid(year, month);
  const byDate = occurrencesByDate(occurrences);
  const selectedItems = selectedDate ? (byDate.get(selectedDate) ?? []) : [];

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border border-sia-linha bg-sia-branco shadow-sm">
        <div className="grid min-w-[308px] grid-cols-7 border-b border-sia-linha bg-sia-nevoa">
          {WEEKDAY_LABELS.map((label) => <div key={label} className="px-1 py-3 text-center text-xs font-bold uppercase tracking-[0.12em] text-sia-texto-sec">{label}</div>)}
        </div>
        <div className="grid min-w-[308px] grid-cols-7">
          {cells.map((cell) => {
            const items = byDate.get(cell.key) ?? [];
            const visible = items.slice(0, 2);
            const hidden = items.length - visible.length;
            return (
              <div key={cell.key} className={`calendar-day group/day relative min-h-20 border-b border-r border-sia-linha sm:min-h-36 sm:p-2 ${cell.inCurrentMonth ? "bg-sia-branco text-sia-tinta" : "bg-sia-nevoa text-sia-texto-sec"} ${selectedDate === cell.key ? "ring-2 ring-inset ring-sia-acao" : ""}`}>
                <button type="button" onClick={() => onSelectDate(cell.key)} className="flex min-h-11 min-w-11 w-full items-start justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao sm:min-h-0 sm:min-w-0 sm:w-auto sm:justify-start" aria-label={`Selecionar ${formatDateOnly(cell.key)}`}>
                  <span className={`flex h-7 w-7 items-center justify-center text-xs font-bold ${cell.isToday ? "rounded-full bg-sia-acao text-sia-branco" : ""}`}>{cell.day}</span>
                </button>
                {canManage ? <button type="button" onClick={() => onCreateAt(cell.key)} aria-label={`Criar compromisso em ${formatDateOnly(cell.key)}`} className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-full text-sia-acao opacity-0 transition group-hover/day:opacity-100 focus:opacity-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao max-sm:hidden"><Plus size={14} /></button> : null}
                <div className="mt-1 hidden space-y-1 sm:block">
                  {visible.map((item) => <OccurrenceCard key={item.id} item={item} onOpen={onOpenEncounter} />)}
                  {hidden > 0 ? <button type="button" onClick={() => onSelectDate(cell.key)} className="w-full rounded-md py-1 text-center text-xs font-bold text-sia-acao hover:bg-sia-suave focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao" aria-label={`Ver mais ${hidden} compromissos de ${formatDateOnly(cell.key)}`}>+{hidden}</button> : null}
                </div>
                {items.length > 0 ? <span className="flex justify-center gap-1 sm:hidden" aria-label={`${items.length} compromisso(s)`}>{items.slice(0, 3).map((item) => <span key={item.id} aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sia-acao" />)}</span> : null}
              </div>
            );
          })}
        </div>
      </div>

      {selectedDate ? (
        <section className="rounded-2xl border border-sia-linha bg-sia-branco p-4 shadow-sm" aria-labelledby="selected-day-title">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-bold uppercase tracking-[0.15em] text-sia-acao">Dia selecionado</p><h2 id="selected-day-title" className="text-lg font-bold text-sia-tinta">{formatDateOnly(selectedDate, { weekday: "long", day: "2-digit", month: "long" })}</h2></div>
            {canManage ? <button type="button" onClick={() => onCreateAt(selectedDate)} className="inline-flex min-h-11 items-center gap-1 rounded-lg border border-sia-linha px-3 py-2 text-sm font-bold text-sia-acao hover:bg-sia-suave"><Plus size={16} />Novo</button> : null}
          </div>
          {selectedItems.length ? <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{selectedItems.map((item) => <OccurrenceCard key={item.id} item={item} onOpen={onOpenEncounter} />)}</div> : <p className="mt-3 text-sm text-sia-texto-sec">Nenhum compromisso nesta data.</p>}
        </section>
      ) : null}
    </div>
  );
}

interface YearViewProps {
  year: number;
  occurrences: CalendarOccurrence[];
  current: { year: number; month: number };
  onOpenMonth: (month: number) => void;
}

export function YearView({ year, occurrences, current, onOpenMonth }: YearViewProps) {
  const byDate = occurrencesByDate(occurrences);
  return (
    <div className="space-y-4">
    <p className="text-sm text-sia-texto-sec">Os pontos marcam dias com compromisso. Clique num mês para abrir a visão mensal.</p>
    <div className="calendar-year-grid grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {MONTH_LABELS.map((label, month) => {
        const cells = monthGrid(year, month);
        const count = cells.filter((cell) => cell.inCurrentMonth).reduce((total, cell) => total + (byDate.get(cell.key)?.length ?? 0), 0);
        const isCurrent = current.year === year && current.month === month;
        return (
          <button key={label} type="button" onClick={() => onOpenMonth(month)} className={`rounded-2xl border bg-sia-branco p-4 text-left shadow-sm transition motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-flutuante focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao ${isCurrent ? "border-sia-acao" : "border-sia-linha"}`} aria-label={`Abrir ${label} de ${year}${count ? `, ${count} compromissos` : ""}`}>
            <div className="mb-3 flex items-center justify-between"><h2 className="font-bold text-sia-tinta">{label}</h2><span className="rounded-full bg-sia-neutro-fundo px-2 py-1 text-xs font-semibold text-sia-texto-sec">{count ? `${count} ${count === 1 ? "compromisso" : "compromissos"}` : "Livre"}</span></div>
            <div className="grid grid-cols-7 gap-y-1 text-center">
              {WEEKDAY_LABELS.map((weekday) => <span key={weekday} className="text-xs font-bold text-sia-texto-sec">{weekday.slice(0, 1)}</span>)}
              {cells.map((cell) => {
                const hasItems = (byDate.get(cell.key)?.length ?? 0) > 0;
                return <span key={cell.key} className={`relative flex h-5 items-center justify-center text-xs ${cell.inCurrentMonth ? "text-sia-tinta" : "text-sia-desativado"} ${cell.isToday ? "rounded-full bg-sia-acao font-bold text-sia-branco" : ""}`}>{cell.day}{hasItems && cell.inCurrentMonth ? <span className="absolute bottom-0 h-1 w-1 rounded-full bg-sia-acao" /> : null}</span>;
              })}
            </div>
          </button>
        );
      })}
    </div>
    </div>
  );
}
