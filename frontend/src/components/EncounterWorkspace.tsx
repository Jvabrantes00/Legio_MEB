"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { SiaIcon } from "./icons/SiaIcon";
import type { SiaIconName } from "./icons/sia-icon-paths";
import { Card } from "./ui/Card";
import { Button } from "./ui/Button";
import { EncounterWorkspaceHeader, encounterLifecycleLabel } from "./EncounterWorkspaceHeader";

import {
  parseEncounterWorkspaceCapabilities,
  parseEncounterWorkspaceContext,
  parseEncounterWorkspaceSummary,
  type EncounterWorkspaceCapabilities,
  type EncounterWorkspaceContext,
  type EncounterWorkspaceSummary,
} from "../lib/encounter-workspace-contract";
import { errorMessage, readApiError } from "../lib/form-api-error";
import { siaFetch } from "../lib/sia-api";
import { EncounterAgendaSection } from "./EncounterAgendaSection";
import { EncounterQuadranteSection } from "./encounter-quadrante/EncounterQuadranteSection";

export type EncounterWorkspaceTab =
  | "visao-geral"
  | "encontristas"
  | "pre-encontro"
  | "equipe"
  | "quadrante";

type EncounterWorkspaceProps = {
  encontroId: string;
  activeTab: EncounterWorkspaceTab;
  onTabChange: (tab: EncounterWorkspaceTab) => void;
  renderEncontristas?: (capabilities: EncounterWorkspaceCapabilities, summary: EncounterWorkspaceSummary | null) => ReactNode;
  renderPreEncounter?: () => ReactNode;
  renderTeam?: (capabilities: EncounterWorkspaceCapabilities, equipes: EncounterWorkspaceSummary["equipes"] | null, resumoErro: string | null, context: { tipo: string; lifecycle: string } | null) => ReactNode;
};

type WorkspaceTabDefinition = {
  id: EncounterWorkspaceTab;
  label: string;
  icon: SiaIconName;
};

function formatDateOnly(value: string): string {
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return value;
  return new Intl.DateTimeFormat("pt-BR").format(new Date(year, month - 1, day));
}

async function responseError(response: Response, fallback: string): Promise<string> {
  if (response.status === 403) return "Você não tem permissão para acessar esta área do Encontro.";
  if (response.status === 404) return "Encontro não encontrado.";
  if (response.status >= 500) return "O Workspace está temporariamente indisponível.";
  return readApiError(response, fallback);
}

