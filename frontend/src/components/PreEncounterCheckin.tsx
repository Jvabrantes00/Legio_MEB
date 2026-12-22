"use client";

import {
  ArrowLeft, Camera, ChevronLeft, ChevronRight, CircleAlert, Download, Search,
  UserPlus, X,
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";
import { errorMessage, readApiError } from "../lib/form-api-error";
import {
  type PaginatedPreEncounterPersonLookup,
  type PaginatedPreEncounterRegistrationLookup,
  type PreEncounterCare,
  type PreEncounterCareConference,
  type PreEncounterContextCapabilities,
  type PreEncounterDetail,
  type PreEncounterOperationalItem,
  type PreEncounterPaymentStatus,
  type PreEncounterPhotoCapabilities,
  type PreEncounterPhotoItem,
  parsePreEncounterCare,
  parsePreEncounterCareConference,
  parsePreEncounterContextCapabilities,
  parsePreEncounterDetail,
  parsePreEncounterItems,
  parsePreEncounterPhotoItems,
  parsePreEncounterPersonLookup,
  parsePreEncounterRegistrationLookup,
} from "../lib/pre-encounter-contract";
import { siaFetch } from "../lib/sia-api";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";

type Props = {
  encontroId: string;
  initialCapabilities?: PreEncounterContextCapabilities | null;
  capabilitiesError?: string | null;
  onReloadCapabilities?: () => Promise<void>;
};

type Filters = {
  presente: string;
  pagamento: string;
  aptidao: string;
  situacao_vaga: string;
};

const EMPTY_FILTERS: Filters = {
  presente: "",
  pagamento: "",
  aptidao: "",
  situacao_vaga: "",
};

const LABELS = {
  inscricao: "Com inscrição",
  pessoa: "Pessoa cadastrada",
  avulso: "Atendimento avulso",
  pendente: "Pendente",
  pago: "Pago",
  isento: "Isento",
  apto: "Apto",
  nao_apto: "Não apto",
  aguardando_decisao_diretoria: "Aguardando decisão da Diretoria",
  aprovado: "Aprovado",
  nao_aprovado: "Não aprovado",
} as const;

function label(value: string | null): string {
  if (!value) return "Sem decisão";
  return LABELS[value as keyof typeof LABELS] ?? value;
}

function apiErrorFallback(status: number, fallback: string): string {
  if (status === 400) return "Revise os dados informados.";
  if (status === 403) return "Esta operação não está disponível para você.";
  if (status === 404) return "Recurso não encontrado no Encontro atual.";
  if (status === 409) return "O estado mudou durante a operação. Os dados serão atualizados.";
  if (status >= 500) return "Falha no serviço. Tente novamente.";
  return fallback;
}

async function responseError(response: Response, fallback: string) {
  return readApiError(response, apiErrorFallback(response.status, fallback));
}

function buildListPath(
  encontroId: string,
  page: number,
  query: string,
  filters: Filters,
) {
  const base = `/encontros/${encontroId}/pre-encontro/atendimentos`;
  const params = new URLSearchParams({ page: String(page) });
  if (query) {
    params.set("q", query);
    return `${base}/busca/?${params}`;
  }
  Object.entries(filters).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return `${base}/?${params}`;
}

function buildPhotoListPath(encontroId: string, page: number, query: string) {
  const params = new URLSearchParams({ page: String(page) });
  if (query) params.set("q", query);
  return `/encontros/${encontroId}/pre-encontro/fotos/atendimentos/?${params}`;
}

export function PreEncounterCheckin({
  encontroId,
  initialCapabilities,
  capabilitiesError = null,
  onReloadCapabilities,
}: Props) {
  const [capabilities, setCapabilities] = useState(initialCapabilities);
  const [capabilitiesLoading, setCapabilitiesLoading] = useState(initialCapabilities === undefined);
  const [items, setItems] = useState<PreEncounterOperationalItem[]>([]);
  const [count, setCount] = useState(0);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [page, setPage] = useState(1);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [detail, setDetail] = useState<PreEncounterDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [checkinOpen, setCheckinOpen] = useState(false);
  const [downloadBusy, setDownloadBusy] = useState<"operacional" | "cuidados" | null>(null);
  const preEncounterConfigured = capabilities?.pre_encontro_configurado ?? false;
  const canConsultOperation = capabilities?.consultar_operacao ?? false;
  const canLocatePhoto = capabilities?.localizar_atendimento_foto ?? false;

  const loadCapabilities = useCallback(async () => {
    setCapabilitiesLoading(true);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/pre-encontro/capabilities/`);
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível consultar as ações disponíveis."));
      setCapabilities(parsePreEncounterContextCapabilities(await response.json()));
    } catch (error: unknown) {
      setCapabilities(null);
      setListError(errorMessage(error, "Não foi possível consultar as ações disponíveis."));
    } finally {
      setCapabilitiesLoading(false);
    }
  }, [encontroId]);

  useEffect(() => {
    if (initialCapabilities !== undefined) return;
    const timer = window.setTimeout(() => void loadCapabilities(), 0);
    return () => window.clearTimeout(timer);
  }, [initialCapabilities, loadCapabilities]);

  useEffect(() => {
    if (initialCapabilities === undefined) return;
    const timer = window.setTimeout(() => setCapabilities(initialCapabilities), 0);
    return () => window.clearTimeout(timer);
  }, [initialCapabilities]);

  const loadList = useCallback(async () => {
    if (!preEncounterConfigured || !canConsultOperation) return;
    setListLoading(true);
    setListError(null);
    try {
      const response = await siaFetch(buildListPath(encontroId, page, query, filters));
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível carregar os atendimentos."));
      const body = parsePreEncounterItems(await response.json());
      setItems(body.results);
      setCount(body.count);
      setHasNext(Boolean(body.next));
      setHasPrevious(Boolean(body.previous));
    } catch (error: unknown) {
      setListError(errorMessage(error, "Não foi possível carregar os atendimentos."));
    } finally {
      setListLoading(false);
    }
  }, [
    canConsultOperation,
    preEncounterConfigured,
    encontroId,
    filters,
    page,
    query,
  ]);

  const loadDetail = useCallback(async (id: number) => {
    setDetailLoading(true);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/pre-encontro/atendimentos/${id}/`);
      if (!response.ok) throw new Error(await responseError(response, "Não foi possível carregar o atendimento."));
      setDetail(parsePreEncounterDetail(await response.json()));
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível carregar o atendimento."));
      setDetail(null);
    } finally {
      setDetailLoading(false);
    }
  }, [encontroId]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadList(), 0);
    return () => window.clearTimeout(timer);
  }, [loadList]);
  useEffect(() => {
    if (selectedId === null) return;
    const timer = window.setTimeout(() => void loadDetail(selectedId), 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail, selectedId]);

  const refresh = useCallback(async () => {
    await Promise.all([
      loadList(),
      selectedId === null ? Promise.resolve() : loadDetail(selectedId),
    ]);
  }, [loadDetail, loadList, selectedId]);

  const handleActionError = useCallback(async (response: Response, fallback: string) => {
    const message = await responseError(response, fallback);
    toast.error(message);
    if ([403, 409].includes(response.status)) {
      await loadCapabilities();
      await refresh();
    }
  }, [loadCapabilities, refresh]);

  async function downloadPdf(kind: "operacional" | "cuidados") {
    setDownloadBusy(kind);
    try {
      const response = await siaFetch(
        `/encontros/${encontroId}/pre-encontro/pdf/${kind}/`,
      );
      if (!response.ok) {
        toast.error(await responseError(response, "Não foi possível baixar o PDF."));
        return;
      }
      const disposition = response.headers.get("content-disposition") ?? "";
      const filename = disposition.match(/filename="?([^";]+)"?/i)?.[1]
        ?? `pre-encontro-${kind}.pdf`;
      const url = URL.createObjectURL(await response.blob());
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = filename;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Falha ao baixar o PDF."));
    } finally {
      setDownloadBusy(null);
    }
  }

  if (capabilitiesLoading) return <p className="p-6 text-sm text-sia-texto-sec">Carregando Pré-Encontro...</p>;
  if (capabilitiesError) {
    return (
      <section className="rounded-2xl border border-sia-vermelho-texto bg-sia-branco p-6" aria-label="Pré-Encontro">
        <h2 className="text-xl font-bold text-sia-tinta">Pré-Encontro</h2>
        <p className="mt-2 text-sm text-sia-vermelho-texto">{capabilitiesError}</p>
        {onReloadCapabilities && <button type="button" onClick={() => void onReloadCapabilities()} className="min-h-11 min-w-11 mt-3 rounded-lg border border-sia-vermelho-texto px-3 py-2 text-sm font-semibold text-sia-vermelho-texto">Tentar novamente</button>}
      </section>
    );
  }
  if (capabilities && !capabilities.pre_encontro_configurado) {
    return (
      <PreEncounterEmptyState
        encontroId={encontroId}
        canConfigure={capabilities.configurar_pre_encontro}
        onConfigured={async () => {
          if (onReloadCapabilities) await onReloadCapabilities();
          else await loadCapabilities();
        }}
      />
    );
  }
  if (!canConsultOperation && canLocatePhoto) {
    return (
      <PreEncounterPhotoLookup
        encontroId={encontroId}
        onReloadCapabilities={onReloadCapabilities ?? loadCapabilities}
      />
    );
  }
  if (!canConsultOperation) {
    return (
      <section className="rounded-2xl border border-sia-linha bg-sia-branco p-6" aria-label="Pré-Encontro">
        <h2 className="text-xl font-bold text-sia-tinta">Pré-Encontro</h2>
        <p className="mt-2 text-sm text-sia-texto-sec">A operação não está disponível neste contexto.</p>
        {listError && <p className="mt-2 text-sm text-sia-vermelho-texto">{listError}</p>}
      </section>
    );
  }

  return (
    <section className="space-y-4" aria-label="Pré-Encontro">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-sia-tinta">Pré-Encontro</h2>
          <p className="text-sm text-sia-texto-sec">Credenciamento do Encontro atual · {count} atendimento(s)</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {capabilities.baixar_pdf_operacional && <button type="button" disabled={downloadBusy !== null} onClick={() => void downloadPdf("operacional")} className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec"><Download size={16} /> Baixar lista operacional</button>}
          {capabilities.consultar_cuidados && <button type="button" disabled={downloadBusy !== null} onClick={() => void downloadPdf("cuidados")} className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-lg border border-sia-vermelho-texto px-3 py-2 text-sm font-semibold text-sia-vermelho-texto disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec"><Download size={16} /> Baixar dados de cuidado</button>}
          {capabilities.registrar_checkin && (
            <button
              type="button"
              onClick={() => setCheckinOpen(true)}
              className="min-h-11 min-w-11 inline-flex items-center justify-center gap-2 rounded-lg bg-sia-acao px-4 py-2.5 font-semibold text-sia-branco hover:bg-sia-acao-forte"
            >
              <UserPlus size={18} /> Novo atendimento
            </button>
          )}
        </div>
      </header>

      <ListControls
        queryInput={queryInput}
        setQueryInput={setQueryInput}
        onSearch={() => { setPage(1); setQuery(queryInput.trim()); }}
        queryActive={Boolean(query)}
        filters={filters}
        setFilters={(next) => { setPage(1); setQuery(""); setFilters(next); }}
      />

      {query && (
        <p className="text-xs text-sia-texto-sec">
          Busca ativa por “{query}”. Limpe a busca para aplicar filtros operacionais.
        </p>
      )}
      {listError && (
        <div className="flex items-center justify-between rounded-lg border border-sia-vermelho-texto bg-sia-recusado-fundo p-3 text-sm text-sia-vermelho-texto">
          <span>{listError}</span>
          <button type="button" onClick={() => void loadList()} className="min-h-11 min-w-11 font-semibold underline">Tentar novamente</button>
        </div>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="min-w-0 overflow-hidden">
          <PreEncounterList
            items={items}
            loading={listLoading}
            selectedId={selectedId}
            onSelect={setSelectedId}
          />
          <Pagination
            page={page}
            hasNext={hasNext}
            hasPrevious={hasPrevious}
            loading={listLoading}
            onChange={setPage}
          />
        </Card>

        {selectedId !== null && (
          <PreEncounterDetailPanel
            encontroId={encontroId}
            detail={detail}
            loading={detailLoading}
            onClose={() => { setSelectedId(null); setDetail(null); }}
            onRefresh={refresh}
            onActionError={handleActionError}
          />
        )}
      </div>

      {checkinOpen && (
        <CheckinFlow
          encontroId={encontroId}
          onClose={() => setCheckinOpen(false)}
          onCreated={async (created) => {
            setCheckinOpen(false);
            setSelectedId(created.id);
            setPage(1);
            toast.success("Presença registrada");
            await loadList();
          }}
          onActionError={handleActionError}
        />
      )}
    </section>
  );
}

function PreEncounterPhotoLookup({ encontroId, onReloadCapabilities }: {
  encontroId: string;
  onReloadCapabilities: () => Promise<void>;
}) {
  const [items, setItems] = useState<PreEncounterPhotoItem[]>([]);
  const [count, setCount] = useState(0);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(false);
  const [hasPrevious, setHasPrevious] = useState(false);
  const [queryInput, setQueryInput] = useState("");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultsEncontroId, setResultsEncontroId] = useState(encontroId);
  const requestId = useRef(0);

  const invalidateResults = useCallback(() => {
    requestId.current += 1;
    setItems([]);
    setCount(0);
    setHasNext(false);
    setHasPrevious(false);
    setSelectedId(null);
    setError(null);
    setLoading(true);
  }, []);

  const loadItems = useCallback(async (preserveCurrent = false) => {
    const currentRequestId = requestId.current + 1;
    requestId.current = currentRequestId;
    setResultsEncontroId(encontroId);
    setLoading(true);
    setError(null);
    if (!preserveCurrent) {
      setItems([]);
      setCount(0);
      setHasNext(false);
      setHasPrevious(false);
      setSelectedId(null);
    }
    try {
      const response = await siaFetch(buildPhotoListPath(encontroId, page, query));
      if (!response.ok) {
        throw new Error(await responseError(
          response,
          "Não foi possível localizar os atendimentos para fotografia.",
        ));
      }
      const body = parsePreEncounterPhotoItems(await response.json());
      if (requestId.current !== currentRequestId) return;
      setItems(body.results);
      setCount(body.count);
      setHasNext(Boolean(body.next));
      setHasPrevious(Boolean(body.previous));
      setSelectedId((current) => (
        current !== null && body.results.some((item) => item.id === current)
          ? current
          : null
      ));
    } catch (caught: unknown) {
      if (requestId.current !== currentRequestId) return;
      setItems([]);
      setCount(0);
      setHasNext(false);
      setHasPrevious(false);
      setSelectedId(null);
      setError(errorMessage(
        caught,
        "Não foi possível localizar os atendimentos para fotografia.",
      ));
    } finally {
      if (requestId.current === currentRequestId) setLoading(false);
    }
  }, [encontroId, page, query]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadItems(), 0);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [loadItems]);

  const resultsAreCurrent = resultsEncontroId === encontroId;
  const currentItems = resultsAreCurrent ? items : [];
  const currentCount = resultsAreCurrent ? count : 0;
  const currentHasNext = resultsAreCurrent && hasNext;
  const currentHasPrevious = resultsAreCurrent && hasPrevious;
  const currentError = resultsAreCurrent ? error : null;
  const currentLoading = resultsAreCurrent ? loading : true;
  const selected = currentItems.find((item) => item.id === selectedId) ?? null;

  const handleActionError = useCallback(async (response: Response, fallback: string) => {
    invalidateResults();
    toast.error(await responseError(response, fallback));
    if ([403, 409].includes(response.status)) await onReloadCapabilities();
    await loadItems();
  }, [invalidateResults, loadItems, onReloadCapabilities]);

  return (
    <section className="space-y-4" aria-label="Pré-Encontro · Fotografias">
      <header>
        <h2 className="text-2xl font-bold text-sia-tinta">Fotografias do Pré-Encontro</h2>
        <p className="text-sm text-sia-texto-sec">
          Localize por nome e confirme presencialmente a identidade antes de fotografar.
        </p>
      </header>

      <form
        className="flex gap-2 rounded-xl border border-sia-linha bg-sia-branco p-4"
        onSubmit={(event) => {
          event.preventDefault();
          const nextQuery = queryInput.trim();
          invalidateResults();
          if (page === 1 && query === nextQuery) {
            void loadItems();
            return;
          }
          setPage(1);
          setQuery(nextQuery);
        }}
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Buscar atendimento para fotografia</span>
          <Search className="absolute left-3 top-3 text-sia-texto-sec" size={18} />
          <input
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Nome ou identificação"
            className="min-h-11 min-w-0 w-full rounded-lg border border-sia-linha py-2.5 pl-10 pr-3 focus:ring-2 focus:ring-sia-acao"
          />
        </label>
        <Button type="submit" variante="secundario">Buscar</Button>
      </form>

      {currentError && (
        <div className="flex items-center justify-between rounded-lg border border-sia-vermelho-texto bg-sia-recusado-fundo p-3 text-sm text-sia-vermelho-texto">
          <span>{currentError}</span>
          <button type="button" onClick={() => void loadItems()} className="min-h-11 min-w-11 font-semibold underline">Tentar novamente</button>
        </div>
      )}

      <div className="grid min-w-0 gap-4 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Card className="min-w-0 overflow-hidden">
          {currentLoading ? (
            <p className="p-8 text-center text-sm text-sia-texto-sec">Carregando atendimentos...</p>
          ) : currentItems.length ? (
            <ul className="divide-y">
              {currentItems.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`min-h-11 min-w-11 flex w-full items-center justify-between gap-3 p-4 text-left hover:bg-sia-suave ${selectedId === item.id ? "bg-sia-suave" : ""}`}
                  >
                    <span>
                      <strong className="block text-sia-tinta">{item.identificacao}</strong>
                      <span className="mt-1 block text-xs text-sia-texto-sec">{label(item.origem)}</span>
                    </span>
                    <span className="text-sm text-sia-texto-sec">{item.possui_foto ? "Com foto" : "Sem foto"}</span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-8 text-center text-sm text-sia-texto-sec">Nenhum atendimento encontrado.</p>
          )}
          <p className="border-t px-3 pt-3 text-xs text-sia-texto-sec">{currentCount} atendimento(s)</p>
          <Pagination
            page={page}
            hasNext={currentHasNext}
            hasPrevious={currentHasPrevious}
            loading={currentLoading}
            onChange={(nextPage) => {
              invalidateResults();
              setPage(nextPage);
            }}
          />
        </Card>

        {selected && (
          <aside className="rounded-xl border border-sia-linha bg-sia-branco p-5" aria-label="Fotografia do atendimento">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h3 className="text-xl font-bold text-sia-tinta">{selected.identificacao}</h3>
                <p className="text-sm text-sia-texto-sec">{label(selected.origem)}</p>
              </div>
              <button type="button" aria-label="Fechar fotografia" onClick={() => setSelectedId(null)} className="min-h-11 min-w-11 text-sia-texto-sec"><X size={18} /></button>
            </div>
            <PhotoSection
              encontroId={encontroId}
              detail={selected}
              onRefresh={() => loadItems(true)}
              onActionError={handleActionError}
            />
          </aside>
        )}
      </div>
    </section>
  );
}

function PreEncounterEmptyState({ encontroId, canConfigure, onConfigured }: {
  encontroId: string;
  canConfigure: boolean;
  onConfigured: () => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState({ horario: "", local: "", observacoes: "" });

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!values.horario || !values.local.trim()) {
      setError("Informe horário e local.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const response = await jsonCommand(
        `/encontros/${encontroId}/pre-encontro/configurar/`,
        "POST",
        { ...values, local: values.local.trim() },
      );
      if (!response.ok) {
        setError(await responseError(response, "Não foi possível configurar o Pré-Encontro."));
        return;
      }
      toast.success("Pré-Encontro configurado");
      await onConfigured();
    } catch (caught: unknown) {
      setError(errorMessage(caught, "Falha ao configurar o Pré-Encontro."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border border-sia-linha bg-sia-branco p-6" aria-label="Pré-Encontro">
      <h2 className="text-2xl font-bold text-sia-tinta">Pré-Encontro</h2>
      <p className="mt-3 text-sia-texto-sec">Nenhum Pré-Encontro configurado para este Encontro.</p>
      {canConfigure && !open && <button type="button" onClick={() => setOpen(true)} className="min-h-11 min-w-11 mt-4 rounded-lg bg-sia-acao px-4 py-2.5 font-semibold text-sia-branco">Configurar Pré-Encontro</button>}
      {canConfigure && open && <form onSubmit={submit} className="mt-5 grid max-w-xl gap-3 rounded-xl border bg-sia-nevoa p-4 sm:grid-cols-2">
        <label className="text-sm font-medium">Horário<input required type="time" value={values.horario} onChange={(event) => setValues({ ...values, horario: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
        <label className="text-sm font-medium sm:col-span-2">Local<input required value={values.local} onChange={(event) => setValues({ ...values, local: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded-lg border bg-sia-branco p-2" /></label>
        <label className="text-sm font-medium sm:col-span-2">Observações (opcional)<textarea value={values.observacoes} onChange={(event) => setValues({ ...values, observacoes: event.target.value })} className="min-h-11 min-w-0 mt-1 min-h-20 w-full rounded-lg border bg-sia-branco p-2" /></label>
        {error && <p role="alert" className="text-sm font-medium text-sia-vermelho-texto sm:col-span-2">{error}</p>}
        <div className="flex gap-2 sm:col-span-2"><button disabled={busy} className="min-h-11 min-w-11 rounded-lg bg-sia-acao px-4 py-2 font-semibold text-sia-branco disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">{busy ? "Configurando..." : "Confirmar configuração"}</button><button type="button" disabled={busy} onClick={() => setOpen(false)} className="min-h-11 min-w-11 rounded-lg border px-4 py-2 font-semibold">Cancelar</button></div>
      </form>}
    </section>
  );
}

function ListControls({
  queryInput, setQueryInput, onSearch, queryActive, filters, setFilters,
}: {
  queryInput: string;
  setQueryInput: (value: string) => void;
  onSearch: () => void;
  queryActive: boolean;
  filters: Filters;
  setFilters: (value: Filters) => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-sia-linha bg-sia-branco p-4">
      <form
        className="flex gap-2"
        onSubmit={(event) => { event.preventDefault(); onSearch(); }}
      >
        <label className="relative min-w-0 flex-1">
          <span className="sr-only">Buscar atendimento</span>
          <Search className="absolute left-3 top-3 text-sia-texto-sec" size={18} />
          <input
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
            placeholder="Nome, CPF, telefone ou inscrição"
            className="min-h-11 min-w-0 w-full rounded-lg border border-sia-linha py-2.5 pl-10 pr-3 focus:ring-2 focus:ring-sia-acao"
          />
        </label>
        <Button type="submit" variante="secundario">Buscar</Button>
      </form>
      <div className="grid grid-cols-1 gap-2 min-[400px]:grid-cols-2 md:grid-cols-4">
        <Filter label="Presença" value={filters.presente} disabled={queryActive} options={[["true", "Presente"], ["false", "Ausente"]]} onChange={(value) => setFilters({ ...filters, presente: value })} />
        <Filter label="Pagamento" value={filters.pagamento} disabled={queryActive} options={[["pendente", "Pendente"], ["pago", "Pago"], ["isento", "Isento"]]} onChange={(value) => setFilters({ ...filters, pagamento: value })} />
        <Filter label="Aptidão" value={filters.aptidao} disabled={queryActive} options={[["apto", "Apto"], ["nao_apto", "Não apto"], ["aguardando_decisao_diretoria", "Aguardando Diretoria"]]} onChange={(value) => setFilters({ ...filters, aptidao: value })} />
        <Filter label="Vaga" value={filters.situacao_vaga} disabled={queryActive} options={[["aguardando_decisao_diretoria", "Aguardando Diretoria"], ["aprovado", "Aprovado"], ["nao_aprovado", "Não aprovado"]]} onChange={(value) => setFilters({ ...filters, situacao_vaga: value })} />
      </div>
    </div>
  );
}

function Filter({ label: title, value, disabled, options, onChange }: {
  label: string;
  value: string;
  disabled: boolean;
  options: [string, string][];
  onChange: (value: string) => void;
}) {
  return (
    <label className="text-xs font-medium text-sia-texto-sec">
      {title}
      <select value={value} disabled={disabled} onChange={(event) => onChange(event.target.value)} className="min-h-11 min-w-0 mt-1 w-full rounded-lg border border-sia-linha bg-sia-branco px-2 py-2 text-sm disabled:bg-sia-neutro-fundo">
        <option value="">Todos</option>
        {options.map(([option, text]) => <option key={option} value={option}>{text}</option>)}
      </select>
    </label>
  );
}

function PreEncounterList({ items, loading, selectedId, onSelect }: {
  items: PreEncounterOperationalItem[];
  loading: boolean;
  selectedId: number | null;
  onSelect: (id: number) => void;
}) {
  if (loading) return <p className="p-8 text-center text-sm text-sia-texto-sec">Carregando atendimentos...</p>;
  if (!items.length) return <p className="p-8 text-center text-sm text-sia-texto-sec">Nenhum atendimento encontrado.</p>;
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b bg-sia-nevoa text-xs uppercase text-sia-texto-sec"><tr>
            <th className="px-3 py-3">Pessoa</th><th className="px-3 py-3">Origem</th>
            <th className="px-3 py-3">Pagamento</th><th className="px-3 py-3">Vaga / aptidão</th>
            <th className="px-3 py-3">Foto</th><th className="px-3 py-3">Cuidados</th>
          </tr></thead>
          <tbody className="divide-y">
            {items.map((item) => (
              <tr key={item.id} onClick={() => onSelect(item.id)} className={`cursor-pointer hover:bg-sia-suave ${selectedId === item.id ? "bg-sia-suave" : ""}`}>
                <td className="px-3 py-3 font-semibold text-sia-tinta">{item.identificacao}<span className="block text-xs font-normal text-sia-texto-sec">Presente</span></td>
                <td className="px-3 py-3">{label(item.origem)}</td>
                <td className="px-3 py-3">{label(item.pagamento)}</td>
                <td className={`px-3 py-3 ${item.aptidao.situacao === "aguardando_decisao_diretoria" ? "font-bold text-sia-vermelho-texto" : ""}`}>
                  {label(item.situacao_vaga ?? item.aptidao.situacao)}
                </td>
                <td className="px-3 py-3">{item.possui_foto ? "Disponível" : "Pendente"}</td>
                <td className="px-3 py-3">{item.possui_dados_cuidado ? (item.cuidado_conferido ? "Conferidos" : "A conferir") : "Sem dados"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="divide-y md:hidden">
        {items.map((item) => (
          <li key={item.id}>
            <button type="button" onClick={() => onSelect(item.id)} className="min-h-11 min-w-11 w-full p-4 text-left hover:bg-sia-suave">
              <span className="font-semibold text-sia-tinta">{item.identificacao}</span>
              <span className="mt-1 block text-xs text-sia-texto-sec">{label(item.origem)} · {label(item.pagamento)} · {item.possui_foto ? "Com foto" : "Sem foto"}</span>
              <span className={`mt-2 block text-sm ${item.aptidao.situacao === "aguardando_decisao_diretoria" ? "font-bold text-sia-vermelho-texto" : "text-sia-texto-sec"}`}>{label(item.aptidao.situacao)}</span>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

function Pagination({ page, hasNext, hasPrevious, loading, onChange }: {
  page: number; hasNext: boolean; hasPrevious: boolean; loading: boolean; onChange: (page: number) => void;
}) {
  return (
    <div className="flex items-center justify-between border-t p-3 text-sm">
      <button type="button" aria-label="Página anterior" disabled={!hasPrevious || loading} onClick={() => onChange(page - 1)} className="min-h-11 min-w-11 inline-flex items-center gap-1 rounded border px-3 py-2 disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec"><ChevronLeft size={16} /> Anterior</button>
      <span>Página {page}</span>
      <button type="button" aria-label="Próxima página" disabled={!hasNext || loading} onClick={() => onChange(page + 1)} className="min-h-11 min-w-11 inline-flex items-center gap-1 rounded border px-3 py-2 disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">Próxima <ChevronRight size={16} /></button>
    </div>
  );
}

function PreEncounterDetailPanel({ encontroId, detail, loading, onClose, onRefresh, onActionError }: {
  encontroId: string;
  detail: PreEncounterDetail | null;
  loading: boolean;
  onClose: () => void;
  onRefresh: () => Promise<void>;
  onActionError: (response: Response, fallback: string) => Promise<void>;
}) {
  return (
    <aside className="fixed inset-0 z-40 overflow-y-auto bg-sia-branco p-4 lg:static lg:z-auto lg:max-h-[75vh] lg:rounded-xl lg:border lg:border-sia-linha lg:p-5" aria-label="Painel do atendimento">
      <button type="button" onClick={onClose} className="min-h-11 min-w-11 mb-4 inline-flex items-center gap-2 text-sm font-semibold text-sia-acao lg:float-right lg:text-sia-texto-sec"><ArrowLeft size={18} /><span className="lg:hidden">Voltar à lista</span><X className="hidden lg:block" size={18} /></button>
      {loading || !detail ? <p className="clear-both py-8 text-center text-sm text-sia-texto-sec">Carregando atendimento...</p> : (
        <div className="clear-both space-y-5">
          <div>
            <h3 className="text-xl font-bold text-sia-tinta">{detail.identificacao}</h3>
            <p className="text-sm text-sia-texto-sec">{label(detail.origem)} · presença registrada</p>
            {!detail.inscricao_id && <p className="mt-2 rounded-lg bg-sia-atencao-fundo p-2 text-sm font-medium text-sia-atencao-texto">Sem inscrição vinculada</p>}
          </div>
          <section className="rounded-lg border p-3">
            <h4 className="font-semibold">Aptidão e vaga</h4>
            <p className={`mt-1 text-sm ${detail.aptidao.situacao === "aguardando_decisao_diretoria" ? "font-bold text-sia-vermelho-texto" : ""}`}>{label(detail.aptidao.situacao)}</p>
            <p className="mt-1 text-xs text-sia-texto-sec">{detail.aptidao.motivo}</p>
            <p className="mt-2 text-xs text-sia-texto-sec">Pagamento, foto e conferência de cuidados não são impeditivos de aptidão.</p>
          </section>
          <VacancyDecisionSection encontroId={encontroId} detail={detail} onRefresh={onRefresh} onActionError={onActionError} />
          {detail.capabilities.registrar_pagamento && <PaymentSection encontroId={encontroId} detail={detail} onRefresh={onRefresh} onActionError={onActionError} />}
          {(detail.capabilities.visualizar_foto || detail.capabilities.alterar_foto || detail.capabilities.associar_foto_pessoa) && <PhotoSection encontroId={encontroId} detail={detail} onRefresh={onRefresh} onActionError={onActionError} />}
          {detail.capabilities.consultar_cuidados && detail.possui_dados_cuidado && <CareSection encontroId={encontroId} detail={detail} onRefresh={onRefresh} onActionError={onActionError} />}
          {detail.capabilities.regularizar && <RegularizationSection encontroId={encontroId} detail={detail} onRefresh={onRefresh} onActionError={onActionError} />}
        </div>
      )}
    </aside>
  );
}

function VacancyDecisionSection({ encontroId, detail, onRefresh, onActionError }: ActionSectionProps) {
  const [busy, setBusy] = useState(false);
  if (detail.situacao_vaga !== "aguardando_decisao_diretoria") return null;
  async function decide(status: "aprovado" | "nao_aprovado") {
    if (status === "nao_aprovado" && !window.confirm("Confirmar que esta vaga não será aprovada?")) return;
    setBusy(true);
    try {
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/decisao-vaga/`, "POST", { status });
      if (!response.ok) return await onActionError(response, "Não foi possível registrar a decisão.");
      toast.success("Decisão registrada");
      await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  return (
    <section className="rounded-lg border-2 border-sia-vermelho-texto bg-sia-recusado-fundo p-3">
      <h4 className="flex items-center gap-2 font-bold text-sia-vermelho-texto"><CircleAlert size={18} /> Aguardando decisão da Diretoria</h4>
      {detail.capabilities.decidir_vaga && <div className="mt-3 flex gap-2"><button disabled={busy} onClick={() => void decide("aprovado")} className="min-h-11 min-w-11 rounded bg-sia-acao px-3 py-2 text-sm font-semibold text-sia-branco disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">Aprovar</button><button disabled={busy} onClick={() => void decide("nao_aprovado")} className="min-h-11 min-w-11 rounded border border-sia-vermelho-texto px-3 py-2 text-sm font-semibold text-sia-vermelho-texto disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">Não aprovar</button></div>}
    </section>
  );
}

type ActionSectionProps = {
  encontroId: string;
  detail: PreEncounterDetail;
  onRefresh: () => Promise<void>;
  onActionError: (response: Response, fallback: string) => Promise<void>;
};

async function jsonCommand(path: string, method: "POST" | "PUT", body: object) {
  return siaFetch(path, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
}

function PaymentSection({ encontroId, detail, onRefresh, onActionError }: ActionSectionProps) {
  const [paidOpen, setPaidOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [forma, setForma] = useState("pix");
  const [valor, setValor] = useState("");
  async function update(status: PreEncounterPaymentStatus) {
    setBusy(true);
    try {
      const payload = status === "pago" ? { status, forma, valor: valor || null } : { status };
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/pagamento/`, "PUT", payload);
      if (!response.ok) return await onActionError(response, "Não foi possível atualizar o pagamento.");
      toast.success("Pagamento atualizado"); setPaidOpen(false); await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  return (
    <section className="rounded-lg border p-3">
      <h4 className="font-semibold">Pagamento</h4><p className="text-sm text-sia-texto-sec">Status atual: {label(detail.pagamento)}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => void update("pendente")} className="min-h-11 min-w-11 rounded border px-2 py-1 text-xs">Pendente</button>
        <button disabled={busy} onClick={() => setPaidOpen(true)} className="min-h-11 min-w-11 rounded border px-2 py-1 text-xs">Registrar pago</button>
        <button disabled={busy} onClick={() => void update("isento")} className="min-h-11 min-w-11 rounded border px-2 py-1 text-xs">Isento</button>
      </div>
      {paidOpen && <div className="mt-3 grid gap-2 rounded bg-sia-nevoa p-3"><label className="text-xs">Forma<select aria-label="Forma de pagamento" value={forma} onChange={(event) => setForma(event.target.value)} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2"><option value="pix">PIX</option><option value="dinheiro">Dinheiro</option><option value="cartao">Cartão</option><option value="outro">Outro</option></select></label><label className="text-xs">Valor<input aria-label="Valor pago" inputMode="decimal" value={valor} onChange={(event) => setValor(event.target.value)} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2" /></label><button disabled={busy} onClick={() => void update("pago")} className="min-h-11 min-w-11 rounded bg-sia-acao p-2 text-sm font-semibold text-sia-branco disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">{busy ? "Salvando..." : "Confirmar pagamento"}</button></div>}
    </section>
  );
}

function CareSection({ encontroId, detail, onRefresh, onActionError }: ActionSectionProps) {
  const [care, setCare] = useState<PreEncounterCare | null>(null);
  const [conference, setConference] = useState<PreEncounterCareConference | null>(null);
  const [loading, setLoading] = useState(false);
  async function loadCare() {
    setLoading(true);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/cuidados/`);
      if (!response.ok) return await onActionError(response, "Não foi possível consultar os cuidados.");
      setCare(parsePreEncounterCare(await response.json()));
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setLoading(false); }
  }
  async function check() {
    setLoading(true);
    try {
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/cuidados/conferir/`, "POST", {});
      if (!response.ok) return await onActionError(response, "Não foi possível conferir os cuidados.");
      setConference(parsePreEncounterCareConference(await response.json()));
      toast.success("Cuidados conferidos"); await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setLoading(false); }
  }
  return (
    <section className="rounded-lg border p-3">
      <h4 className="font-semibold">Cuidados</h4>
      {!care ? <button disabled={loading} onClick={() => void loadCare()} className="min-h-11 min-w-11 mt-2 rounded border px-3 py-2 text-sm font-semibold">{loading ? "Carregando..." : "Ver cuidados"}</button> : <div className="mt-3 space-y-2 text-sm"><p className="rounded bg-sia-suave p-2 text-sia-acao-forte">Informações declaradas; esta conferência não representa aprovação médica.</p>{Object.entries(care).map(([key, value]) => value ? <p key={key}><strong>{key.replaceAll("_", " ")}:</strong> {value}</p> : null)}{detail.capabilities.conferir_cuidados && <button disabled={loading} onClick={() => void check()} className="min-h-11 min-w-11 rounded bg-sia-acao px-3 py-2 font-semibold text-sia-branco">Marcar como conferido</button>}</div>}
      {conference?.dados_alterados_apos_conferencia && <p className="mt-2 font-semibold text-sia-vermelho-texto">Dados alterados após a última conferência</p>}
      {conference?.conferido && <p className="mt-2 text-xs text-sia-texto-sec">Conferido por {conference.ator} em {new Date(conference.conferido_em).toLocaleString("pt-BR")}</p>}
    </section>
  );
}

type PhotoSectionProps = {
  encontroId: string;
  detail: {
    id: number;
    identificacao: string;
    possui_foto: boolean;
    capabilities: PreEncounterPhotoCapabilities;
  };
  onRefresh: () => Promise<void>;
  onActionError: (response: Response, fallback: string) => Promise<void>;
};

function PhotoSection({ encontroId, detail, onRefresh, onActionError }: PhotoSectionProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const objectUrl = useRef<string | null>(null);
  useEffect(() => () => { if (objectUrl.current) URL.revokeObjectURL(objectUrl.current); }, []);
  async function openPreview() {
    setBusy(true);
    try {
      const response = await siaFetch(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/foto/`);
      if (!response.ok) return await onActionError(response, "Não foi possível abrir a foto.");
      if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
      objectUrl.current = URL.createObjectURL(await response.blob());
      setPreview(objectUrl.current);
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha ao carregar a imagem.")); }
    finally { setBusy(false); }
  }
  async function upload() {
    if (!file) return;
    setBusy(true);
    try {
      const body = new FormData(); body.set("foto", file);
      const response = await siaFetch(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/foto/`, { method: "PUT", body });
      if (!response.ok) return await onActionError(response, "Não foi possível enviar a foto.");
      setFile(null); toast.success("Foto atualizada"); await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha no envio da foto.")); }
    finally { setBusy(false); }
  }
  async function associateWithPerson() {
    setBusy(true);
    try {
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/foto/usar-na-pessoa/`, "POST", {});
      if (!response.ok) return await onActionError(response, "Não foi possível usar esta foto na Pessoa.");
      toast.success("Foto da Pessoa atualizada"); await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha ao associar a foto.")); }
    finally { setBusy(false); }
  }
  return (
    <section className="rounded-lg border p-3">
      <h4 className="flex items-center gap-2 font-semibold"><Camera size={17} /> Foto</h4>
      <p className="text-sm text-sia-texto-sec">{detail.possui_foto ? "Foto disponível" : "Foto ainda não adicionada"}</p>
      {detail.capabilities.visualizar_foto && detail.possui_foto && <button disabled={busy} onClick={() => void openPreview()} className="min-h-11 min-w-11 mt-2 rounded border px-3 py-2 text-sm">Abrir preview privado</button>}
      {preview && <div className="mt-3">
        {/* eslint-disable-next-line @next/next/no-img-element -- blob autenticado não pode passar pelo otimizador */}
        <img src={preview} alt={`Foto de ${detail.identificacao}`} className="max-h-56 rounded-lg object-contain" />
        <button onClick={() => setPreview(null)} className="min-h-11 min-w-11 mt-1 text-xs underline">Fechar preview</button>
      </div>}
      {detail.capabilities.alterar_foto && <div className="mt-3 space-y-2"><input aria-label="Selecionar ou capturar foto" type="file" accept="image/*" capture="environment" onChange={(event) => setFile(event.target.files?.[0] ?? null)} className="min-h-11 min-w-0 block w-full text-xs" />{file && <button disabled={busy} onClick={() => void upload()} className="min-h-11 min-w-11 rounded bg-sia-acao px-3 py-2 text-sm font-semibold text-sia-branco disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">{busy ? "Enviando..." : detail.possui_foto ? "Substituir foto" : "Confirmar envio"}</button>}</div>}
      {detail.capabilities.associar_foto_pessoa && <button disabled={busy} onClick={() => void associateWithPerson()} className="min-h-11 min-w-11 mt-3 rounded border border-sia-acao px-3 py-2 text-sm font-semibold text-sia-acao disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">Usar esta como foto da Pessoa</button>}
    </section>
  );
}

function RegularizationSection({ encontroId, detail, onRefresh, onActionError }: ActionSectionProps) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<"inscricao" | "pessoa">("inscricao");
  const [query, setQuery] = useState("");
  const [registrations, setRegistrations] = useState<PaginatedPreEncounterRegistrationLookup | null>(null);
  const [people, setPeople] = useState<PaginatedPreEncounterPersonLookup | null>(null);
  const [busy, setBusy] = useState(false);
  async function search() {
    if (mode === "pessoa" && query.trim().length < 2) return toast.error("Informe ao menos 2 caracteres.");
    setBusy(true);
    try {
      const path = `/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/regularizacao/${mode === "pessoa" ? "pessoas" : "inscricoes"}/?q=${encodeURIComponent(query.trim())}`;
      const response = await siaFetch(path);
      if (!response.ok) return await onActionError(response, "Não foi possível localizar vínculos para regularização.");
      const body: unknown = await response.json();
      if (mode === "pessoa") setPeople(parsePreEncounterPersonLookup(body));
      else setRegistrations(parsePreEncounterRegistrationLookup(body));
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  async function regularize(payload: { pessoa_id?: number; inscricao_id?: number }) {
    setBusy(true);
    try {
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/atendimentos/${detail.id}/regularizar/`, "POST", payload);
      if (!response.ok) return await onActionError(response, "Não foi possível regularizar o atendimento.");
      toast.success("Atendimento regularizado"); setOpen(false); await onRefresh();
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  return (
    <section className="rounded-lg border p-3"><button type="button" onClick={() => setOpen(!open)} className="min-h-11 min-w-11 font-semibold text-sia-acao">Regularizar atendimento</button>{open && <div className="mt-3 space-y-2"><div className="flex gap-2"><button onClick={() => setMode("inscricao")} className={`min-h-11 min-w-11 rounded border px-2 py-1 text-xs ${mode === "inscricao" ? "bg-sia-suave" : ""}`}>Inscrição</button><button onClick={() => setMode("pessoa")} className={`min-h-11 min-w-11 rounded border px-2 py-1 text-xs ${mode === "pessoa" ? "bg-sia-suave" : ""}`}>Pessoa</button></div><div className="flex gap-2"><input aria-label="Buscar vínculo para regularização" value={query} onChange={(event) => setQuery(event.target.value)} className="min-h-11 min-w-0 min-w-0 flex-1 rounded border p-2 text-sm" /><button disabled={busy} onClick={() => void search()} className="min-h-11 min-w-11 rounded border px-2 text-sm">Buscar</button></div><LookupResults registrations={mode === "inscricao" ? registrations : null} people={mode === "pessoa" ? people : null} onRegistration={(id) => void regularize({ inscricao_id: id })} onPerson={(id) => void regularize({ pessoa_id: id })} /></div>}</section>
  );
}

function LookupResults({ registrations, people, onRegistration, onPerson }: {
  registrations: PaginatedPreEncounterRegistrationLookup | null;
  people: PaginatedPreEncounterPersonLookup | null;
  onRegistration: (id: number) => void;
  onPerson: (id: number) => void;
}) {
  return <ul className="max-h-52 divide-y overflow-y-auto rounded border">{registrations?.results.map((item) => <li key={item.inscricao_id}><button className="min-h-11 min-w-11 w-full p-2 text-left text-sm hover:bg-sia-nevoa" onClick={() => onRegistration(item.inscricao_id)}><strong>{item.nome}</strong><span className="block text-xs text-sia-texto-sec">{item.identificador} · {item.cpf_mascarado ?? "CPF não informado"}</span></button></li>)}{people?.results.map((item) => <li key={item.pessoa_id}><button className="min-h-11 min-w-11 w-full p-2 text-left text-sm hover:bg-sia-nevoa" onClick={() => onPerson(item.pessoa_id)}><strong>{item.nome}</strong><span className="block text-xs text-sia-texto-sec">{item.cpf_mascarado ?? "CPF não informado"} · {item.telefone_mascarado ?? "Sem telefone"}</span></button></li>)}</ul>;
}

function CheckinFlow({ encontroId, onClose, onCreated, onActionError }: {
  encontroId: string;
  onClose: () => void;
  onCreated: (detail: PreEncounterDetail) => Promise<void>;
  onActionError: (response: Response, fallback: string) => Promise<void>;
}) {
  const [mode, setMode] = useState<"choose" | "inscricao" | "pessoa" | "avulso">("choose");
  const [query, setQuery] = useState("");
  const [registrations, setRegistrations] = useState<PaginatedPreEncounterRegistrationLookup | null>(null);
  const [people, setPeople] = useState<PaginatedPreEncounterPersonLookup | null>(null);
  const [busy, setBusy] = useState(false);
  const [walkin, setWalkin] = useState({ nome_informado: "", data_nascimento_informada: "", telefone_informado: "", cpf_informado: "" });
  const [validation, setValidation] = useState<string | null>(null);
  async function create(payload: object) {
    setBusy(true); setValidation(null);
    try {
      const response = await jsonCommand(`/encontros/${encontroId}/pre-encontro/check-in/`, "POST", payload);
      if (!response.ok) return await onActionError(response, "Não foi possível registrar a presença.");
      await onCreated(parsePreEncounterDetail(await response.json()));
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  async function search() {
    if (mode === "pessoa" && query.trim().length < 2) return setValidation("Informe ao menos 2 caracteres.");
    setBusy(true); setValidation(null);
    try {
      const path = `/encontros/${encontroId}/pre-encontro/lookups/${mode === "pessoa" ? "pessoas" : "inscricoes"}/?q=${encodeURIComponent(query.trim())}`;
      const response = await siaFetch(path);
      if (!response.ok) return await onActionError(response, "Não foi possível consultar as opções.");
      const body: unknown = await response.json();
      if (mode === "pessoa") setPeople(parsePreEncounterPersonLookup(body));
      else setRegistrations(parsePreEncounterRegistrationLookup(body));
    } catch (error: unknown) { toast.error(errorMessage(error, "Falha de conexão.")); }
    finally { setBusy(false); }
  }
  function submitWalkin(event: FormEvent) {
    event.preventDefault();
    if (!walkin.nome_informado.trim() || !walkin.data_nascimento_informada || !walkin.telefone_informado.trim()) {
      setValidation("Informe nome, data de nascimento e telefone."); return;
    }
    void create({ ...walkin, cpf_informado: walkin.cpf_informado.trim() || null });
  }
  const title = mode === "choose" ? "Novo atendimento" : `Novo atendimento · ${label(mode)}`;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="checkin-title">
      <div className="pointer-events-none absolute inset-0 bg-sia-tinta opacity-50" />
      <div className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-sia-branco p-5 shadow-2xl sm:max-w-lg sm:rounded-2xl">
        <div className="flex items-center justify-between"><h3 id="checkin-title" className="text-xl font-bold">{title}</h3><button aria-label="Fechar novo atendimento" onClick={onClose} className="min-h-11 min-w-11 inline-flex min-h-11 min-w-11 items-center justify-center text-sia-texto-sec"><X /></button></div>
        {mode === "choose" ? <div className="mt-5 grid gap-3"><button onClick={() => setMode("inscricao")} className="min-h-11 min-w-11 rounded-xl border p-4 text-left font-semibold hover:border-sia-acao">1. Com inscrição</button><button onClick={() => setMode("pessoa")} className="min-h-11 min-w-11 rounded-xl border p-4 text-left font-semibold hover:border-sia-acao">2. Pessoa já cadastrada</button><button onClick={() => setMode("avulso")} className="min-h-11 min-w-11 rounded-xl border p-4 text-left font-semibold hover:border-sia-acao">3. Atendimento avulso</button></div> : <button onClick={() => { setMode("choose"); setValidation(null); }} className="min-h-11 min-w-11 mt-3 text-sm font-semibold text-sia-acao">← Alterar origem</button>}
        {(mode === "inscricao" || mode === "pessoa") && <div className="mt-4 space-y-3"><div className="flex gap-2"><input aria-label={mode === "pessoa" ? "Buscar Pessoa" : "Buscar inscrição"} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Nome, CPF, telefone ou identificador" className="min-h-11 min-w-0 min-w-0 flex-1 rounded border p-2" /><button disabled={busy} onClick={() => void search()} className="min-h-11 min-w-11 rounded bg-sia-acao px-3 text-sia-branco">Buscar</button></div><LookupResults registrations={mode === "inscricao" ? registrations : null} people={mode === "pessoa" ? people : null} onRegistration={(id) => void create({ inscricao_id: id })} onPerson={(id) => void create({ pessoa_id: id })} /></div>}
        {mode === "avulso" && <form className="mt-4 grid gap-3" onSubmit={submitWalkin}><label className="text-sm font-medium">Nome<input value={walkin.nome_informado} onChange={(event) => setWalkin({ ...walkin, nome_informado: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2" /></label><label className="text-sm font-medium">Data de nascimento<input type="date" value={walkin.data_nascimento_informada} onChange={(event) => setWalkin({ ...walkin, data_nascimento_informada: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2" /></label><label className="text-sm font-medium">Telefone<input value={walkin.telefone_informado} onChange={(event) => setWalkin({ ...walkin, telefone_informado: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2" /></label><label className="text-sm font-medium">CPF (opcional)<input value={walkin.cpf_informado} onChange={(event) => setWalkin({ ...walkin, cpf_informado: event.target.value })} className="min-h-11 min-w-0 mt-1 w-full rounded border p-2" /></label><button disabled={busy} className="min-h-11 min-w-11 rounded bg-sia-acao p-3 font-semibold text-sia-branco disabled:cursor-not-allowed disabled:bg-sia-neutro-fundo disabled:text-sia-texto-sec">{busy ? "Registrando..." : "Registrar presença"}</button></form>}
        {validation && <p role="alert" className="mt-3 text-sm font-medium text-sia-vermelho-texto">{validation}</p>}
      </div>
    </div>
  );
}
