"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import {
  parseEncounterCandidateFull,
  parseEncounterCandidatePage,
  parseEncounterCandidateSummary,
  type EncounterCandidateFull,
  type EncounterCandidatePage,
  type EncounterCandidateSummary,
  type EncounterWorkspaceCapabilities,
  type EncounterWorkspaceCandidateOrigin,
  type EncounterWorkspaceCandidateStatus,
  type EncounterWorkspaceSummary,
} from "../lib/encounter-workspace-contract";
import { errorMessage, readApiError } from "../lib/form-api-error";
import { siaFetch } from "../lib/sia-api";
import { EncounterCandidatesFunnel } from "./EncounterCandidatesFunnel";
import { Card } from "./ui/Card";
import { StatusChip } from "./ui/StatusChip";

type Candidate = EncounterCandidateSummary | EncounterCandidateFull;

type CandidateLoadResult = {
  requestKey: string;
  data: EncounterCandidatePage<Candidate> | null;
  error: string | null;
};

type EncounterCandidatesPanelProps = {
  encontroId: string;
  capabilities?: EncounterWorkspaceCapabilities | null;
  resumo?: EncounterWorkspaceSummary | null;
};

const STATUS_STYLE = { INSCRITO: "preparacao", CANCELADO: "neutro", AGUARDANDO_DECISAO: "pendente", APTO: "confirmado", NAO_APTO: "recusado", CONFIRMADO: "confirmado" } as const;

const STATUS_OPTIONS: ReadonlyArray<{
  value: EncounterWorkspaceCandidateStatus;
  label: string;
}> = [
  { value: "INSCRITO", label: "Inscrito" },
  { value: "CANCELADO", label: "Cancelado" },
  { value: "AGUARDANDO_DECISAO", label: "Aguardando decisão" },
  { value: "APTO", label: "Apto" },
  { value: "NAO_APTO", label: "Não apto" },
  { value: "CONFIRMADO", label: "Confirmado" },
];

const ORIGIN_OPTIONS: ReadonlyArray<{
  value: EncounterWorkspaceCandidateOrigin;
  label: string;
}> = [
  { value: "INSCRICAO", label: "Inscrição" },
  { value: "PESSOA", label: "Pessoa existente" },
  { value: "AVULSO", label: "Avulso" },
];

const APTITUDE_LABELS = {
  apto: "Apto",
  nao_apto: "Não apto",
  aguardando_decisao_diretoria: "Aguardando decisão da Diretoria",
} as const;

function hasValidAccess(
  capabilities: EncounterWorkspaceCapabilities | null | undefined,
): capabilities is EncounterWorkspaceCapabilities {
  return capabilities?.consultar_encontristas === true
    && typeof capabilities.consultar_contato === "boolean";
}

function buildCandidatesPath({
  encontroId,
  page,
  search,
  status,
  origin,
}: {
  encontroId: string;
  page: number;
  search: string;
  status: EncounterWorkspaceCandidateStatus | "";
  origin: EncounterWorkspaceCandidateOrigin | "";
}): string {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set("search", search);
  if (status) params.set("situacao", status);
  if (origin) params.set("origem", origin);
  return `/encontros/${encontroId}/workspace/encontristas/?${params.toString()}`;
}

