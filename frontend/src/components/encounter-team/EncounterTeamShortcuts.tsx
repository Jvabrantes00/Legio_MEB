"use client";

import { useState, type ReactNode } from "react";
import { Button } from "../ui/Button";

export type TeamSection = "equipes" | "convites" | "formacao" | "grupos";
export function EncounterTeamShortcuts({ secoes, children }: { secoes: { id: TeamSection; rotulo: string }[]; children: (ativa: TeamSection | undefined) => ReactNode }) {
  const [selecionada, setSelecionada] = useState<TeamSection | undefined>(secoes[0]?.id);
  const ativa = secoes.some((secao) => secao.id === selecionada) ? selecionada : secoes[0]?.id;
  if (ativa !== selecionada) setSelecionada(ativa);
  return <div className="min-w-0 space-y-5">
    {secoes.length >= 2 && <div role="group" aria-label="Seções de Equipe e Formação" className="flex flex-wrap gap-2">{secoes.map((secao) => <Button key={secao.id} variante={ativa === secao.id ? "primario" : "secundario"} aria-pressed={ativa === secao.id} onClick={() => setSelecionada(secao.id)}>{secao.rotulo}</Button>)}</div>}
    {children(ativa)}
  </div>;
}
