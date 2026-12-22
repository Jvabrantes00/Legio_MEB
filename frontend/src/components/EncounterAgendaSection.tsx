"use client";

import { useCallback, useEffect, useState } from "react";

import { siaFetch } from "../lib/sia-api";
import { errorMessage, readApiError } from "../lib/form-api-error";
import {
  agendaGroup,
  agendaItemDisplayTitle,
  formatDateOnly,
  sortAgendaItemsChronologically,
  type EncounterAgendaItem,
  type EncounterAgendaResponse,
} from "../lib/institutional-calendar";
import { EncounterCategoryIcon } from "./icons/EncounterCategoryIcon";

const GROUPS = ["Pré-Encontro", "Dias do Encontro", "Preparação", "Pós-Encontro"] as const;

export function AgendaItems({ items, painel = false, lateral = false }: { items: EncounterAgendaItem[]; painel?: boolean; lateral?: boolean }) {
  if (painel) return (
    <div className="space-y-6">
      {GROUPS.map((group) => {
        const groupItems = sortAgendaItemsChronologically(items.filter((item) => agendaGroup(item.origem) === group));
        return <section key={group} aria-labelledby={`agenda-${group.replaceAll(" ", "-")}`}>
          <h3 id={`agenda-${group.replaceAll(" ", "-")}`} className="text-xs font-bold uppercase tracking-wider text-sia-texto-sec">{group}</h3>
          {groupItems.length ? <ul className="mt-3 space-y-2">{groupItems.map((item) => {
            const visibleSubtitle = item.origem === "DIA_ENCONTRO" ? null : item.subtitulo;
            return <li key={item.id} className="flex items-center gap-4 rounded-sia-card border border-sia-linha p-3 text-sm text-sia-tinta">
              <time dateTime={item.data} className="flex min-w-16 flex-col items-center rounded-xl bg-sia-suave p-2 font-bold text-sia-tinta">
                <span className="text-lg">{item.data.slice(8, 10)}</span>
                <span className="text-xs font-normal text-sia-texto-sec">{formatDateOnly(item.data, { weekday: "short", month: undefined, day: undefined, year: undefined }).replaceAll(".", "")} · {formatDateOnly(item.data, { month: "short", day: undefined, year: undefined }).replaceAll(".", "")}</span>
              </time>
              <span className="min-w-0"><span className="block font-medium hyphens-none">{agendaItemDisplayTitle(item)}</span>{visibleSubtitle ? <span className="mt-0.5 block text-xs text-sia-texto-sec">{visibleSubtitle}</span> : null}</span>
            </li>;
          })}</ul> : <p className="mt-3 text-sm text-sia-texto-sec">Nenhum item.</p>}
        </section>;
      })}
    </div>
  );
  return (
    <div className={lateral ? "grid gap-4" : "grid gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-4"}>
      {GROUPS.map((group) => {
        const groupItems = sortAgendaItemsChronologically(
          items.filter((item) => agendaGroup(item.origem) === group),
        );
        return (
          <section key={group} aria-labelledby={`agenda-${group.replaceAll(" ", "-")}`} className="rounded-sia-card border border-sia-linha bg-sia-nevoa p-4 sm:p-5">
            <h3 id={`agenda-${group.replaceAll(" ", "-")}`} className="text-xs font-bold uppercase tracking-[0.16em] text-sia-texto-sec">
              {group}
            </h3>
            {groupItems.length ? (
              <ul className="mt-4 space-y-4 sm:space-y-5">
                {groupItems.map((item) => {
                  const visibleSubtitle = item.origem === "DIA_ENCONTRO" ? null : item.subtitulo;
                  return (
                    <li key={item.id} className="grid gap-1 text-sm text-sia-tinta sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-x-4">
                      <time dateTime={item.data} className="shrink-0 font-semibold text-sia-tinta">
                        {formatDateOnly(item.data, { day: "2-digit", month: "2-digit" })}
                      </time>
                      <span className="min-w-0">
                        <span className="block font-medium hyphens-none">{agendaItemDisplayTitle(item)}</span>
                        {visibleSubtitle ? <span className="mt-0.5 block text-xs text-sia-texto-sec">{visibleSubtitle}</span> : null}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="mt-3 text-sm text-sia-texto-sec">Nenhum item.</p>}
          </section>
        );
      })}
    </div>
  );
}

export function EncounterAgendaSection({ encontroId, lateral = false }: { encontroId: number | string; lateral?: boolean }) {
  const [agenda, setAgenda] = useState<EncounterAgendaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setLoadError(null);
    try {
      const response = await siaFetch(`/calendario-institucional/encontros/${encontroId}/agenda/`, { signal });
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível carregar a Agenda."));
      const body: EncounterAgendaResponse = await response.json();
      setAgenda(body.itens);
    } catch (error: unknown) {
      if (signal?.aborted) return;
      setLoadError(errorMessage(error, "Não foi possível carregar a Agenda."));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [encontroId]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void load(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [load]);

  return (
    <section className="rounded-sia-card border border-sia-linha bg-sia-branco p-5" aria-labelledby="encontro-agenda-title">
      <div className="mb-4 flex items-center gap-3">
        <span className="rounded-lg bg-sia-suave p-2 text-sia-acao"><EncounterCategoryIcon /></span>
        <div>
          <h2 id="encontro-agenda-title" className="text-xl font-bold text-sia-tinta">{lateral ? "Datas do Encontro" : "Agenda"}</h2>
          <p className="text-sm text-sia-texto-sec">Dias, preparação e pós-Encontro na fonte canônica.</p>
        </div>
      </div>
      {loading ? <p className="text-sm text-sia-texto-sec" role="status">Carregando Agenda...</p> : null}
      {loadError ? (
        <div className="flex flex-wrap items-center gap-3 text-sm text-sia-vermelho-texto" role="alert">
          <span>{loadError}</span>
          <button type="button" onClick={() => void load()} className="min-h-11 font-semibold underline">Tentar novamente</button>
        </div>
      ) : null}
      {!loading && !loadError && agenda.length === 0 ? <p className="text-sm text-sia-texto-sec">Nenhum item de Agenda cadastrado.</p> : null}
      {!loading && !loadError && agenda.length > 0 ? <AgendaItems items={agenda} lateral={lateral} /> : null}
    </section>
  );
}
