import type { EncounterWorkspaceCapabilities, EncounterWorkspaceSummary } from "../lib/encounter-workspace-contract";
import { Card } from "./ui/Card";

export function EncounterCandidatesFunnel({ resumo, capabilities }: { resumo: EncounterWorkspaceSummary; capabilities: EncounterWorkspaceCapabilities }) {
  const { encontristas, pre_encontro } = resumo;
  const capacidade = pre_encontro.capacidade;
  const cards = [
    { label: "Inscrições recebidas", value: encontristas.inscricoes_recebidas },
    { label: "Pendentes", value: encontristas.pendentes },
    { label: "Confirmados", value: encontristas.confirmados },
    ...(capabilities.acessar_pre_encontro ? [{ label: "Check-ins do Pré-Encontro", value: pre_encontro.quantidade_checkins }] : []),
  ];
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
    {cards.map((item) => <Card key={item.label} className="min-w-0 p-4 sm:p-5">
      <div className="text-sm font-semibold text-sia-texto-sec">{item.label}</div>
      <p className="mt-3 text-3xl font-bold text-sia-tinta">{item.value}{item.label === "Confirmados" && capacidade ? <span className="text-lg font-normal text-sia-texto-sec"> / {capacidade}</span> : null}</p>
      {item.label === "Confirmados" && capacidade != null && capacidade > 0 ? <>
        <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full bg-sia-nevoa"><div className="h-full rounded-full bg-sia-acao" style={{ width: `${Math.min(100, Math.max(0, encontristas.confirmados / capacidade * 100))}%` }} /></div>
        <p className="mt-2 text-sm text-sia-texto-sec">{Math.max(0, capacidade - encontristas.confirmados)} vagas livres</p>
      </> : null}
    </Card>)}
  </div>;
}
