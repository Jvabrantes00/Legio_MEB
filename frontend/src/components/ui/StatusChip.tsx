import type { ReactNode } from "react";

type Status = "confirmado" | "pendente" | "preparacao" | "recusado" | "neutro";
const estilos: Record<Status, [string, string]> = {
  confirmado: ["bg-sia-sucesso-fundo text-sia-sucesso", "●"],
  pendente: ["bg-sia-atencao-fundo text-sia-atencao-texto", "▲"],
  preparacao: ["bg-sia-suave text-sia-acao-forte", "◆"],
  recusado: ["bg-sia-recusado-fundo text-sia-vermelho-texto", "■"],
  neutro: ["bg-sia-neutro-fundo text-sia-texto-sec", "▬"],
};
export function StatusChip({ status, children }: { status: Status; children: ReactNode }) {
  const [estilo, forma] = estilos[status];
  return <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 ${estilo}`}><span aria-hidden="true">{forma}</span>{children}</span>;
}
