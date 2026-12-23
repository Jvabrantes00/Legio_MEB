"use client";

import { createPortal } from "react-dom";
import { SiaIcon } from "./icons/SiaIcon";
import type { Dispatch, SetStateAction } from "react";
import type { AlpinistaFull } from "../lib/sia-profile-contracts";

type Props = { isHistoricoGeralOpen: boolean; selectedFull: AlpinistaFull | null; setIsHistoricoGeralOpen: Dispatch<SetStateAction<boolean>>; abaHistorico: 'encontros' | 'equipe' | 'eventos'; setAbaHistorico: Dispatch<SetStateAction<'encontros' | 'equipe' | 'eventos'>>; encontrosSeguros: AlpinistaFull['encontros_realizados']; equipesSeguras: AlpinistaFull['historico_equipes']; eventosSeguros: AlpinistaFull['historico_eventos']; };

export function AlpinistaHistoryDialog({ isHistoricoGeralOpen, selectedFull, setIsHistoricoGeralOpen, abaHistorico, setAbaHistorico, encontrosSeguros, equipesSeguras, eventosSeguros }: Props) {
    return (
        <>
            {isHistoricoGeralOpen && selectedFull && createPortal (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
                    <div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-40" />
                    <div role="dialog" aria-modal="true" aria-labelledby="historico-titulo" className="relative bg-sia-neutro-fundo rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-sia-linha">

                        <div className="flex justify-between items-center p-6 bg-sia-branco border-b border-sia-linha">
                            <div className="flex items-center gap-3">
                                <div className="p-3 bg-sia-suave text-sia-acao rounded-xl border border-sia-linha">
                                    <SiaIcon name="equipes" />
                                </div>
                                <div>
                                    <h2 id="historico-titulo" className="text-xl font-bold text-sia-tinta">Histórico Completo de Participação</h2>
                                    <p className="text-sm text-sia-texto-sec">Ficha de <span className="font-semibold text-sia-acao">{selectedFull.nome}</span></p>
                                </div>
                            </div>
                            <button aria-label="Fechar" onClick={() => setIsHistoricoGeralOpen(false)} className="text-sia-texto-sec hover:text-sia-tinta bg-sia-suave hover:bg-sia-linha p-2 rounded-full transition-colors">
                                ×
                            </button>
                        </div>

                        <div className="flex border-b border-sia-linha bg-sia-neutro-fundo px-6 pt-2">
                            <button onClick={() => setAbaHistorico('encontros')} className={`px-2 py-3 sm:px-4 font-bold text-sm border-b-2 ${abaHistorico === 'encontros' ? 'border-sia-acao text-sia-acao' : 'border-sia-linha text-sia-texto-sec'}`}>Encontros Realizados</button>
                            <button onClick={() => setAbaHistorico('equipe')} className={`px-2 py-3 sm:px-4 font-bold text-sm border-b-2 ${abaHistorico === 'equipe' ? 'border-sia-vermelho text-sia-vermelho-texto' : 'border-sia-linha text-sia-texto-sec'}`}>Trabalhos em Equipes</button>
                            <button onClick={() => setAbaHistorico('eventos')} className={`px-2 py-3 sm:px-4 font-bold text-sm border-b-2 ${abaHistorico === 'eventos' ? 'border-sia-atencao-texto text-sia-atencao-texto' : 'border-sia-linha text-sia-texto-sec'}`}>Eventos Gerais</button>
                        </div>

                        <div className="overflow-y-auto p-6 flex-1 space-y-8">

                            {/* Sessão Completa: Encontros */}
                            {abaHistorico === 'encontros' && (
                                <div className="bg-sia-branco border border-sia-linha rounded-xl overflow-hidden">
                                    {encontrosSeguros.length > 0 ? (
                                        <table className="w-full table-fixed text-left text-sm break-words">
                                            <thead className="bg-sia-neutro-fundo text-sia-texto-sec border-b border-sia-linha">
                                                <tr><th className="px-2 py-4 sm:px-4">Nome do Encontro</th><th className="px-2 py-4 sm:px-4">Tipo</th><th className="px-2 py-4 sm:px-4">Grupo</th><th className="px-2 py-4 sm:px-4 text-right">Data</th></tr>
                                            </thead>
                                            <tbody className="divide-y divide-sia-linha">
                                                {encontrosSeguros.map((encontro, idx) => (
                                                    <tr key={idx} className="hover:bg-sia-suave">
                                                        <td className="px-2 py-4 sm:px-4 font-medium text-sia-tinta">{encontro.nome_encontro}</td>
                                                        <td className="px-2 py-4 sm:px-4 text-sia-acao uppercase font-semibold text-xs">{encontro.tipo}</td>
                                                        <td className="px-2 py-4 sm:px-4">
                                                            {encontro.cor_grupo ? (
                                                                <span className="px-2 py-1 rounded-md bg-sia-suave text-sia-tinta font-semibold text-xs uppercase border border-sia-linha">
                                                                    {encontro.cor_grupo}
                                                                </span>
                                                            ) : '-'}
                                                        </td>
                                                        <td className="px-2 py-4 sm:px-4 text-sia-texto-sec text-right">{encontro.data || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (<p className="text-sia-texto-sec text-center py-10">Nenhum encontro registrado.</p>)}
                                </div>
                            )}

                            {/* Sessão Completa: Equipes */}
                            {abaHistorico === 'equipe' && (
                                <div className="bg-sia-branco border border-sia-linha rounded-xl overflow-hidden">
                                    {equipesSeguras.length > 0 ? (
                                        <table className="w-full table-fixed text-left text-sm break-words">
                                            <thead className="bg-sia-neutro-fundo text-sia-texto-sec border-b border-sia-linha">
                                                <tr><th className="px-2 py-4 sm:px-4">Equipe</th><th></th><th className="px-2 py-4 sm:px-4">Encontro</th><th className="px-2 py-4 sm:px-4 text-right">Data</th></tr>
                                            </thead>
                                            <tbody className="divide-y divide-sia-linha">
                                                {equipesSeguras.map((equipe, idx) => (
                                                    <tr key={idx} className="hover:bg-sia-recusado-fundo">
                                                        <td className="px-2 py-4 sm:px-4 font-bold text-sia-vermelho-texto">{equipe.equipe}</td>
                                                        <td className="px-2 py-4 sm:px-4">
                                                            {equipe.cor_grupo && equipe.equipe.toLowerCase().includes('dirigente') ? (
                                                                <span className="px-2 py-1 rounded-md bg-sia-suave text-sia-tinta font-semibold text-xs uppercase border border-sia-linha">
                                                                    {equipe.cor_grupo}
                                                                </span>
                                                            ) : '-'}
                                                        </td>
                                                        <td className="px-2 py-4 sm:px-4 font-medium text-sia-tinta">{equipe.nome_encontro}</td>
                                                        <td className="px-2 py-4 sm:px-4 text-sia-texto-sec text-right">{equipe.data || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (<p className="text-sia-texto-sec text-center py-10">Nenhuma participação em equipes.</p>)}
                                </div>
                            )}

                            {/* Sessão Completa: Eventos Gerais */}
                            {abaHistorico === 'eventos' && (
                                <div className="bg-sia-branco border border-sia-linha rounded-xl overflow-hidden">
                                    {eventosSeguros.length > 0 ? (
                                        <table className="w-full table-fixed text-left text-sm break-words">
                                            <thead className="bg-sia-neutro-fundo text-sia-texto-sec border-b border-sia-linha">
                                                <tr><th className="px-2 py-4 sm:px-4">Nome do Evento</th><th className="px-2 py-4 sm:px-4 text-right">Data</th></tr>
                                            </thead>
                                            <tbody className="divide-y divide-sia-linha">
                                                {eventosSeguros.map((evento, idx) => (
                                                    <tr key={idx} className="hover:bg-sia-atencao-fundo">
                                                        <td className="px-2 py-4 sm:px-4 font-medium text-sia-tinta">{evento.nome_evento}</td>
                                                        <td className="px-2 py-4 sm:px-4 text-sia-texto-sec text-right">{evento.data || '-'}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (<p className="text-sia-texto-sec text-center py-10">Nenhum evento registrado.</p>)}
                                </div>
                                )}
                            </div>

                        </div>
                    </div>,
                    document.body
            )}

        </>
    );
}
