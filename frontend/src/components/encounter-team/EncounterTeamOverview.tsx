import type { EncounterTeam } from "../../lib/encounter-team/encounter-team-contract";
import { Card } from "../ui/Card";

export function teamNumbers(team: EncounterTeam) {
  const preenchidas = team.roles.reduce((total, role) => total + role.trabalhos.filter((trabalho) => trabalho.status !== "retirado").length, 0);
  const referencias = team.roles.flatMap((role) => role.quantidade_estrutural === null ? [] : [role.quantidade_estrutural]);
  return { preenchidas, total: referencias.length ? referencias.reduce((total, valor) => total + valor, 0) : null };
}

export function teamSituation(team: EncounterTeam) {
  const motivos = [...team.capacidade.motivos, ...team.composicao.motivos];
  if (motivos.some((motivo) => motivo.codigo === "CAPACIDADE_MAXIMA_EXCEDIDA" || motivo.codigo === "QUANTIDADE_ESTRUTURAL_EXCEDIDA")) return "Acima da referência";
  if (motivos.some((motivo) => motivo.codigo === "CAPACIDADE_MINIMA_NAO_ATINGIDA" || motivo.codigo === "COMPOSICAO_ESTRUTURAL_INCOMPLETA")) return "Abaixo da referência";
  if (team.capacidade_minima_recomendada === null && team.capacidade_maxima_recomendada === null && team.roles.every((role) => role.quantidade_estrutural === null)) return "Sem referência";
  if (team.capacidade.resultado === "ELEGIVEL" && team.composicao.resultado === "ELEGIVEL") return "Completa";
  return "Ver avisos";
}

export function EncounterTeamOverview({ teams }: { teams: EncounterTeam[] }) {
  const totais = teams.map(teamNumbers);
  const preenchidas = totais.reduce((total, item) => total + item.preenchidas, 0);
  const referencias = totais.flatMap((item) => item.total === null ? [] : [item.total]);
  const total = referencias.length ? referencias.reduce((soma, valor) => soma + valor, 0) : null;
  const completas = teams.filter((team) => teamSituation(team) === "Completa").length;
  const abaixo = teams.filter((team) => teamSituation(team) === "Abaixo da referência").length;
  return <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[["Vagas preenchidas", `${preenchidas}${total === null ? "" : ` / ${total}`}`], ["Equipes completas", completas], ["Abaixo da referência", abaixo], ["Total de equipes", teams.length]].map(([label, value]) => <Card key={label} className="min-w-0 p-4"><div className="text-sm text-sia-texto-sec">{label}</div><p className="mt-2 text-2xl font-bold text-sia-tinta">{value}</p></Card>)}</div>;
}
