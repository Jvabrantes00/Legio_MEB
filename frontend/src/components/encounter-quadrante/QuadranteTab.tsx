"use client";

import { useState } from "react";
import type { EncounterWorkspaceCapabilities, EncounterWorkspaceSummary } from "../../lib/encounter-workspace-contract";
import { EncounterColorGroupsSection } from "../encounter-color-groups/EncounterColorGroupsSection";
import { Card } from "../ui/Card";
import { EncounterQuadranteSection } from "./EncounterQuadranteSection";

type GroupCounts = { grupos: number; emGrupos: number; semGrupo: number };

export function QuadranteTab({ encontroId, summary, capabilities, context }: {
  encontroId: number;
  summary: EncounterWorkspaceSummary | null;
  capabilities: EncounterWorkspaceCapabilities;
  context: { tipo: string; lifecycle: string } | null;
}) {
  const [counts, setCounts] = useState<GroupCounts | null>(null);
  return <div className="space-y-5">
    <section aria-labelledby="quadrante-inputs-title" className="space-y-3">
      <h2 id="quadrante-inputs-title" className="text-xl font-bold text-sia-tinta">O que entra no Quadrante</h2>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {summary && <SummaryCard title="Encontristas" value={summary.encontristas.confirmados} detail="confirmados" />}
        {capabilities.acessar_grupos_cores && counts && <SummaryCard title="Grupos por cor" value={counts.grupos} detail={`${counts.emGrupos} em grupos · ${counts.semGrupo} sem grupo`} />}
        {summary && <SummaryCard title="Equipes" value={summary.equipes.quantidade_equipes} detail={`${summary.equipes.vagas_preenchidas} vagas preenchidas`} />}
        {summary && <SummaryCard title="Palestras" value={summary.formacao.total_sessoes} detail="sessões de formação" />}
      </div>
    </section>
    {capabilities.acessar_grupos_cores && <EncounterColorGroupsSection key={`grupos-cores-${encontroId}`} encontroId={encontroId} gerenciar={capabilities.gerenciar_grupos_cores} context={context} onCountsChange={setCounts} />}
    <EncounterQuadranteSection encontroId={encontroId} saude={capabilities.acessar_saude_quadrante} gerar={capabilities.gerar_quadrante} exigirJustificativa={capabilities.exigir_justificativa_quadrante} context={context} />
  </div>;
}

function SummaryCard({ title, value, detail }: { title: string; value: number; detail: string }) {
  return <Card className="min-w-0 p-4">
    <h3 className="text-sm font-semibold text-sia-texto-sec">{title}</h3>
    <p className="text-2xl font-bold text-sia-tinta">{value}</p>
    <p className="text-sm text-sia-texto-sec">{detail}</p>
  </Card>;
}
