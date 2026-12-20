"use client";

import { useEffect, useState } from "react";
import { dateKey, formatDateOnly, parseDateOnly, todayParts, type CalendarEncounterItem } from "../../lib/institutional-calendar";
import { janelaProximoEncontro, proximoEncontro } from "../../lib/proximo-encontro";
import { siaFetch } from "../../lib/sia-api";
import { canViewInstitutionalCalendar } from "../../lib/sia-capabilities";
import { useSiaSession } from "../SiaSessionProvider";

function itensValidos(body: unknown): body is { itens: CalendarEncounterItem[] } {
  if (!body || typeof body !== "object" || !("itens" in body) || !Array.isArray(body.itens)) return false;
  return body.itens.every((item: unknown) => {
    if (!item || typeof item !== "object") return false;
    const valor = item as Record<string, unknown>;
    if (valor.categoria !== "ENCONTRO" || typeof valor.encontro_id !== "number" || !Number.isFinite(valor.encontro_id) || typeof valor.titulo !== "string" || typeof valor.status !== "string" || !["PROVISORIA", "OFICIAL", "INDETERMINADA"].includes(String(valor.confirmacao)) || !Array.isArray(valor.dias)) return false;
    return valor.dias.every((dia: unknown) => {
      if (!dia || typeof dia !== "object" || !("data" in dia) || typeof dia.data !== "string") return false;
      try { parseDateOnly(dia.data); return true; } catch { return false; }
    });
  });
}

function datas(inicio: string, fim: string): string {
  if (inicio === fim) return formatDateOnly(inicio);
  const primeira = inicio.slice(0, 4) === fim.slice(0, 4)
    ? formatDateOnly(inicio, { year: undefined }) : formatDateOnly(inicio);
  return `${primeira} a ${formatDateOnly(fim)}`;
}

export function NextEncounterStrip() {
  const { session, loading, error } = useSiaSession();
  const permitido = !loading && !error && canViewInstitutionalCalendar(session);
  const [encontro, setEncontro] = useState<ReturnType<typeof proximoEncontro>>(null);

  useEffect(() => {
    if (!permitido) return;
    const controller = new AbortController();
    const hoje = dateKey(todayParts());
    const janela = janelaProximoEncontro(hoje);
    async function carregar() {
      try {
        const response = await siaFetch(`/calendario-institucional/?inicio=${janela.inicio}&fim=${janela.fim}`, { signal: controller.signal });
        if (!response.ok) return;
        const body: unknown = await response.json();
        if (!itensValidos(body) || controller.signal.aborted) return;
        setEncontro(proximoEncontro(body.itens, hoje));
      } catch { /* A faixa é opcional. */ }
    }
    void carregar();
    return () => controller.abort();
  }, [permitido]);

  if (!permitido || !encontro) return null;
  const contagem = encontro.diasQueFaltam === 0 ? "Acontecendo agora" : encontro.diasQueFaltam === 1 ? "Falta 1 dia" : `Faltam ${encontro.diasQueFaltam} dias`;
  return <section aria-label="Próximo Encontro" className="bg-sia-tinta text-sia-branco text-sm">
    <div className="mx-auto w-full max-w-[1360px] px-4 py-1 sm:px-6 lg:px-8">
      <span>{encontro.nome}</span>{" · "}<span>{datas(encontro.inicio, encontro.fim)}{encontro.provisorio && <><span aria-hidden="true" title="Data ainda sujeita a confirmação.">*</span><span className="sr-only">Data ainda sujeita a confirmação.</span></>}</span>{" · "}<span>{contagem}</span>
    </div>
  </section>;
}
