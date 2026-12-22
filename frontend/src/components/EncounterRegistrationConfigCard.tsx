"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

import {
  parseEncounterRegistrationConfig,
  parseEncounterWorkspaceCapabilities,
  type EncounterRegistrationConfig,
  type EncounterRegistrationConfigDraft,
  type EncounterWorkspaceCapabilities,
} from "../lib/encounter-workspace-contract";
import { errorMessage, readApiError } from "../lib/form-api-error";
import { siaFetch } from "../lib/sia-api";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { StatusChip } from "./ui/StatusChip";

const EMPTY_DRAFT: EncounterRegistrationConfigDraft = {
  capacidade: "",
  idade_minima: "",
  idade_maxima: "",
  inscricoes_abrem_em: "",
  inscricoes_encerram_em: "",
};

const STATUS_LABELS = {
  ainda_nao_abriu: "Ainda não abriu",
  abertas: "Inscrições abertas",
  encerradas: "Encerradas",
} as const;

function inProjectTimezone(iso: string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}T${part("hour")}:${part("minute")}`;
}

function draftFrom(config: EncounterRegistrationConfig): EncounterRegistrationConfigDraft {
  if (!config.configurado) return EMPTY_DRAFT;
  return {
    capacidade: String(config.capacidade),
    idade_minima: String(config.idade_minima),
    idade_maxima: String(config.idade_maxima),
    inscricoes_abrem_em: inProjectTimezone(config.inscricoes_abrem_em),
    inscricoes_encerram_em: inProjectTimezone(config.inscricoes_encerram_em),
  };
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    timeZone: "America/Sao_Paulo",
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(value));
}

export function EncounterRegistrationConfigCard({ encontroId }: { encontroId: string }) {
  const [capabilities, setCapabilities] = useState<EncounterWorkspaceCapabilities | null>(null);
  const [config, setConfig] = useState<EncounterRegistrationConfig | null>(null);
  const [persistedDraft, setPersistedDraft] = useState(EMPTY_DRAFT);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const path = `/encontros/${encontroId}/workspace/inscricoes/configuracao/`;

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setLoading(true);
      setLoadError(null);
      try {
        const capabilitiesResponse = await siaFetch(
          `/encontros/${encontroId}/workspace/capabilities/`,
          { signal: controller.signal },
        );
        if (!capabilitiesResponse.ok) {
          throw new Error(await readApiError(capabilitiesResponse, "Não foi possível consultar as ações de inscrições."));
        }
        const nextCapabilities = parseEncounterWorkspaceCapabilities(
          await capabilitiesResponse.json(),
        );
        if (controller.signal.aborted) return;
        setCapabilities(nextCapabilities);
        if (!nextCapabilities.consultar_inscricoes) return;

        const response = await siaFetch(path, { signal: controller.signal });
        if (!response.ok) {
          throw new Error(await readApiError(response, "Não foi possível carregar a configuração de inscrições."));
        }
        const nextConfig = parseEncounterRegistrationConfig(await response.json());
        if (controller.signal.aborted) return;
        const nextDraft = draftFrom(nextConfig);
        setConfig(nextConfig);
        setPersistedDraft(nextDraft);
        setDraft(nextDraft);
      } catch (caught: unknown) {
        if (!controller.signal.aborted) {
          setLoadError(errorMessage(caught, "Não foi possível carregar a configuração de inscrições."));
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [encontroId, path]);

  const dirty = useMemo(
    () => JSON.stringify(draft) !== JSON.stringify(persistedDraft),
    [draft, persistedDraft],
  );

  function update(field: keyof EncounterRegistrationConfigDraft, value: string) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function cancel() {
    setDraft(persistedDraft);
    setSaveError(null);
    setEditing(false);
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!dirty || saving) return;
    setSaving(true);
    setSaveError(null);
    try {
      const response = await siaFetch(path, {
        method: config?.configurado ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          capacidade: Number(draft.capacidade),
          idade_minima: Number(draft.idade_minima),
          idade_maxima: Number(draft.idade_maxima),
          inscricoes_abrem_em: draft.inscricoes_abrem_em,
          inscricoes_encerram_em: draft.inscricoes_encerram_em,
        }),
      });
      if (!response.ok) {
        setSaveError(await readApiError(response, "Não foi possível salvar a configuração de inscrições."));
        return;
      }
      const nextConfig = parseEncounterRegistrationConfig(await response.json());
      const nextDraft = draftFrom(nextConfig);
      setConfig(nextConfig);
      setPersistedDraft(nextDraft);
      setDraft(nextDraft);
      setEditing(false);
      toast.success("Configuração de inscrições salva");
    } catch (caught: unknown) {
      setSaveError(errorMessage(caught, "Falha ao salvar a configuração de inscrições."));
    } finally {
      setSaving(false);
    }
  }

  async function copyLink() {
    if (!config?.configurado) return;
    const link = `${window.location.origin}/inscricoes/${config.public_id}`;
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copiado");
    } catch {
      toast.error("Não foi possível copiar o link.");
    }
  }

  if (loading) return <Card className="mb-6 p-5">Carregando inscrições...</Card>;
  if (loadError) return <Card className="mb-6 p-5 text-sia-vermelho-texto">{loadError}</Card>;
  if (!capabilities?.consultar_inscricoes || config === null) return null;

  const showForm = editing;
  return (
    <Card role="region" className="mb-6 p-5" aria-labelledby="registration-config-title">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <div>
          <div className="flex flex-wrap items-center gap-3"><h2 id="registration-config-title" className="text-xl font-bold text-sia-tinta">Inscrições</h2>{config.configurado && !showForm ? <StatusChip status={config.status_janela === "abertas" ? "confirmado" : config.status_janela === "ainda_nao_abriu" ? "preparacao" : "neutro"}>{STATUS_LABELS[config.status_janela]}</StatusChip> : null}</div>
          {!config.configurado && <p className="mt-1 font-semibold text-sia-atencao-texto">Não configuradas</p>}
          {!config.configurado && <p className="mt-1 text-sm text-sia-atencao-texto">Inscrições ainda não configuradas.</p>}
        </div>
        {config.configurado && !showForm && (
          <div className="flex min-w-0 flex-wrap items-center gap-x-6 gap-y-3 text-sm text-sia-tinta">
            <p><strong>Período:</strong> {formatDateTime(config.inscricoes_abrem_em)} — {formatDateTime(config.inscricoes_encerram_em)}</p>
            <p><strong>Capacidade:</strong> {config.capacidade}</p>
            <p><strong>Faixa etária:</strong> <span>{config.idade_minima} a {config.idade_maxima} anos</span></p>
            <p className="min-w-0 break-all"><strong>Link:</strong> /inscricoes/{config.public_id}</p>
          </div>
        )}
        <div className="flex flex-wrap gap-2 sm:ml-auto">
          {config.configurado && !showForm && <Button variante="secundario" onClick={() => void copyLink()}>Copiar link</Button>}
          {!showForm && capabilities.configurar_inscricoes && <Button variante="secundario" onClick={() => setEditing(true)} className="text-sm">Editar configuração</Button>}
        </div>
      </div>

      {!config.configurado && !capabilities.configurar_inscricoes && (
        <p className="mt-3 text-sm text-sia-texto-sec">A configuração deve ser realizada por um usuário autorizado.</p>
      )}
      {!config.configurado && capabilities.configurar_inscricoes && !editing && (
        <button type="button" onClick={() => setEditing(true)} className="min-h-11 mt-4 rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco">
          Configurar inscrições
        </button>
      )}

      {showForm && capabilities.configurar_inscricoes && (
        <form onSubmit={save} className="mt-5 grid gap-4 sm:grid-cols-2">
          <label className="min-h-11 text-sm font-medium">Capacidade<input required min="1" type="number" value={draft.capacidade} onChange={(event) => update("capacidade", event.target.value)} className="mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
          <div />
          <label className="min-h-11 text-sm font-medium">Idade mínima<input required min="0" type="number" value={draft.idade_minima} onChange={(event) => update("idade_minima", event.target.value)} className="mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
          <label className="min-h-11 text-sm font-medium">Idade máxima<input required min="0" type="number" value={draft.idade_maxima} onChange={(event) => update("idade_maxima", event.target.value)} className="mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
          <label className="min-h-11 text-sm font-medium">Abertura das inscrições<input required type="datetime-local" value={draft.inscricoes_abrem_em} onChange={(event) => update("inscricoes_abrem_em", event.target.value)} className="mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
          <label className="min-h-11 text-sm font-medium">Encerramento das inscrições<input required type="datetime-local" value={draft.inscricoes_encerram_em} onChange={(event) => update("inscricoes_encerram_em", event.target.value)} className="mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
          {saveError && <p role="alert" className="text-sm font-medium text-sia-vermelho-texto sm:col-span-2">{saveError}</p>}
          <div className="flex flex-wrap gap-2 sm:col-span-2">
            <button type="submit" disabled={!dirty || saving} className="min-h-11 rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco disabled:text-sia-desativado">
              {saving ? "Salvando..." : "Salvar alterações"}
            </button>
            <button type="button" disabled={saving} onClick={cancel} className="min-h-11 rounded-lg border bg-sia-branco px-4 py-2 font-semibold disabled:text-sia-desativado">Cancelar</button>
          </div>
        </form>
      )}
    </Card>
  );
}
