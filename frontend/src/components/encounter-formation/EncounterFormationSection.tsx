"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";
import { parseFormationCatalog, parseFormationSessions, type FormationSession, type FormationTheme } from "../../lib/encounter-formation/encounter-formation-contract";
import { EncounterFormationSessionCard } from "./EncounterFormationSessionCard";

export function EncounterFormationSection({ encontroId, gerenciar, context }: { encontroId: number; gerenciar: boolean; context: { tipo: string; lifecycle: string } | null }) {
  const [sessions, setSessions] = useState<FormationSession[]>([]);
  const [themes, setThemes] = useState<FormationTheme[]>([]);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cancelledId = useRef<number | null>(null);
  const visibleSessions = sessions.filter((session) => session.status !== "cancelada");
  const blocks = [
    { code: "PRE_ESCALADA", title: "Pré-Escalada" }, { code: "PRE_AVC", title: "Pré-AVC" },
    { code: "SEXTA", title: "Sexta" }, { code: "SABADO", title: "Sábado" },
    { code: "DOMINGO", title: "Domingo" }, { code: "OUTROS", title: "Outros momentos" },
  ];
  const grouped = blocks.map((block) => ({ ...block, sessions: visibleSessions.filter((session) => {
    const theme = themes.find((item) => item.tema_codigo === session.tema_codigo);
    return block.code === "OUTROS" ? !theme || !blocks.slice(0, 5).some((item) => item.code === theme.bloco) : theme?.bloco === block.code;
  }).sort((a, b) => (themes.find((item) => item.tema_codigo === a.tema_codigo)?.ordem ?? Number.MAX_SAFE_INTEGER) - (themes.find((item) => item.tema_codigo === b.tema_codigo)?.ordem ?? Number.MAX_SAFE_INTEGER) || a.id - b.id) }));
  useLayoutEffect(() => {
    if (cancelledId.current !== null) {
      if (!sessions.some((session) => session.id === cancelledId.current && session.status !== "cancelada")) titleRef.current?.focus();
      cancelledId.current = null;
    }
  }, [sessions]);
  const known = !!context?.tipo && !!context?.lifecycle;
  const plan = gerenciar && known && ["agendado", "em_preparacao", "em_andamento"].includes(context?.lifecycle ?? "");
  const realize = gerenciar && known && ["em_andamento", "finalizado"].includes(context?.lifecycle ?? "");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const [sessionsResponse, catalogResponse] = await Promise.all([siaFetch(`/sessoes-formativas/?encontro=${encontroId}`), siaFetch(`/catalogo-formacao/?encontro=${encontroId}`)]);
      if (!sessionsResponse.ok) throw new Error(await readApiError(sessionsResponse, "Não foi possível carregar as sessões."));
      if (!catalogResponse.ok) throw new Error(await readApiError(catalogResponse, "Não foi possível carregar o catálogo."));
      setSessions(parseFormationSessions(await sessionsResponse.json())); setThemes(parseFormationCatalog(await catalogResponse.json()));
    } catch (caught) { cancelledId.current = null; setError(caught instanceof Error ? caught.message : "Não foi possível carregar a formação."); }
    finally { setLoading(false); setLoaded(true); }
  }, [encontroId]);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);
  async function action(path: string, method: string, body: unknown, inDialog = false): Promise<string | null> {
    setBusy(true); setError("");
    try {
      const response = await siaFetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível concluir a operação."));
      const cancellation = path.match(/^\/sessoes-formativas\/(\d+)\/cancelar\/$/);
      if (cancellation) cancelledId.current = Number(cancellation[1]);
      await load(); return null;
    } catch (caught) { const message = caught instanceof Error ? caught.message : "Não foi possível concluir a operação."; if (!inDialog) setError(message); return message; }
    finally { setBusy(false); }
  }
  return <section aria-labelledby="formation-title" className="min-w-0 space-y-5">
    <h2 ref={titleRef} tabIndex={-1} id="formation-title" className="text-xl font-bold">Formação</h2>
    {!gerenciar || !known ? <p>Consulta disponível. A gestão exige permissão e contexto do Encontro.</p> : !plan && !realize ? <p>Ações indisponíveis nesta etapa do Encontro.</p> : null}
    {error && <p role="alert" className="text-sia-vermelho-texto">{error}</p>}
    {loading && <p role="status">{loaded ? "Atualizando formação..." : "Carregando formação..."}</p>}
    {loaded && <>
      {visibleSessions.length > 0 && <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{[
        ["Sessões planejadas", visibleSessions.filter((session) => session.status === "planejada").length],
        ["Realizadas", visibleSessions.filter((session) => session.status === "realizada").length],
        ["Sem palestrante", visibleSessions.filter((session) => session.palestrantes.length === 0).length],
      ].map(([label, count]) => <div key={label} className="rounded-xl border border-sia-linha bg-sia-branco p-4"><p className="text-sm text-sia-texto-sec">{label}</p><p className="mt-1 text-2xl font-bold text-sia-tinta">{count}</p></div>)}</div>}
      {gerenciar && known && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-sia-linha bg-sia-branco p-4"><label htmlFor="formation-create" className="text-sm font-semibold text-sia-tinta">Tema da nova sessão</label><select className="max-w-full min-w-0 min-h-11 rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao disabled:text-sia-desativado" id="formation-create" value={selected} onChange={(e) => setSelected(e.target.value)} disabled={!plan || busy}><option value="">Selecione</option>{themes.map((theme) => <option key={theme.tema_codigo} value={theme.tema_codigo}>{theme.titulo}</option>)}</select><button className="min-h-11 rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao disabled:text-sia-desativado" type="button" disabled={!plan || !selected || busy} onClick={() => void action("/sessoes-formativas/", "POST", { encontro_id: encontroId, tema_codigo: selected })}>Planejar sessão</button>{!plan && <span className="text-sm text-sia-texto-sec">Planejamento indisponível nesta etapa.</span>}</div>}
      {!visibleSessions.length ? <p>Nenhuma sessão formativa cadastrada.</p> : <div className="space-y-3">{grouped.flatMap((block) => block.sessions.length ? [
        <h3 key={`block-${block.code}`} className="flex flex-wrap items-baseline gap-2 pt-3 text-lg font-bold text-sia-tinta">{block.title} <span className="text-sm font-normal text-sia-texto-sec">{block.sessions.length} {block.sessions.length === 1 ? "sessão" : "sessões"}</span></h3>,
        ...block.sessions.map((session) => <EncounterFormationSessionCard key={`session-${session.id}`} session={session} themes={themes} encontroId={encontroId} tipo={context?.tipo ?? null} canPlan={!!plan} canRealize={!!realize} busy={busy} action={action} />),
      ] : [])}</div>}
    </>}
  </section>;
}
