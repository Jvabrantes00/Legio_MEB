"use client";
import { createPortal } from "react-dom";
import type { Dispatch, SetStateAction } from "react";
import type { AlpinistaFull } from "../lib/sia-profile-contracts";
import { SiaIcon } from "./icons/SiaIcon";
import { Button } from "./ui/Button";
type Props = { canManage: boolean; isDeleteModalOpen: boolean; alpinistaParaDeletar: AlpinistaFull | null; setIsDeleteModalOpen: Dispatch<SetStateAction<boolean>>; setAlpinistaParaDeletar: Dispatch<SetStateAction<AlpinistaFull | null>>; deletando: boolean; executarDelecao: () => Promise<void>; };
export function AlpinistaDeleteDialog({ canManage, isDeleteModalOpen, alpinistaParaDeletar, setIsDeleteModalOpen, setAlpinistaParaDeletar, deletando, executarDelecao }: Props) {
    if (!canManage || !isDeleteModalOpen || !alpinistaParaDeletar) return null;
    return createPortal(<div className="fixed inset-0 z-[9999] flex items-center justify-center p-4"><div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-40" /><div role="dialog" aria-modal="true" aria-labelledby="excluir-titulo" className="relative w-full max-w-md rounded-2xl bg-sia-branco p-6 shadow-flutuante">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-sia-recusado-fundo text-sia-vermelho-texto"><SiaIcon name="ficha" /></div>
        <h3 id="excluir-titulo" className="mb-2 text-xl font-bold text-sia-tinta">Excluir Alpinista?</h3>
        <p className="text-sm text-sia-texto-sec">Tem certeza que deseja remover <span className="font-bold text-sia-tinta">{alpinistaParaDeletar.nome}</span>? Esta ação não pode ser desfeita e os dados serão apagados permanentemente.</p>
        <div className="mt-6 flex flex-wrap justify-end gap-3"><Button variante="secundario" onClick={() => { setIsDeleteModalOpen(false); setAlpinistaParaDeletar(null); }} disabled={deletando}>Cancelar</Button><Button variante="confirmar-destrutivo" onClick={executarDelecao} disabled={deletando}>{deletando ? "Excluindo..." : "Sim, Excluir"}</Button></div>
    </div></div>, document.body);
}
