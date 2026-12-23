import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { EncounterWorkspaceCapabilities, EncounterWorkspaceContext, EncounterWorkspaceSummary } from "../lib/encounter-workspace-contract";
import { StatusChip } from "./ui/StatusChip";
import { Card } from "./ui/Card";

const stages = [
  ["EM_AGENDAMENTO", "Em agendamento"], ["AGENDADO", "Agendado"],
  ["EM_PREPARACAO", "Em preparação"], ["EM_ANDAMENTO", "Em andamento"], ["FINALIZADO", "Finalizado"],
] as const;
const labels: Record<string, string> = { ...Object.fromEntries(stages), ADIADO: "Adiado", CANCELADO: "Cancelado" };

export function encounterLifecycleLabel(value: string) {
  return labels[value.toLocaleUpperCase("pt-BR")] ?? value;
}

function localDay(value: string): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return Date.UTC(year, month - 1, day) / 86400000;
}

export function EncounterWorkspaceHeader({ summary, context, capabilities, hoje = new Date() }: {
  summary: EncounterWorkspaceSummary | null;
  context: EncounterWorkspaceContext | null;
  capabilities: EncounterWorkspaceCapabilities;
  hoje?: Date;
}) {
  const data = summary ?? context;
  const status = data?.lifecycle.toLocaleUpperCase("pt-BR") ?? "";
  const stage = stages.findIndex(([key]) => key === status);
  const dates = summary?.agenda.datas_principais ?? [];
  const days = dates.map(localDay).filter((day): day is number => day !== null).sort((a, b) => a - b);
  const today = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) / 86400000;
  const remaining = days.length && !["FINALIZADO", "ADIADO", "CANCELADO"].includes(status)
    ? days[0] > today ? `Falt${days[0] - today === 1 ? "a 1 dia" : `am ${days[0] - today} dias`}` : today <= days[days.length - 1] ? "Acontecendo agora" : null
    : null;
  const details = summary ? [dates.length ? dates.map((value) => {
    const [year, month, day] = value.split("-");
    return `${day}/${month}/${year}`;
  }).join(" · ") : null, summary.encontro.local || null, summary.pre_encontro.capacidade != null ? `${summary.pre_encontro.capacidade} vagas` : null].filter(Boolean) : [];
  return <header className="space-y-5">
    <div className="flex flex-wrap items-start gap-4">
      <Link href="/encontros" aria-label="Voltar aos encontros" className="rounded-lg border border-sia-linha bg-sia-branco p-2 text-sia-texto-sec hover:bg-sia-suave"><ArrowLeft size={20} /></Link>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-3"><h1 className="text-2xl font-bold text-sia-tinta sm:text-3xl">{data?.encontro.nome || "Encontro"}</h1>{data ? <StatusChip status={status === "CANCELADO" ? "recusado" : status === "ADIADO" ? "pendente" : "preparacao"}>{encounterLifecycleLabel(data.lifecycle)}</StatusChip> : null}</div>
        {data ? <p className="mt-2 text-sm text-sia-texto-sec">{data.encontro.tipo}</p> : null}
        {details.length ? <p className="mt-1 text-sm text-sia-texto-sec">{details.join(" · ")}</p> : null}
        {remaining ? <p className="mt-2 font-semibold text-sia-acao">{remaining}</p> : null}
      </div>
      {capabilities.acessar_agenda ? <Link href={days.length ? `/calendario?data=${new Date(days[0] * 86400000).toISOString().slice(0, 10)}` : "/calendario"} className="inline-flex min-h-11 items-center rounded-xl border border-sia-linha bg-sia-branco px-4 font-medium text-sia-acao hover:bg-sia-suave">Ver no Calendário</Link> : null}
    </div>
    {stage >= 0 ? <Card className="p-4"><ol aria-label="Etapas do Encontro" className="flex flex-wrap gap-x-4 gap-y-3 text-sm text-sia-texto-sec sm:gap-x-2">{stages.map(([key, label], index) => <li key={key} aria-current={index === stage ? "step" : undefined} className={`flex min-w-0 items-center gap-2 ${index < stages.length - 1 ? "sm:flex-1" : ""} ${index === stage ? "font-bold text-sia-acao" : ""}`}><span aria-hidden="true" className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 ${index < stage ? "border-sia-acao bg-sia-acao text-sia-branco" : index === stage ? "border-sia-acao text-sia-acao" : "border-sia-linha text-sia-texto-sec"}`}>{index < stage ? "✓" : index + 1}</span><span>{label}</span>{index < stages.length - 1 ? <span aria-hidden="true" className="hidden h-px min-w-2 flex-1 bg-sia-linha sm:block" /> : null}</li>)}</ol></Card> : null}
  </header>;
}
