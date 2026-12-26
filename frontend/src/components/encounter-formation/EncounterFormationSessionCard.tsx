"use client";

import { useEffect, useRef, useState } from "react";
import { StatusChip } from "../ui/StatusChip";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";
import { parseFormationSelector, type FormationSession, type FormationTheme, type FormationSelector } from "../../lib/encounter-formation/encounter-formation-contract";

const buttonStyle = "min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 text-sm font-semibold text-sia-tinta hover:bg-sia-nevoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao disabled:text-sia-desativado";
const fieldStyle = "max-w-full min-w-0 min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao";
const sessionLabels = { planejada: "Planejada", realizada: "Realizada", cancelada: "Cancelada" };
const speakerLabels = { previsto: "Previsto", ministrou: "Ministrou", nao_ministrou: "Não ministrou" };

export function EncounterFormationSessionCard({ session, themes, encontroId, tipo, canPlan, canRealize, busy, action }: { session: FormationSession; themes: FormationTheme[]; encontroId: number; tipo: string | null; canPlan: boolean; canRealize: boolean; busy: boolean; action: (path: string, method: string, body: unknown, inDialog?: boolean) => Promise<string | null> }) {
  const [theme, setTheme] = useState(session.tema_codigo);
  const [search, setSearch] = useState("");
  const [submittedSearch, setSubmittedSearch] = useState("");
  const [external, setExternal] = useState("");
  const [results, setResults] = useState<FormationSelector["results"]>([]);
  const [page, setPage] = useState(1);
  const [more, setMore] = useState(false);
  const [error, setError] = useState("");
  const [dialog, setDialog] = useState<"cancelar" | "realizar" | null>(null);
  const [dialogError, setDialogError] = useState("");
  const [outcomes, setOutcomes] = useState<Record<number, string>>({});
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchGeneration = useRef(0);
  const base = `/sessoes-formativas/${session.id}/`;
  const planned = session.status === "planejada";
  const catalogTheme = themes.find((item) => item.tema_codigo === session.tema_codigo);
  const date = session.realizada_em === null ? null : new Date(session.realizada_em);
  const realization = session.realizada_em === null ? "Ainda não" : date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" }) : "Registrada";
  useEffect(() => { if (dialog) dialogRef.current?.showModal(); }, [dialog]);
  async function lookup(nextPage: number, term: string) {
    const generation = nextPage === 1 ? ++searchGeneration.current : searchGeneration.current;
    setError("");
    if (nextPage === 1) { setSubmittedSearch(term); setResults([]); setMore(false); setPage(1); }
    try {
      const params = new URLSearchParams({ encontro: String(encontroId), search: term, page: String(nextPage) });
      const response = await siaFetch(`/sessoes-formativas/seletor-palestrantes/?${params}`);
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível buscar palestrantes."));
      const data = parseFormationSelector(await response.json());
      if (generation !== searchGeneration.current) return;
      setResults((previous) => nextPage === 1 ? data.results : [...previous, ...data.results]); setPage(nextPage); setMore(!!data.next);
    } catch (caught) { if (generation === searchGeneration.current) setError(caught instanceof Error ? caught.message : "Não foi possível buscar palestrantes."); }
  }
  async function confirm() {
    const body = dialog === "cancelar" ? {} : { resultados: session.palestrantes.map((speaker) => ({ palestrante_id: speaker.id, status: outcomes[speaker.id] })) };
    setDialogError("");
    const message = await action(`${base}${dialog}/`, "POST", body, true);
    if (message) setDialogError(message);
    else { dialogRef.current?.close(); setDialog(null); }
  }
  return <article className="min-w-0 rounded-xl border border-sia-linha bg-sia-branco p-4">
    <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,2fr)_11rem_11rem] lg:items-center">
      <div className="flex min-w-0 items-start gap-3">{catalogTheme && <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sia-suave font-bold text-sia-acao-forte">{catalogTheme.ordem}</span>}<h4 className="min-w-0 break-words font-bold text-sia-tinta">{session.titulo_snapshot}</h4></div>
      <div className="min-w-0">{session.palestrantes.length ? <ul className="space-y-2">{session.palestrantes.map((speaker) => { const name = speaker.nome_alpinista || speaker.nome_externo; return <li className="flex min-w-0 items-center gap-2 text-sm text-sia-tinta" key={speaker.id}><span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sia-suave font-semibold text-sia-acao-forte">{name.trim().split(/\s+/).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("")}</span><span className="min-w-0 break-words">{name} — {speakerLabels[speaker.status]}</span></li>; })}</ul> : <p>Nenhum palestrante.</p>}</div>
      <div><StatusChip status={session.status === "planejada" ? "preparacao" : session.status === "realizada" ? "confirmado" : "neutro"}>Estado: {sessionLabels[session.status]}</StatusChip></div>
      <p className="text-sm text-sia-texto-sec">Realização: {realization}</p>
    </div>
    {planned && (canPlan || canRealize) && <details className="mt-4 border-t border-sia-linha pt-3"><summary className="cursor-pointer font-semibold text-sia-acao">Gerenciar<span className="sr-only"> {session.titulo_snapshot}</span></summary><div className="mt-4 space-y-3">
      {canPlan && session.palestrantes.map((speaker) => <div key={speaker.id} className="flex flex-wrap items-center gap-2 text-sm"><span className="break-words">{speaker.nome_alpinista || speaker.nome_externo}</span><button className={buttonStyle} type="button" disabled={busy} onClick={() => void action(`${base}remover-palestrante/`, "POST", { palestrante_id: speaker.id })}>Remover palestrante</button></div>)}
      {canPlan && <><div className="flex flex-wrap items-center gap-2"><label className="text-sm font-semibold">Alterar tema <select className={fieldStyle} value={theme} onChange={(e) => setTheme(e.target.value)}>{themes.map((item) => <option key={item.tema_codigo} value={item.tema_codigo}>{item.titulo}</option>)}</select></label><button className={buttonStyle} type="button" disabled={busy || !theme} onClick={() => void action(`${base}alterar-tema/`, "PATCH", { tema_codigo: theme })}>Alterar tema</button></div>
        <div className="space-y-2"><label className="text-sm font-semibold">Buscar Alpinista <input ref={searchRef} className={fieldStyle} value={search} maxLength={100} onChange={(e) => setSearch(e.target.value)} /></label> <button className={buttonStyle} type="button" disabled={busy} onClick={() => void lookup(1, search.trim())}>Buscar</button>{error && <p role="alert" className="text-sia-vermelho-texto">{error}</p>}<ul className="divide-y divide-sia-linha">{results.map((person) => <li className="flex items-center justify-between gap-2 py-2" key={person.perfil_alpinista_id}>{person.nome} <button className={buttonStyle} type="button" disabled={busy} onClick={() => void action(`${base}adicionar-palestrante/`, "POST", { perfil_alpinista_id: person.perfil_alpinista_id })}>Adicionar</button></li>)}</ul>{more && <button className={buttonStyle} type="button" onClick={() => void lookup(page + 1, submittedSearch)}>Mais resultados</button>}{results.length > 0 && <button className={buttonStyle} type="button" onClick={() => { searchGeneration.current += 1; setResults([]); setMore(false); setError(""); searchRef.current?.focus(); }}>Fechar lista</button>}</div>
        {tipo !== "AVC" && <div className="flex flex-wrap items-center gap-2"><label className="text-sm font-semibold">Nome externo <input className={fieldStyle} value={external} maxLength={255} onChange={(e) => setExternal(e.target.value)} /></label><button className={buttonStyle} type="button" disabled={busy || !external.trim()} onClick={() => void action(`${base}adicionar-palestrante/`, "POST", { nome_externo: external.trim() })}>Adicionar externo</button></div>}
        <button className={buttonStyle} type="button" disabled={busy} onClick={() => { setDialogError(""); setDialog("cancelar"); }}>Cancelar sessão</button></>}
      {canRealize && <button className={buttonStyle} type="button" disabled={busy} onClick={() => { setDialogError(""); setDialog("realizar"); }}>Registrar realização</button>}
    </div></details>}
    {planned && !canPlan && <p>Planejamento e palestrantes indisponíveis nesta etapa.</p>}
    {planned && !canRealize && <p>Realização indisponível nesta etapa.</p>}
    {dialog && <dialog className="w-full max-w-lg space-y-4 rounded-2xl border border-sia-linha bg-sia-branco p-6 shadow-xl backdrop:bg-sia-tinta" ref={dialogRef} onCancel={() => setDialog(null)} aria-labelledby={`formation-dialog-${session.id}`}><h4 className="text-lg font-bold text-sia-tinta" id={`formation-dialog-${session.id}`}>{dialog === "cancelar" ? "Confirmar cancelamento" : "Confirmar realização"}</h4>{dialogError && <p role="alert" className="rounded-lg border border-sia-vermelho-texto bg-sia-recusado-fundo p-3 text-sia-vermelho-texto">{dialogError}</p>}{dialog === "realizar" && !session.palestrantes.length && <p id={`formation-speakers-required-${session.id}`}>Adicione ao menos um palestrante antes de confirmar a realização.</p>}{dialog === "realizar" && session.palestrantes.map((speaker) => <label className="flex flex-wrap items-center gap-2 text-sm font-semibold" key={speaker.id}>{speaker.nome_alpinista || speaker.nome_externo}<select className={fieldStyle} value={outcomes[speaker.id] ?? ""} onChange={(e) => setOutcomes({ ...outcomes, [speaker.id]: e.target.value })}><option value="">Selecione o resultado</option><option value="ministrou">Ministrou</option><option value="nao_ministrou">Não ministrou</option></select></label>)}<div className="flex flex-wrap gap-2"><button className={buttonStyle} type="button" onClick={() => { dialogRef.current?.close(); setDialog(null); }}>Voltar</button><button className={buttonStyle} type="button" aria-describedby={dialog === "realizar" && !session.palestrantes.length ? `formation-speakers-required-${session.id}` : undefined} disabled={busy || (dialog === "realizar" && (!session.palestrantes.length || session.palestrantes.some((speaker) => !outcomes[speaker.id])))} onClick={() => void confirm()}>Confirmar</button></div></dialog>}
  </article>;
}
