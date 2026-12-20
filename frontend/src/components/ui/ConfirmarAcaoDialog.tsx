"use client";

import type { ReactNode } from "react";
import { Button } from "./Button";
import { Dialog } from "./Dialog";

type Props = { aberto: boolean; titulo: string; consequencias: ReactNode; rotuloConfirmar: string; aoConfirmar: () => void; aoVoltar: () => void; ocupado?: boolean };
export function ConfirmarAcaoDialog({ aberto, titulo, consequencias, rotuloConfirmar, aoConfirmar, aoVoltar, ocupado = false }: Props) {
  return <Dialog aberto={aberto} titulo={titulo} aoFechar={aoVoltar} ocupado={ocupado}>
    <div className="my-4 text-sia-tinta">{consequencias}</div>
    <div className="flex flex-wrap justify-end gap-3"><Button variante="secundario" data-foco-inicial disabled={ocupado} onClick={aoVoltar}>Voltar</Button>
      <Button variante="confirmar-destrutivo" carregando={ocupado} onClick={aoConfirmar}>{rotuloConfirmar}</Button></div>
  </Dialog>;
}