export function EncounterWorkspaceOverview({
  summary,
  capabilities,
  encontroId,
  onTabChange,
  tabs,
  pending,
}: {
  summary: EncounterWorkspaceSummary | null;
  capabilities: EncounterWorkspaceCapabilities;
  encontroId: string;
  onTabChange: (tab: EncounterWorkspaceTab) => void;
  tabs: WorkspaceTabDefinition[];
  pending: ReactNode;
}) {
  const dates = summary?.agenda.datas_principais ?? [];
  const tabFor = (id: EncounterWorkspaceTab) => tabs.find((tab) => tab.id === id);
  return (
    <div className="space-y-5" data-testid="workspace-overview">
      {summary?.alertas.length ? (
        <section aria-labelledby="workspace-alerts-title" className="space-y-2">
          <h2 id="workspace-alerts-title" className="sr-only">Alertas do Encontro</h2>
          {summary.alertas.map((alert) => (
            <div key={alert.codigo} role="alert" className="flex gap-3 rounded-xl border border-sia-atencao-texto bg-sia-atencao-fundo px-4 py-3 text-sm text-sia-atencao-texto">
              <AlertTriangle aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{alert.mensagem}</span>
            </div>
          ))}
        </section>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          {summary ? <><h2 className="text-xl font-bold text-sia-tinta">Como está cada frente</h2>
            <div className="grid gap-4 sm:grid-cols-2">
            <FrontCard title="Encontristas" icon="alpinistas" valueLabel="confirmados" value={summary.encontristas.confirmados} total={summary.pre_encontro.capacidade} totalLabel="Não configurada" tab={tabFor("encontristas")} onTabChange={onTabChange}>
              <OverviewDetail label="Pendentes" value={summary.encontristas.pendentes} /><OverviewDetail label="Inscrições recebidas" value={summary.encontristas.inscricoes_recebidas} />
            </FrontCard>
            {capabilities.acessar_pre_encontro ? <FrontCard title="Pré-Encontro" icon="preencontro" valueLabel="check-ins" value={summary.pre_encontro.quantidade_checkins} tab={tabFor("pre-encontro")} onTabChange={onTabChange}>
              <OverviewDetail label="Aptos" value={summary.pre_encontro.quantidade_aptos} /><OverviewDetail label="Aguardando decisão" value={summary.pre_encontro.quantidade_aguardando_decisao} /><OverviewDetail label="Data" value={summary.pre_encontro.data ? formatDateOnly(summary.pre_encontro.data) : "Não configurada"} />
            </FrontCard> : null}
            {capabilities.acessar_equipes ? <FrontCard title="Equipe" icon="equipes" valueLabel="vagas preenchidas" value={summary.equipes.vagas_preenchidas} total={summary.equipes.vagas_estruturais} totalLabel="Não definidas" tab={tabFor("equipe")} onTabChange={onTabChange}>
              <OverviewDetail label="Vagas estruturais" value={summary.equipes.vagas_estruturais ?? "Não definidas"} /><OverviewDetail label="Equipes" value={summary.equipes.quantidade_equipes} /><OverviewDetail label="Funções" value={summary.equipes.quantidade_funcoes} />
            </FrontCard> : null}
            {capabilities.acessar_formacao ? <FrontCard title="Formação" icon="formacao" valueLabel="sessões realizadas" value={summary.formacao.realizadas} total={summary.formacao.total_sessoes} tab={tabFor("equipe")} onTabChange={onTabChange}>
              <OverviewDetail label="Planejadas" value={summary.formacao.planejadas} /><OverviewDetail label="Canceladas" value={summary.formacao.canceladas} />
            </FrontCard> : null}
            </div>
          </> : pending}
        </div>
        <aside className="min-w-0 space-y-4">
          {capabilities.acessar_agenda ? <EncounterAgendaSection encontroId={encontroId} lateral /> : null}
          {summary ? <OverviewCard title="Encontro"><dl className="grid gap-3 text-sm">
            <OverviewDetail label="Tipo" value={summary.encontro.tipo} /><OverviewDetail label="Situação" value={encounterLifecycleLabel(summary.lifecycle)} /><OverviewDetail label="Local" value={summary.encontro.local || "Não informado"} /><OverviewDetail label="Capacidade" value={summary.pre_encontro.capacidade ?? "Não configurada"} /><OverviewDetail label="Datas principais" value={dates.length ? dates.map(formatDateOnly).join(" · ") : "Não configuradas"} />
            {capabilities.acessar_agenda ? <><OverviewDetail label="Itens" value={summary.agenda.quantidade_itens} /><OverviewDetail label="Agenda" value={summary.agenda.oficializada ? "Oficializada" : summary.agenda.configurada ? "Em planejamento" : "Não configurada"} /><OverviewDetail label="Próximo item" value={summary.agenda.proximo_item ? formatDateOnly(summary.agenda.proximo_item) : "Nenhum próximo item"} /></> : null}
          </dl></OverviewCard> : null}
        </aside>
      </div>
    </div>
  );
}

function FrontCard({ title, icon, valueLabel, value, total, totalLabel = "Não definidas", tab, onTabChange, children }: { title: string; icon: SiaIconName; valueLabel: string; value: number; total?: number | null; totalLabel?: string; tab?: WorkspaceTabDefinition; onTabChange: (tab: EncounterWorkspaceTab) => void; children: ReactNode }) {
  return <Card className="flex h-full flex-col gap-4 p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sia-suave text-sia-acao"><SiaIcon name={icon} className="h-5 w-5" /></span><h2 className="text-lg font-bold text-sia-tinta">{title}</h2></div>
    <div className="flex flex-wrap items-baseline gap-2"><p className="text-3xl font-bold text-sia-tinta"><span>{value}</span>{total !== undefined ? <span className="text-lg text-sia-texto-sec"> / {total ?? totalLabel}</span> : null}</p><span className="text-sm text-sia-texto-sec">{valueLabel}</span></div>
    {total != null && total > 0 ? <progress aria-hidden="true" max={total} value={Math.min(value, total)} className="h-2 w-full accent-sia-acao" /> : null}
    <dl className="grid gap-2 text-sm sm:grid-cols-2">{children}</dl>
    {tab ? <div className="mt-auto pt-1"><Button variante="secundario" onClick={() => onTabChange(tab.id)}>Abrir {tab.label}</Button></div> : null}
  </Card>;
}

function OverviewCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Card className="p-5">
      <h2 className="mb-4 text-lg font-bold text-sia-tinta">{title}</h2>
      {children}
    </Card>
  );
}

