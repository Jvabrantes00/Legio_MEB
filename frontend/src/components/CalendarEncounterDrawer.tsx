"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Pencil, X } from "lucide-react";

import { errorMessage, readApiError } from "../lib/form-api-error";
import { keepFocusInsideDialog } from "../lib/dialog-focus";
import {
  type CalendarEncounterItem,
  type EncounterAgendaItem,
  type EncounterAgendaResponse,
} from "../lib/institutional-calendar";
import { siaFetch } from "../lib/sia-api";
import { AgendaItems } from "./EncounterAgendaSection";
import { CalendarEncounterEditor } from "./CalendarEncounterEditor";
import { EncounterCategoryIcon } from "./icons/EncounterCategoryIcon";

interface CalendarEncounterDrawerProps {
  encounter: CalendarEncounterItem | null;
  canManage: boolean;
  onClose: () => void;
  onChanged: () => Promise<void> | void;
}

type CalendarRequest = (path: string, init?: RequestInit) => Promise<Response>;

export function canOfficializeAgenda(encounter: CalendarEncounterItem, canManage: boolean): boolean {
  return canManage
    && encounter.pode_editar_calendario
    && encounter.status === "em_agendamento"
    && encounter.confirmacao === "PROVISORIA";
}

export async function officializeAgendaFromDrawer({
  encounterId,
  onChanged,
  reloadAgenda,
  request = siaFetch,
}: {
  encounterId: number;
  onChanged: () => Promise<void> | void;
  reloadAgenda: () => Promise<void>;
  request?: CalendarRequest;
}): Promise<number> {
  const response = await request(`/calendario-institucional/encontros/${encounterId}/oficializar/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  if (!response.ok) throw new Error(await readApiError(response, "Não foi possível oficializar a Agenda."));
  const body: { avisos_conflito?: unknown[] } = await response.json();
  await Promise.all([Promise.resolve(onChanged()), reloadAgenda()]);
  return body.avisos_conflito?.length ?? 0;
}

export function CalendarEncounterDrawer({ encounter, canManage, onClose, onChanged }: CalendarEncounterDrawerProps) {
  const [agenda, setAgenda] = useState<EncounterAgendaItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [officializing, setOfficializing] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionWarnings, setActionWarnings] = useState(0);
  const closeButton = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const editor = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (editing) editor.current?.scrollIntoView?.({ block: "start" });
  }, [editing]);

  const load = useCallback(async () => {
    if (!encounter) return;
    setLoading(true);
    setLoadError(null);
    try {
      const response = await siaFetch(`/calendario-institucional/encontros/${encounter.encontro_id}/agenda/`);
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível carregar a Agenda."));
      const body: EncounterAgendaResponse = await response.json();
      setAgenda(body.itens);
    } catch (error: unknown) {
      setLoadError(errorMessage(error, "Não foi possível carregar a Agenda."));
    } finally {
      setLoading(false);
    }
  }, [encounter]);

  useEffect(() => {
    if (!encounter) return;
    const timer = window.setTimeout(() => void load(), 0);
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => closeButton.current?.focus(), 0);
    const keydown = (event: KeyboardEvent) => {
      if ((event.key === "Escape" || event.key === "Tab") && dialog.current?.querySelector('[role="dialog"]')) return;
      if (event.key === "Escape") onClose();
      keepFocusInsideDialog(event, dialog.current);
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      window.clearTimeout(timer);
      window.clearTimeout(focusTimer);
      previous?.focus();
    };
  }, [encounter, load, onClose]);

  if (!encounter) return null;

  const changed = async () => {
    await Promise.all([Promise.resolve(onChanged()), load()]);
  };

  const officialize = async () => {
    setOfficializing(true);
    setActionError(null);
    setActionWarnings(0);
    try {
      const warnings = await officializeAgendaFromDrawer({
        encounterId: encounter.encontro_id,
        onChanged,
        reloadAgenda: load,
      });
      setActionWarnings(warnings);
    } catch (error: unknown) {
      setActionError(errorMessage(error, "Não foi possível oficializar a Agenda."));
    } finally {
      setOfficializing(false);
    }
  };

  const showOfficialize = canOfficializeAgenda(encounter, canManage);

  return (
    <div className="fixed inset-0 z-[60] flex justify-end" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-sia-tinta opacity-40" />
      <aside ref={dialog} role="dialog" aria-modal="true" aria-labelledby="calendar-drawer-title" tabIndex={-1} className={`relative flex h-full w-full flex-col bg-sia-branco shadow-flutuante sm:max-w-3xl xl:max-w-4xl ${editing && canManage ? "overflow-y-auto sm:overflow-hidden" : ""}`}>
        <header className="flex shrink-0 items-start justify-between gap-4 border-b border-sia-linha p-5 sm:p-7">
          <div className="flex gap-3">
            <span className="mt-1 rounded-xl bg-sia-suave p-2 text-sia-acao"><EncounterCategoryIcon label="Categoria Encontro" /></span>
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sia-acao">Encontro · {encounter.tipo}</p>
              <h2 id="calendar-drawer-title" className="mt-1 text-2xl font-bold text-sia-tinta">{encounter.titulo}</h2>
            </div>
          </div>
          <button ref={closeButton} type="button" onClick={onClose} aria-label="Fechar detalhes" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sia-tinta hover:bg-sia-suave focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"><X /></button>
        </header>

        <div className={`p-5 sm:p-7 ${editing && canManage ? "flex-none sm:min-h-0 sm:flex-1 sm:overflow-y-auto" : "min-h-0 flex-1 overflow-y-auto"}`}>
          {loading ? <p role="status" className="text-sm text-sia-texto-sec">Carregando Agenda...</p> : null}
          {loadError ? <div role="alert" className="text-sm text-sia-vermelho-texto">{loadError} <button type="button" onClick={() => void load()} className="font-semibold underline">Tentar novamente</button></div> : null}
          {!loading && !loadError && agenda.length > 0 ? <AgendaItems items={agenda} painel /> : null}
          {!loading && !loadError && agenda.length === 0 ? <p className="text-sm text-sia-texto-sec">Nenhum item na Agenda.</p> : null}
          {editing && canManage ? <div ref={editor}><CalendarEncounterEditor key={`${encounter.titulo}:${encounter.status}:${agenda.map((item) => `${item.id}:${item.data}:${item.subtitulo ?? ""}`).join("|")}`} encounter={encounter} agenda={agenda} onChanged={changed} onCancel={() => setEditing(false)} /></div> : null}
        </div>

        <div className="shrink-0 space-y-3 border-t border-sia-linha bg-sia-branco p-5 sm:p-7">
          {actionError ? <p role="alert" className="rounded-lg border border-sia-vermelho bg-sia-recusado-fundo px-4 py-3 text-sm text-sia-vermelho-texto">{actionError}</p> : null}
          {actionWarnings > 0 ? <p role="status" className="rounded-lg border border-sia-atencao bg-sia-atencao-fundo px-4 py-3 text-sm text-sia-atencao-texto">Existe outro compromisso em {actionWarnings} data(s). O aviso não bloqueou a oficialização.</p> : null}
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
            {showOfficialize ? <button type="button" disabled={officializing} onClick={() => void officialize()} className="inline-flex min-h-11 items-center justify-center justify-self-stretch rounded-xl border border-sia-linha px-4 text-sm font-bold text-sia-tinta hover:bg-sia-suave disabled:text-sia-desativado sm:justify-self-start">{officializing ? "Oficializando..." : "Oficializar agenda"}</button> : null}
            <div className="flex flex-col gap-3 sm:col-start-2 sm:flex-row sm:justify-self-end">
              {canManage ? <button type="button" onClick={() => setEditing((current) => !current)} className="order-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-sia-linha px-4 text-sm font-bold text-sia-tinta hover:bg-sia-suave sm:order-1"><Pencil size={16} />Editar calendário</button> : null}
              <Link href={`/encontros/${encounter.encontro_id}`} className="order-1 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-sia-acao px-4 text-sm font-bold text-sia-branco hover:bg-sia-acao-forte sm:order-2">Abrir Encontro completo <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>

      </aside>
    </div>
  );
}