export function EncounterCandidatesPanel({
  encontroId,
  capabilities,
  resumo,
}: EncounterCandidatesPanelProps) {
  const allowed = hasValidAccess(capabilities);
  const canViewContact = allowed && capabilities.consultar_contato;
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<EncounterWorkspaceCandidateStatus | "">("");
  const [origin, setOrigin] = useState<EncounterWorkspaceCandidateOrigin | "">("");
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [loadResult, setLoadResult] = useState<CandidateLoadResult | null>(null);
  const requestId = useRef(0);

  const requestKey = useMemo(() => JSON.stringify({
    encontroId,
    canViewContact,
    page,
    search,
    status,
    origin,
    retry,
  }), [canViewContact, encontroId, origin, page, retry, search, status]);

  useEffect(() => {
    requestId.current += 1;
    const currentRequestId = requestId.current;

    if (!allowed) {
      return;
    }

    const controller = new AbortController();

    async function load() {
      try {
        const response = await siaFetch(buildCandidatesPath({
          encontroId,
          page,
          search,
          status,
          origin,
        }), { signal: controller.signal });
        if (!response.ok) {
          throw new Error(await readApiError(
            response,
            "Não foi possível carregar os Encontristas.",
          ));
        }
        const body: unknown = await response.json();
        const parsed = canViewContact
          ? parseEncounterCandidatePage(body, parseEncounterCandidateFull)
          : parseEncounterCandidatePage(body, parseEncounterCandidateSummary);
        if (!controller.signal.aborted && requestId.current === currentRequestId) {
          setLoadResult({ requestKey, data: parsed, error: null });
        }
      } catch (caught: unknown) {
        if (!controller.signal.aborted && requestId.current === currentRequestId) {
          setLoadResult({
            requestKey,
            data: null,
            error: errorMessage(caught, "Não foi possível carregar os Encontristas."),
          });
        }
      }
    }

    void load();
    return () => controller.abort();
  }, [allowed, canViewContact, encontroId, origin, page, requestKey, search, status]);

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  if (!allowed) {
    return (
      <section className="rounded-sia-card border border-sia-linha bg-sia-branco p-6" aria-label="Encontristas">
        <h2 className="text-xl font-bold text-sia-tinta">Encontristas</h2>
        <p className="mt-2 text-sm text-sia-texto-sec">
          A consulta de Encontristas não está disponível neste contexto.
        </p>
      </section>
    );
  }

  const currentResult = loadResult?.requestKey === requestKey ? loadResult : null;
  const currentData = currentResult?.data ?? null;
  const loadError = currentResult?.error ?? null;
  const isLoading = currentResult === null;
  const items = currentData?.results ?? [];

  return (
    <section className="space-y-4" aria-label="Encontristas">
      {resumo ? <EncounterCandidatesFunnel resumo={resumo} capabilities={capabilities} /> : null}
      <header className="flex flex-wrap items-baseline gap-3 pt-2">
        <h2 className="text-2xl font-bold text-sia-tinta">Encontristas</h2>
        {currentData ? <p className="text-sm text-sia-texto-sec">{currentData.count} na lista</p> : null}
      </header>

      <Card className="grid min-w-0 gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_13rem]">
        <form onSubmit={submitSearch} className="flex min-w-0 gap-2 sm:col-span-2" aria-label="Busca de Encontristas">
          <label className="min-w-0 flex-1 text-sm font-semibold text-sia-tinta">
            {canViewContact ? "Buscar por nome ou telefone" : "Buscar por nome"}
            <input
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              className="mt-1 min-h-11 w-full rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 font-normal"
            />
          </label>
          <button
            type="submit"
            className="min-h-11 self-end rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco hover:bg-sia-acao-forte"
          >
            Buscar
          </button>
        </form>

        <div role="group" aria-label="Situação" className="flex min-w-0 flex-wrap gap-1 rounded-sia-card border border-sia-linha p-1">
          {[{ value: "" as const, label: "Todos" }, ...STATUS_OPTIONS].map((option) => <button type="button" key={option.value} aria-pressed={status === option.value} onClick={() => { setPage(1); setStatus(option.value); }} className={`min-h-11 max-w-full rounded-full px-4 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao ${status === option.value ? "bg-sia-tinta text-sia-branco" : "text-sia-tinta"}`}>
            {option.label}{resumo ? ` ${option.value ? resumo.encontristas.por_situacao[option.value] : resumo.encontristas.total_funil}` : null}
          </button>)}
        </div>
        <label className="text-sm font-semibold text-sia-tinta">
          Origem
          <select
            value={origin}
            onChange={(event) => {
              setPage(1);
              setOrigin(event.target.value as EncounterWorkspaceCandidateOrigin | "");
            }}
            className="mt-1 min-h-11 w-full rounded-lg border border-sia-linha bg-sia-branco px-3 py-2 font-normal"
          >
            <option value="">Todas</option>
            {ORIGIN_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
        </label>
      </Card>

      {loadError ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-sia-card border border-sia-linha bg-sia-recusado-fundo p-4 text-sm text-sia-vermelho-texto" role="alert">
          <span>{loadError}</span>
          <button type="button" onClick={() => setRetry((value) => value + 1)} className="min-h-11 font-semibold underline">
            Tentar novamente
          </button>
        </div>
      ) : null}

      <Card className="min-w-0">
        {isLoading ? (
          <p className="p-6 text-sm text-sia-texto-sec" role="status">Carregando Encontristas...</p>
        ) : !loadError && items.length === 0 ? (
          <p className="p-6 text-center text-sm text-sia-texto-sec">Nenhum Encontrista encontrado.</p>
        ) : !loadError ? (
          <table role="table" className="block w-full text-left text-sm lg:table lg:table-fixed">
            <thead className="sr-only border-b border-sia-linha bg-sia-nevoa text-xs uppercase tracking-wide text-sia-texto-sec lg:not-sr-only lg:table-header-group">
              <tr role="row">
                <th role="columnheader" className="px-4 py-3">Nome</th>
                <th role="columnheader" className="px-4 py-3">Situação</th>
                <th role="columnheader" className="px-4 py-3">Origem</th>
                <th role="columnheader" className="px-4 py-3">Pré-Encontro</th>
                <th role="columnheader" className="px-4 py-3">Aptidão</th>
                {canViewContact ? <th role="columnheader" className="px-4 py-3">Telefone</th> : null}
              </tr>
            </thead>
            <tbody className="block break-words p-3 lg:table-row-group lg:divide-y lg:divide-sia-linha lg:p-0">
              {items.map((candidate) => (
                <tr role="row" className="mb-3 block rounded-sia-card border border-sia-linha p-3 last:mb-0 lg:table-row lg:border-0 lg:p-0" key={`${candidate.ref.origem_tipo}:${candidate.ref.origem_id}`}>
                  <td role="cell" className="flex items-center gap-3 py-2 font-semibold text-sia-tinta lg:table-cell lg:px-4 lg:py-3"><span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sia-suave text-sia-acao-forte">{candidate.nome.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span> {candidate.nome}</td>
                  <td role="cell" className="flex items-center justify-between gap-2 py-2 lg:table-cell lg:px-4 lg:py-3"><span aria-hidden="true" className="text-sia-texto-sec lg:hidden">Situação</span><StatusChip status={STATUS_STYLE[candidate.situacao.codigo]}>{candidate.situacao.label}</StatusChip></td>
                  <td role="cell" className="flex justify-between gap-2 py-2 text-sia-tinta lg:table-cell lg:px-4 lg:py-3"><span aria-hidden="true" className="text-sia-texto-sec lg:hidden">Origem</span>{candidate.origem.label}</td>
                  <td role="cell" className="flex justify-between gap-2 py-2 text-sia-tinta lg:table-cell lg:px-4 lg:py-3"><span aria-hidden="true" className="text-sia-texto-sec lg:hidden">Pré-Encontro</span>{candidate.presenca_pre ? "Presente" : "Não registrado"}</td>
                  <td role="cell" className="flex items-center justify-between gap-2 py-2 text-sia-tinta lg:table-cell lg:px-4 lg:py-3">
                    <span aria-hidden="true" className="text-sia-texto-sec lg:hidden">Aptidão</span><StatusChip status={candidate.aptidao === "apto" ? "confirmado" : candidate.aptidao === "nao_apto" ? "recusado" : candidate.aptidao ? "pendente" : "neutro"}>{candidate.aptidao ? APTITUDE_LABELS[candidate.aptidao] : "Não avaliada"}</StatusChip>
                  </td>
                  {canViewContact ? (
                    <td role="cell" className="flex justify-between gap-2 py-2 text-sia-tinta lg:table-cell lg:px-4 lg:py-3"><span aria-hidden="true" className="text-sia-texto-sec lg:hidden">Telefone</span>
                      {"telefone" in candidate ? candidate.telefone || "Não informado" : "Não informado"}
                    </td>
                  ) : null}
                </tr>
              ))}
            </tbody>
          </table>
        ) : null}
      </Card>

      {!isLoading && !loadError && currentData ? (
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            disabled={!currentData.previous}
            className="min-h-11 rounded-lg border border-sia-linha px-3 py-2 text-sm font-semibold text-sia-tinta disabled:text-sia-desativado"
          >
            Página anterior
          </button>
          <span className="text-sm text-sia-texto-sec">Página {page}</span>
          <button
            type="button"
            onClick={() => setPage((value) => value + 1)}
            disabled={!currentData.next}
            className="min-h-11 rounded-lg border border-sia-linha px-3 py-2 text-sm font-semibold text-sia-tinta disabled:text-sia-desativado"
          >
            Próxima página
          </button>
        </div>
      ) : null}
    </section>
  );
}