function OverviewDetail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div>
      <dt className="text-sia-texto-sec">{label}</dt>
      <dd className="mt-1 font-semibold text-sia-tinta">{value}</dd>
    </div>
  );
}

export function EncounterWorkspace({
  encontroId,
  activeTab,
  onTabChange,
  renderEncontristas,
  renderPreEncounter,
  renderTeam,
}: EncounterWorkspaceProps) {
  const [capabilities, setCapabilities] = useState<EncounterWorkspaceCapabilities | null>(null);
  const [summary, setSummary] = useState<EncounterWorkspaceSummary | null>(null);
  const [context, setContext] = useState<EncounterWorkspaceContext | null>(null);
  const [contextError, setContextError] = useState<string | null>(null);
  const [capabilitiesLoading, setCapabilitiesLoading] = useState(true);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [capabilitiesError, setCapabilitiesError] = useState<string | null>(null);
  const [summaryError, setSummaryError] = useState<string | null>(null);

  const loadSummary = useCallback(async (signal?: AbortSignal) => {
    setSummaryLoading(true);
    setSummaryError(null);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/workspace/`, { signal });
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível carregar a Visão geral."));
      const body = parseEncounterWorkspaceSummary(await response.json());
      if (!signal?.aborted) setSummary(body);
    } catch (caught: unknown) {
      if (!signal?.aborted) {
        setSummary(null);
        setSummaryError(errorMessage(caught, "Não foi possível carregar a Visão geral."));
      }
    } finally {
      if (!signal?.aborted) setSummaryLoading(false);
    }
  }, [encontroId]);

  const loadContext = useCallback(async (signal?: AbortSignal) => {
    setContextError(null);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/workspace/contexto/`, { signal });
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível carregar o contexto do Encontro."));
      const body = parseEncounterWorkspaceContext(await response.json());
      if (!signal?.aborted) setContext(body);
    } catch (caught: unknown) {
      if (!signal?.aborted) {
        setContext(null);
        setContextError(errorMessage(caught, "Não foi possível carregar o contexto do Encontro."));
      }
    }
  }, [encontroId]);

  const loadWorkspace = useCallback(async (signal?: AbortSignal) => {
    setCapabilitiesLoading(true);
    setCapabilitiesError(null);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/workspace/capabilities/`, { signal });
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível carregar o acesso ao Workspace."));
      const parsed = parseEncounterWorkspaceCapabilities(await response.json());
      if (signal?.aborted) return;
      setCapabilities(parsed);
      setCapabilitiesLoading(false);
      setContext(null);
      setContextError(null);
      if (parsed.consultar_resumo) await loadSummary(signal);
      else {
        setSummary(null);
        setSummaryLoading(false);
        if (parsed.acessar_formacao) await loadContext(signal);
      }
    } catch (caught: unknown) {
      if (!signal?.aborted) {
        setCapabilities(null);
        setCapabilitiesError(errorMessage(caught, "Não foi possível carregar o acesso ao Workspace."));
      }
    } finally {
      if (!signal?.aborted) setCapabilitiesLoading(false);
    }
  }, [encontroId, loadSummary, loadContext]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => void loadWorkspace(controller.signal), 0);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [loadWorkspace]);

  const tabs = useMemo<WorkspaceTabDefinition[]>(() => {
    if (!capabilities) return [];
    return [
      capabilities.consultar_resumo
        ? { id: "visao-geral", label: "Visão geral", icon: "encontros" }
        : null,
      capabilities.consultar_encontristas && renderEncontristas
        ? { id: "encontristas", label: "Encontristas", icon: "alpinistas" }
        : null,
      capabilities.acessar_pre_encontro && renderPreEncounter
        ? { id: "pre-encontro", label: "Pré-Encontro", icon: "preencontro" }
        : null,
      (capabilities.acessar_equipes || capabilities.acessar_formacao) && renderTeam
        ? { id: "equipe", label: capabilities.acessar_formacao ? "Equipe e Formação" : "Equipe", icon: "equipes" }
        : null,
      capabilities.acessar_quadrante ? { id: "quadrante", label: "Quadrante", icon: "quadrante" } : null,
    ].filter((tab): tab is WorkspaceTabDefinition => tab !== null);
  }, [capabilities, renderEncontristas, renderPreEncounter, renderTeam]);

  useEffect(() => {
    if (tabs.length && !tabs.some((tab) => tab.id === activeTab)) {
      onTabChange(tabs[0].id);
    }
  }, [activeTab, onTabChange, tabs]);

  if (capabilitiesLoading) return <p className="p-10 text-sia-texto-sec" role="status">Carregando Workspace do Encontro...</p>;
  if (capabilitiesError || !capabilities) {
    return (
      <div className="space-y-4 p-6">
        <Link href="/encontros" className="text-sia-acao hover:underline">← Voltar aos encontros</Link>
        <div className="rounded-xl border border-sia-vermelho-texto bg-sia-recusado-fundo p-4 text-sia-vermelho-texto" role="alert">{capabilitiesError || "Workspace indisponível."}</div>
        <button type="button" onClick={() => void loadWorkspace()} className="font-semibold text-sia-acao underline">Tentar novamente</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <EncounterWorkspaceHeader summary={summary} context={context} capabilities={capabilities} />

      {capabilities.acessar_agenda && !capabilities.consultar_resumo ? <EncounterAgendaSection encontroId={encontroId} /> : null}

      {tabs.length ? (
        <nav aria-label="Áreas do Workspace" className="overflow-x-auto border-b border-sia-linha" data-testid="workspace-tabs-scroll">
          <div className="flex min-w-max">
            {tabs.map((tab) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex min-h-11 items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition-colors ${selected ? "border-sia-acao text-sia-tinta" : "border-sia-nevoa text-sia-texto-sec hover:bg-sia-suave"}`}
                >
                  <SiaIcon name={tab.icon} className="h-4 w-4" />
                  {tab.label}
                  {summary && tab.id === "encontristas" ? <span aria-hidden="true" className="rounded-full bg-sia-suave px-2 text-xs text-sia-tinta">{summary.encontristas.confirmados}</span> : null}
                  {summary && tab.id === "equipe" && capabilities.acessar_equipes ? <span aria-hidden="true" className="rounded-full bg-sia-suave px-2 text-xs text-sia-tinta">{summary.equipes.quantidade_equipes}</span> : null}
                </button>
              );
            })}
          </div>
        </nav>
      ) : null}

      <main>
        {contextError ? (
          <div className="rounded-xl border border-sia-vermelho-texto bg-sia-recusado-fundo p-4 text-sia-vermelho-texto" role="alert">
            <p>{contextError}</p>
            <button type="button" onClick={() => void loadContext()} className="mt-2 font-semibold underline">Tentar novamente</button>
          </div>
        ) : null}
        {!tabs.length ? <p className="rounded-xl border border-sia-linha bg-sia-branco p-6 text-sia-texto-sec" role="status">Nenhuma área disponível para o seu papel neste Encontro.</p> : activeTab === "visao-geral" ? capabilities.consultar_resumo ? (
          <EncounterWorkspaceOverview summary={summary} capabilities={capabilities} encontroId={encontroId} tabs={tabs} onTabChange={onTabChange} pending={summaryLoading ? <p className="rounded-xl border border-sia-linha bg-sia-branco p-6 text-sia-texto-sec" role="status">Carregando Visão geral...</p>
            : summaryError ? (
              <div className="rounded-xl border border-sia-vermelho-texto bg-sia-recusado-fundo p-4 text-sia-vermelho-texto" role="alert">
                <p>{summaryError}</p>
                <button type="button" onClick={() => void loadSummary()} className="mt-2 font-semibold underline">Tentar novamente</button>
              </div>
            ) : <p className="rounded-xl border border-sia-linha bg-sia-branco p-6 text-sia-texto-sec">Visão geral indisponível.</p>} />
        ) : null : activeTab === "encontristas" ? renderEncontristas?.(capabilities, summary)
          : activeTab === "pre-encontro" ? renderPreEncounter?.()
            : activeTab === "equipe" && (capabilities.acessar_equipes || capabilities.acessar_formacao) ? renderTeam?.(capabilities, summary?.equipes ?? null, summaryError, summary ?? context ? { tipo: (summary ?? context)!.encontro.tipo, lifecycle: (summary ?? context)!.lifecycle } : null)
              : activeTab === "quadrante" && capabilities.acessar_quadrante ? <EncounterQuadranteSection encontroId={Number(encontroId)} saude={capabilities.acessar_saude_quadrante} gerar={capabilities.gerar_quadrante} exigirJustificativa={capabilities.exigir_justificativa_quadrante} context={summary ?? context ? { tipo: (summary ?? context)!.encontro.tipo, lifecycle: (summary ?? context)!.lifecycle } : null} />
                : null}
      </main>
    </div>
  );
}
