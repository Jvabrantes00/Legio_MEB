"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { buildEncounterTeamPath, parseEncounterTeams, type EncounterTeam } from "../../lib/encounter-team/encounter-team-contract";
import { parseEncounterWorkspaceSummary, type EncounterWorkspaceCapabilities, type EncounterWorkspaceSummary } from "../../lib/encounter-workspace-contract";
import { errorMessage, readApiError } from "../../lib/form-api-error";
import { siaFetch } from "../../lib/sia-api";
import { useSiaSession } from "../SiaSessionProvider";
import { canManageEncontros, canManageInstitutionalCalendar } from "../../lib/sia-capabilities";
import { EncounterTeamSetup } from "./EncounterTeamSetup";
import { EncounterTeamWorkActions } from "./EncounterTeamWorkActions";
import { EncounterTeamInvites } from "./EncounterTeamInvites";
import { EncounterTeamOverview, teamNumbers, teamSituation } from "./EncounterTeamOverview";
import { Card } from "../ui/Card";
import { StatusChip } from "../ui/StatusChip";

type PanelProps = { encontroId: number; capabilities: EncounterWorkspaceCapabilities | null | undefined; equipes: Pick<EncounterWorkspaceSummary["equipes"], "modelo_equipes" | "quantidade_equipes"> | null; resumoErro?: string | null; secao?: "equipes" | "convites" };
export function EncounterTeamPanel(props: PanelProps) {
  const { session } = useSiaSession();
  const key = JSON.stringify([props.encontroId, props.capabilities, canManageEncontros(session), props.equipes?.modelo_equipes, props.equipes?.quantidade_equipes]);
  return <EncounterTeamPanelContent key={key} {...props} />;
}
function EncounterTeamPanelContent({ encontroId, capabilities, equipes, resumoErro, secao }: PanelProps) {
  const { session } = useSiaSession();
  const allowed = capabilities?.acessar_equipes === true && ["consultar_resumo", "consultar_encontristas", "consultar_contato", "acessar_pre_encontro", "acessar_equipes", "acessar_formacao", "acessar_agenda", "consultar_inscricoes", "configurar_inscricoes"].every((key) => typeof capabilities[key as keyof EncounterWorkspaceCapabilities] === "boolean");
  const manage = allowed && canManageEncontros(session);
  const context = JSON.stringify([encontroId, capabilities, manage, equipes?.modelo_equipes, equipes?.quantidade_equipes]);
  const [retry, setRetry] = useState(0);
  const [lifecycle, setLifecycle] = useState<string | null>(null);
  const [candidates, setCandidates] = useState<{ id: number; name: string }[]>([]);
  const onCandidates = useCallback((value: { id: number; name: string }[]) => setCandidates(value), []);
  useEffect(() => {
    if (!manage) return;
    const controller = new AbortController();
    setLifecycle(null);
    async function loadLifecycle() {
      try {
        const response = await siaFetch(`/encontros/${encontroId}/workspace/`, { signal: controller.signal });
        if (!response.ok) throw new Error("Resumo indisponível.");
        const summary = parseEncounterWorkspaceSummary(await response.json());
        if (!controller.signal.aborted) setLifecycle(summary.lifecycle);
      } catch { if (!controller.signal.aborted) setLifecycle(null); }
    }
    void loadLifecycle();
    return () => controller.abort();
  }, [encontroId, manage, retry]);
  const [busy, setBusy] = useState<{ context: string; value: boolean } | null>(null);
  const contextRef = useRef(context);
  useEffect(() => { contextRef.current = context; }, [context]);
  const busyRef = useRef(false);
  const onBusy = useCallback((value: boolean) => {
    if (value && busyRef.current) return false;
    busyRef.current = value; setBusy({ context, value }); return true;
  }, [context]);
  const [result, setResult] = useState<{ context: string; token: number; data: EncounterTeam[] | null; error: string | null } | null>(null);
  const [listState, setListState] = useState<{ context: string; token: number; state: "loading" | "ready" | "error" } | null>(null);
  const requestId = useRef(0);
  const shouldLoad = allowed && equipes !== null && (equipes.modelo_equipes === "CANONICO" || equipes.quantidade_equipes > 0);
  const refresh = useCallback(() => { if (contextRef.current === context) setRetry((value) => value + 1); }, [context]);
  const onListState = useCallback((state: "loading" | "ready" | "error", token: number) => setListState({ context, token, state }), [context]);
  useEffect(() => {
    const current = ++requestId.current;
    if (!shouldLoad) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await siaFetch(buildEncounterTeamPath(encontroId), { signal: controller.signal });
        if (!response.ok) throw new Error(response.status === 403 ? "Você não tem permissão para acessar as equipes deste Encontro." : await readApiError(response, "Não foi possível carregar as equipes."));
        const data = parseEncounterTeams(await response.json());
        if (!controller.signal.aborted && current === requestId.current) setResult({ context, token: retry, data, error: null });
      } catch (error: unknown) {
        if (!controller.signal.aborted && current === requestId.current) setResult((previous) => ({ context, token: retry, data: previous?.context === context ? previous.data : null, error: errorMessage(error, "Não foi possível carregar as equipes.") }));
      }
    }
    void load();
    return () => controller.abort();
  }, [shouldLoad, encontroId, context, retry]);
  const current = shouldLoad && result?.context === context ? result : null;
  const listRequired = manage && equipes?.modelo_equipes === "CANONICO";
  const loading = shouldLoad && (current?.token !== retry || (listRequired && (listState?.context !== context || listState.token !== retry || listState.state === "loading")));
  const stale = !!current?.error || (listRequired && listState?.context === context && listState.token === retry && listState.state === "error");
  const disabled = (busy?.context === context && busy.value) || loading || stale;
  const canWithdraw = ["em_preparacao", "em_andamento", "finalizado"].includes(lifecycle ?? "");
  const canResult = ["em_andamento", "finalizado"].includes(lifecycle ?? "");
  const statusLabels = { aguardando_alocacao: "Aguardando alocação", alocado: "Alocado", trabalhou: "Trabalhou", faltou: "Faltou", retirado: "Retirado" };
  return <section aria-label="Equipes" className="space-y-5">
    <h2 hidden={secao === "convites"} className="text-2xl font-bold text-sia-tinta">Equipes</h2>
    {!equipes ? resumoErro ? <p role="alert">Resumo de equipes indisponível.</p> : <p role="status">Carregando resumo de equipes...</p> : <>
    <div hidden={secao === "convites"} className="space-y-5">
    {equipes.modelo_equipes === "LEGADO" && <p>O modelo canônico de Equipes não está ativo neste Encontro (modelo legado).</p>}
    {allowed && <fieldset disabled={disabled}><EncounterTeamSetup encontroId={encontroId} modelo={equipes.modelo_equipes} canActivate={canManageInstitutionalCalendar(session)} canPrepare={canManageEncontros(session)} onChange={() => equipes.modelo_equipes === "LEGADO" ? window.location.reload() : setRetry((value) => value + 1)} /></fieldset>}
    {allowed && equipes.modelo_equipes === "LEGADO" && equipes.quantidade_equipes > 0 ? <p>Canônicos preexistentes — não ativos no modelo LEGADO</p> : null}
    </div>
    {loading && current?.data && <p role="status">Atualizando...</p>}
    {stale && current?.data && <div role="alert">Os dados podem estar desatualizados. <button className="min-h-11 font-semibold text-sia-acao underline" type="button" onClick={refresh}>Tentar novamente</button></div>}
    {!allowed ? <p>A consulta de equipes não está disponível neste contexto.</p> : !shouldLoad ? null : !current ? <p role="status">Carregando equipes...</p> : current.error && !current.data ? <div role="alert" className="rounded-xl border border-sia-vermelho-texto bg-sia-recusado-fundo p-4 text-sm text-sia-vermelho-texto"><p>{current.error}</p><button className="min-h-11 mt-3 rounded-lg border border-sia-vermelho-texto bg-sia-branco px-3 py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao" type="button" onClick={() => setRetry((value) => value + 1)}>Tentar novamente</button></div> : <div hidden={secao === "convites"} className="space-y-5">{current.data?.length === 0 ? equipes.modelo_equipes === "CANONICO" ? <p className="rounded-xl border border-sia-linha bg-sia-branco p-4 text-sm text-sia-texto-sec">Equipes ainda não preparadas</p> : null : current.data && <><EncounterTeamOverview teams={current.data} /><div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">{current.data.slice().sort((a, b) => a.ordem - b.ordem).map((team) => <Card key={team.id} className="min-w-0 space-y-4 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3"><h3 className="text-lg font-bold text-sia-tinta">{team.nome}</h3><span className="font-bold text-sia-tinta">{teamNumbers(team).preenchidas}{teamNumbers(team).total === null ? "" : ` / ${teamNumbers(team).total}`}</span></div>
      <StatusChip status={teamSituation(team) === "Completa" ? "confirmado" : teamSituation(team) === "Abaixo da referência" ? "pendente" : teamSituation(team) === "Acima da referência" ? "recusado" : "neutro"}>{teamSituation(team)}</StatusChip>
      <p className="text-sm text-sia-texto-sec">Capacidade mínima: {team.capacidade_minima_recomendada ?? "não definida"} · máxima: {team.capacidade_maxima_recomendada ?? "não definida"}</p>
      {(team.capacidade.motivos.length > 0 || team.composicao.motivos.length > 0) && <details><summary className="min-h-11 cursor-pointer font-semibold text-sia-acao">Ver avisos</summary>{([["Capacidade", team.capacidade], ["Composição", team.composicao]] as const).map(([label, assessment]) => {
        const groups = assessment.motivos.reduce<Map<string, typeof assessment.motivos>>((acc, reason) => {
          const key = JSON.stringify([reason.codigo, reason.categoria, reason.mensagem]);
          acc.set(key, [...(acc.get(key) ?? []), reason]);
          return acc;
        }, new Map());
        return <div key={label} className="rounded-xl border border-sia-linha bg-sia-nevoa p-3 text-sm text-sia-tinta"><p className="font-semibold">{label}: {assessment.resultado}</p><ul className="mt-2 space-y-2">{[...groups.values()].map((reasons, index) => <li key={index}><p>{reasons[0].mensagem}</p>{reasons.some((reason) => reason.contexto) && <ul className="mt-1 list-disc space-y-1 pl-5 text-sia-texto-sec">{[...new Set(reasons.filter((reason) => reason.contexto).map((reason) => JSON.stringify(reason.contexto)))].map((context) => { const values = JSON.parse(context) as Record<string, number>; const roleName = team.roles.find((role) => role.id === values.role_id)?.nome; return <li key={context}>{Object.entries(values).map(([key, value]) => key === "role_id" && roleName ? `Função: ${roleName} (id ${value})` : `${key.replaceAll("_", " ")}: ${value}`).join(" · ")}</li>; })}</ul>}</li>)}</ul></div>;
      })}</details>}
      <div className="space-y-3 border-t border-sia-linha pt-4">{team.roles.slice().sort((a, b) => a.ordem - b.ordem).map((role) => <div key={role.id} className="min-w-0 space-y-2"><h4 className="font-semibold text-sia-tinta">{role.nome}</h4><p className="text-sm text-sia-texto-sec">Vagas estruturais: {role.quantidade_estrutural ?? "não definida"}</p><ul className="space-y-2 text-sm text-sia-tinta">{role.trabalhos.map((person) => <li key={person.id} className="min-w-0 border-t border-sia-linha pt-2"><div className="flex min-w-0 items-center gap-2"><span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sia-suave text-xs font-bold text-sia-tinta">{person.pessoa_nome.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="min-w-0 break-words">{person.pessoa_nome} — {statusLabels[person.status]}</span></div>{manage && person.status === "alocado" && <details open={secao === undefined ? true : undefined}><summary className="min-h-11 cursor-pointer text-sia-acao">Ações de {person.pessoa_nome}</summary><EncounterTeamWorkActions trabalhoId={person.id} personName={person.pessoa_nome} teams={current.data ?? []} currentRoleId={role.id} candidates={candidates} canWithdraw={canWithdraw} canResult={canResult} finalizado={lifecycle === "finalizado"} disabled={disabled} onBusy={onBusy} refresh={refresh} /></details>}</li>)}</ul></div>)}</div>
    </Card>)}</div></>}</div>}
    <div hidden={secao === "equipes"}>{equipes.modelo_equipes === "CANONICO" && <EncounterTeamInvites key={context} encontroId={encontroId} teams={current?.data ?? []} enabled={manage} canWithdraw={canWithdraw} finalizado={lifecycle === "finalizado"} onCandidates={onCandidates} refreshToken={retry} refresh={refresh} disabled={disabled} onBusy={onBusy} onListState={onListState} />}</div>
    </>}
  </section>;
}
