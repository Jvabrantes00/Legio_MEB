"use client";

import type { ReactNode } from "react";
import { Button } from "./Button";

type Tipo = "carregando" | "atualizando" | "vazio" | "erro" | "desatualizado" | "sem-permissao" | "nao-se-aplica";
const padroes: Record<Tipo, string> = {
  carregando: "Carregando…", atualizando: "Atualizando…", vazio: "Nenhum item encontrado",
  erro: "Não foi possível carregar os dados", desatualizado: "Os dados podem estar desatualizados",
  "sem-permissao": "Acesso limitado", "nao-se-aplica": "Não se aplica",
};
export function Esqueleto({ linhas = 3 }: { linhas?: number }) {
  const quantidade = Number.isFinite(linhas) ? Math.max(0, Math.min(20, Math.floor(linhas))) : 3;
  return <div aria-hidden="true" className="space-y-2">{Array.from({ length: quantidade }, (_, indice) => <div key={indice} className="h-4 rounded bg-sia-linha animate-pulse motion-reduce:animate-none" />)}</div>;
}
export function EstadoTela({ tipo, titulo, mensagem, aoTentarNovamente, children }: { tipo: Tipo; titulo?: string; mensagem?: string; aoTentarNovamente?: () => void; children?: ReactNode }) {
  const cor = tipo === "erro" || tipo === "desatualizado" ? "bg-sia-atencao-fundo text-sia-atencao-texto" : tipo === "sem-permissao" ? "bg-sia-suave text-sia-acao-forte" : "bg-sia-neutro-fundo text-sia-texto-sec";
  return <div><div role={tipo === "erro" ? "alert" : tipo === "carregando" || tipo === "atualizando" ? "status" : undefined} className={`rounded-xl p-4 ${cor}`}>
    <p>{titulo ?? padroes[tipo]}</p>{mensagem && <p>{mensagem}</p>}{tipo === "carregando" && <Esqueleto />}
    {tipo === "erro" && aoTentarNovamente && <Button variante="secundario" onClick={aoTentarNovamente}>Tentar novamente</Button>}
  </div>{children}</div>;
}
