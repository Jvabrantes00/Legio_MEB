"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { Dialog } from "../ui/Dialog";
import { StatusChip } from "../ui/StatusChip";
import { SiaIcon } from "../icons/SiaIcon";
import { parseQuadranteVersion, parseQuadranteVersions, type QuadranteVersion } from "../../lib/encounter-quadrante/encounter-quadrante-contract";

type Pending = { status: "gerando" | "desconhecido" | "resolvido" | "falha"; started: number; previous: number[]; notice?: string };
// Limite explícito: não descartar uma operação pendente para abrir espaço.
const MAX_PENDING = 100;
const pending = new Map<number, Pending>();
const listeners = new Set<() => void>();
function publish() { listeners.forEach((listener) => listener()); }
function setPending(id: number, value: Pending | null) { if (value) pending.set(id, value); else pending.delete(id); publish(); }
const button = "min-h-11 rounded-lg border border-sia-linha px-3 py-2 font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao disabled:text-sia-desativado";
const date = (value: string) => new Intl.DateTimeFormat("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).format(new Date(value));
async function history(id: number) {
  const response = await siaFetch(`/quadrante-versoes/?encontro=${id}`);
  if (!response.ok) throw response;
  return parseQuadranteVersions(await response.json());
}
async function code(response: Response): Promise<string> {
  try { const data = await response.clone().json(); return typeof data?.codigo === "string" ? data.codigo : ""; } catch { return ""; }
}

export function EncounterQuadranteSection({ encontroId, gerar, exigirJustificativa, context, saude = false }: { encontroId: number; gerar: boolean; exigirJustificativa: boolean; context: { tipo: string; lifecycle: string } | null; saude?: boolean }) {
  const [versions, setVersions] = useState<QuadranteVersion[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [legacy, setLegacy] = useState(false);
  const [denied, setDenied] = useState(false);
  const [notice, setNotice] = useState("");
  const [justification, setJustification] = useState("");
  const [confirmation, setConfirmation] = useState<QuadranteVersion | null>(null);
  const [downloading, setDownloading] = useState("");
  const [healthVersion, setHealthVersion] = useState<QuadranteVersion | null>(null);
  const [motivo, setMotivo] = useState("");
  const [healthError, setHealthError] = useState("");
  const [, refresh] = useState(0);
  const lock = useRef(false);
  const generateButton = useRef<HTMLButtonElement>(null);
  const healthButton = useRef<HTMLButtonElement | null>(null);
  const downloadLock = useRef(false);
  const mounted = useRef(false);
  const operation = pending.get(encontroId);
  const load = useCallback(async () => {
    setLoading(true); setError("");
    const consultedAt = Date.now();
    try {
      const list = await history(encontroId);
      setVersions(list); setLoaded(true); setLegacy(false); setDenied(false);
      const current = pending.get(encontroId);
      if (current?.status === "desconhecido") {
        const newer = list.find((item) => !current.previous.includes(item.id));
        if (newer) setPending(encontroId, { ...current, status: "resolvido", notice: `Há uma versão nova no histórico, gerada por ${newer.gerado_por.nome}.` });
        else if (consultedAt - current.started >= 120000) setPending(encontroId, { ...current, status: "resolvido", notice: "Confira o histórico antes de gerar novamente." });
      }
      return list;
    } catch (caught) {
      setLoaded(false);
      setDenied(caught instanceof Response && caught.status === 403);
      if (caught instanceof Response && caught.status === 409) { setLegacy(true); setError("O modelo de equipes legado não permite o Quadrante."); }
      else if (caught instanceof Response && caught.status === 403) setError("Acesso negado ao Quadrante.");
      else setError("Não foi possível carregar o histórico.");
      return null;
    } finally { setLoading(false); }
  }, [encontroId]);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => { const update = () => refresh((n) => n + 1); listeners.add(update); return () => { listeners.delete(update); }; }, []);
  useEffect(() => { const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [load]);
  useEffect(() => { if (operation?.status !== "resolvido") return; const timer = window.setTimeout(() => void load(), 0); return () => window.clearTimeout(timer); }, [operation?.status, load]);
  async function prepare() {
    if (lock.current || (pending.has(encontroId) && !["resolvido", "falha"].includes(pending.get(encontroId)!.status))) return;
    lock.current = true;
    if (["resolvido", "falha"].includes(pending.get(encontroId)?.status ?? "")) setPending(encontroId, null);
    if (pending.size >= MAX_PENDING) {
      const resolved = [...pending].find(([, item]) => item.status === "resolvido" || item.status === "falha");
      if (resolved) pending.delete(resolved[0]);
      else { setError("Há muitas operações pendentes. Consulte o histórico antes de continuar."); lock.current = false; return; }
    }
    setPending(encontroId, { status: "gerando", started: Date.now(), previous: versions.map((v) => v.id) });
    const latest = await load();
    if (!latest) { setPending(encontroId, null); lock.current = false; return; }
    if (latest.length === 2) { setPending(encontroId, null); setConfirmation(latest[1]); lock.current = false; return; }
    await submit(latest);
  }
  async function submit(before: QuadranteVersion[], remove?: number) {
    const state: Pending = { status: "gerando", started: Date.now(), previous: before.map((v) => v.id) };
    setPending(encontroId, state); setError(""); setNotice(""); setConfirmation(null);
    let unknown = false;
    try {
      const body = { encontro_id: encontroId, ...(exigirJustificativa ? { justificativa: justification } : {}), ...(remove ? { confirmar_remocao_id: remove } : {}) };
      const response = await siaFetch("/quadrante-versoes/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const errorCode = await code(response);
      if (response.status === 201) {
        try { parseQuadranteVersion(await response.json()); } catch { unknown = true; }
        if (!unknown) { setPending(encontroId, { ...state, status: "resolvido", notice: "Quadrante gerado." }); setJustification(""); await load(); }
      } else if ([500, 502, 504].includes(response.status) || (response.status === 503 && errorCode !== "pdf_indisponivel")) unknown = true;
      else {
        if (response.status === 409 && errorCode === "confirmacao_remocao") {
          const message = "O histórico mudou; confira e gere novamente.";
          setPending(encontroId, { ...state, status: "falha", notice: message });
          if (mounted.current) { const latest = await load(); if (mounted.current && latest?.length === 2) setConfirmation(latest[1]); }
        } else {
          const message = errorCode === "conflito_concorrencia" ? "Outra geração em andamento; aguarde."
            : errorCode === "retencao_inconsistente" ? "Retenção inconsistente; contate o suporte."
              : errorCode === "limite_excedido" ? "O Quadrante excede os limites permitidos."
                : errorCode === "pdf_indisponivel" ? "PDF indisponível; nada foi gravado."
                  : await readApiError(response, "Não foi possível gerar o Quadrante.");
          setPending(encontroId, { ...state, status: "falha", notice: message });
        }
      }
    } catch { unknown = true; }
    if (unknown) { setPending(encontroId, { ...state, status: "desconhecido" }); await load(); }
    lock.current = false;
  }
  function confirm() {
    if (lock.current || !canGenerate || !confirmation) return;
    lock.current = true;
    void submit(versions, confirmation.id);
  }
  function closeHealth() { setHealthVersion(null); setMotivo(""); setHealthError(""); healthButton.current?.focus(); }
  async function download(version: QuadranteVersion, format: "resumido" | "detalhado" | "detalhado-saude") {
    if (downloadLock.current || (format === "detalhado-saude" && !motivo)) return;
    downloadLock.current = true;
    setDownloading(`${version.id}-${format}`); setError(""); setHealthError("");
    const showError = format === "detalhado-saude" ? setHealthError : setError;
    try {
      const response = await siaFetch(`/quadrante-versoes/${version.id}/pdf/${format}/${format === "detalhado-saude" ? `?motivo=${encodeURIComponent(motivo)}` : ""}`);
      if (response.status === 404) { await load(); showError("Versão indisponível; pode ter sido substituída. Recarregue o histórico."); return; }
      if (response.status !== 200 || !/^application\/pdf(?:\s*;|$)/i.test(response.headers.get("content-type") ?? "")) {
        const errorCode = await code(response);
        showError(response.status === 403 && errorCode === "saude_sem_permissao" ? "Você não tem permissão para o PDF com saúde." : response.status === 400 && errorCode === "motivo_invalido" ? "Escolha um motivo." : response.status === 409 && errorCode === "versao_sem_saude" ? "Esta versão foi gerada antes do registro de saúde; gere uma nova versão." : response.status === 409 && errorCode === "saude_indisponivel" ? "Dados de saúde indisponíveis; contate o suporte." : errorCode === "versao_sem_pdf" ? "Esta versão não possui PDF." : response.status === 503 ? "PDF indisponível." : format === "detalhado-saude" ? "Não foi possível baixar o PDF." : await readApiError(response, "Não foi possível baixar o PDF.")); return;
      }
      const url = URL.createObjectURL(await response.blob());
      const disposition = response.headers.get("content-disposition") ?? "";
      const match = /\bfilename\s*=\s*(?:"([^"]*)"|([^;\s]*))/i.exec(disposition);
      const filename = match?.[1] ?? match?.[2] ?? "";
      try { const anchor = document.createElement("a"); anchor.href = url; anchor.download = /^quadrante-\d+-v\d+-(resumido|detalhado|detalhado-saude)\.pdf$/.test(filename) ? filename : `quadrante-${encontroId}-v${version.numero}-${format}.pdf`; anchor.click(); } finally { URL.revokeObjectURL(url); }
      if (format === "detalhado-saude") closeHealth();
    } catch { showError("Não foi possível baixar o PDF."); } finally { downloadLock.current = false; setDownloading(""); }
  }
  const supported = context && ["Escalada", "Esppa"].includes(context.tipo) && ["agendado", "em_preparacao", "em_andamento", "finalizado"].includes(context.lifecycle);
  const canGenerate = gerar && !!supported && loaded && !loading && !legacy && !denied && (!operation || operation.status === "resolvido" || operation.status === "falha") && (!exigirJustificativa || !!justification.trim());
  function closeConfirmation() { setConfirmation(null); generateButton.current?.focus(); }
  return <section className="min-w-0 space-y-4" aria-labelledby="quadrante-title">
    <div className="flex items-center gap-2"><SiaIcon name="quadrante" className="h-5 w-5 text-sia-acao" /><h2 id="quadrante-title" className="text-xl font-bold text-sia-tinta">Quadrante</h2></div>
    {loading && <p role="status">Carregando histórico...</p>}
    {error && <p role="alert" className="text-sia-vermelho-texto">{error}</p>}{!denied && notice && <p role="status">{notice}</p>}{!denied && operation?.status === "resolvido" && <p role="status">{operation.notice}</p>}{!denied && operation?.status === "falha" && <p role="alert" className="text-sia-vermelho-texto">{operation.notice}</p>}
    {!loaded && !loading && !legacy && !denied && <Button variante="secundario" onClick={() => void load()}>Tentar novamente</Button>}
    {loaded && (versions.length === 0 ? <p role="status">Nenhuma versão gerada.</p> : <ul className="grid min-w-0 gap-4 lg:grid-cols-2">{versions.map((version) => <li key={version.id} className="min-w-0"><Card className="h-full min-w-0 space-y-4 p-4">
      <div className="flex flex-wrap items-center gap-2"><StatusChip status={version.atual ? "confirmado" : "neutro"}>{version.atual ? "Versão atual" : "Versão anterior"}</StatusChip><strong>Versão {version.numero}</strong></div>
      <p className="break-words text-sm text-sia-texto-sec">{date(version.gerado_em)} — {version.gerado_por.nome}</p>
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 text-sm text-sia-texto-sec">nomes, idades, grupos, equipes e palestras</p><Button variante="secundario" disabled={!!downloading} onClick={() => void download(version, "resumido")}>{downloading === `${version.id}-resumido` ? "Preparando PDF..." : "PDF resumido"}</Button></div>
        <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 text-sm text-sia-texto-sec">com contatos e endereço · gerado na hora</p><Button variante="secundario" disabled={!!downloading} onClick={() => void download(version, "detalhado")}>{downloading === `${version.id}-detalhado` ? "Preparando PDF..." : "PDF detalhado"}</Button></div>
        {saude && <div className="flex flex-wrap items-center justify-between gap-2"><p className="min-w-0 text-sm text-sia-texto-sec">só para quem tem autorização · pede o motivo</p><Button variante="secundario" disabled={!!downloading} onClick={(event) => { event.currentTarget.focus(); healthButton.current = event.currentTarget; setHealthVersion(version); }}>PDF detalhado com saúde</Button></div>}
      </div>
      <p className="text-sm text-sia-texto-sec">Confidencial: contém contatos pessoais</p>
    </Card></li>)}</ul>)}
    {!denied && downloading && <p role="status">Preparando PDF... o detalhado pode levar cerca de 2 minutos.</p>}
    {!legacy && !denied && <Card className="min-w-0 space-y-3 p-4">{!gerar ? <p>Você não tem permissão para gerar o Quadrante.</p> : !context ? <p>Contexto do Encontro indisponível.</p> : !supported ? <p>Geração indisponível para o tipo ou status deste Encontro.</p> : !loaded ? <p>Carregue o histórico para gerar.</p> : null}
      {gerar && exigirJustificativa && <label className="block">Justificativa <textarea className="block min-h-11 w-full max-w-full rounded-lg border border-sia-linha" required maxLength={500} value={justification} onChange={(event) => setJustification(event.target.value)} /><span>Não escreva dados pessoais ou de saúde</span></label>}
      {gerar && <button ref={generateButton} className={`${button} bg-sia-acao text-sia-branco`} disabled={!canGenerate} onClick={(event) => { event.currentTarget.focus(); void prepare(); }}>Gerar Quadrante</button>}
    </Card>}
    {!denied && operation?.status === "gerando" && <p role="status">Gerando... pode levar alguns minutos; não feche a página</p>}
    {!denied && operation?.status === "desconhecido" && <><p role="alert" className="text-sia-vermelho-texto">Resultado desconhecido. Consulte o histórico antes de gerar novamente.</p><Button variante="secundario" disabled={loading} onClick={() => void load()}>Consultar histórico</Button></>}
    {!denied && confirmation && <Dialog aberto titulo="Confirmar remoção de versão" aoFechar={closeConfirmation}><div className="space-y-4"><p>A versão {confirmation.numero}, gerada em {date(confirmation.gerado_em)} por {confirmation.gerado_por.nome}, será removida. A remoção não pode ser desfeita.</p><div className="flex flex-wrap gap-2"><Button disabled={!canGenerate} onClick={confirm}>Gerar e remover a versão {confirmation.numero}</Button><Button variante="secundario" data-foco-inicial onClick={closeConfirmation}>Cancelar</Button></div></div></Dialog>}
    {healthVersion && <Dialog aberto titulo="PDF detalhado com saúde" aoFechar={closeHealth}><div className="space-y-4"><p>Este PDF contém dados de saúde. O acesso é registrado com o motivo e o seu usuário. Use só para o fim informado e não compartilhe.</p><label className="block">Motivo <select data-foco-inicial className="block min-h-11 w-full max-w-full rounded-lg border border-sia-linha bg-sia-branco px-3" required value={motivo} onChange={(event) => setMotivo(event.target.value)}><option value="">Selecione o motivo</option><option value="cuidado_encontro">Cuidado durante o Encontro</option><option value="preparacao_encontro">Preparação do Encontro</option><option value="emergencia">Emergência</option><option value="suporte_tecnico">Suporte técnico</option></select></label>{healthError && <p role="alert" className="text-sia-vermelho-texto">{healthError}</p>}<div className="flex flex-wrap gap-2"><Button disabled={!motivo || !!downloading} onClick={() => void download(healthVersion, "detalhado-saude")}>{downloading ? "Preparando PDF..." : "Baixar"}</Button><Button variante="secundario" onClick={closeHealth}>Cancelar</Button></div></div></Dialog>}
  </section>;
}
