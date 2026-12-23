"use client";

import type { Dispatch, SetStateAction } from "react";
import { isAlpinistaFull, type AlpinistaFull, type AlpinistaProfile } from "../lib/sia-profile-contracts";
import { telefoneParaExibicao } from "./AlpinistaSummaryPanel";
import { SiaIcon } from "./icons/SiaIcon";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { EstadoTela } from "./ui/EstadoTela";
import { StatusChip } from "./ui/StatusChip";

type Props = { canManage: boolean; abrirModalNovo: () => void; busca: string; buscaResultado: string; setBusca: Dispatch<SetStateAction<string>>; filtroStatus: string; setFiltroStatus: Dispatch<SetStateAction<string>>; filtroOrdem: string; setFiltroOrdem: Dispatch<SetStateAction<string>>; menuAberto: number | null; setMenuAberto: Dispatch<SetStateAction<number | null>>; carregando: boolean; erro: string; alpinistas: AlpinistaProfile[]; alpinistasFiltrados: AlpinistaProfile[]; abrirFicha: (a: AlpinistaProfile) => void; alternarMenu: (e: React.MouseEvent, id: number) => void; abrirModalEdicao: (a: AlpinistaFull) => void; confirmarDelecao: (a: AlpinistaFull) => void; totalAlpinistas: number; prevPageUrl: string | null; nextPageUrl: string | null; irParaPrimeiraPagina: () => void; buscarAlpinistas: (url?: string) => Promise<void>; };

const filtros = [["TODOS", "Todos"], ["ativo", "Ativos"], ["pendente", "Pendentes"], ["inativo", "Inativos"]] as const;
const celula = "flex min-w-0 justify-between gap-3 px-4 py-2 text-sm text-sia-texto-sec lg:table-cell lg:px-3 lg:py-4";
const rotulo = "font-medium text-sia-texto-sec lg:hidden";

export function AlpinistaList({ canManage, abrirModalNovo, busca, buscaResultado, setBusca, filtroStatus, setFiltroStatus, filtroOrdem, setFiltroOrdem, menuAberto, setMenuAberto, carregando, erro, alpinistas, alpinistasFiltrados, abrirFicha, alternarMenu, abrirModalEdicao, confirmarDelecao, totalAlpinistas, prevPageUrl, nextPageUrl, irParaPrimeiraPagina, buscarAlpinistas }: Props) {
    return <>
        <div className="flex flex-wrap items-end justify-between gap-4">
            <div><h1 className="text-3xl font-bold text-sia-tinta">Alpinistas</h1>
                <p className="mt-1 text-sia-texto-sec">{canManage ? <><strong className="text-sia-tinta">{totalAlpinistas}</strong> integrantes do Movimento cadastrados</> : "Consulte quem faz parte do Movimento. Para mudar dados do cadastro, fale com a Fichas."}</p>
            </div>
            {canManage && <Button onClick={abrirModalNovo}><SiaIcon name="alpinistas" /> Novo Alpinista</Button>}
        </div>
        <Card className="space-y-4 p-4">
            <div className="flex flex-wrap gap-3">
                <label className="min-w-0 flex-1 basis-72"><span className="sr-only">Buscar alpinista</span><input type="text" placeholder={canManage ? "Buscar por nome, e-mail ou telefone..." : "Buscar por nome, WhatsApp ou grupo..."} value={busca} onChange={(e) => setBusca(e.target.value)} className="min-h-12 w-full rounded-xl border border-sia-linha bg-sia-branco px-4 text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao" /></label>
                <label className="min-w-0"><span className="sr-only">Ordem</span><select value={filtroOrdem} onChange={(e) => setFiltroOrdem(e.target.value)} className="min-h-12 max-w-full rounded-xl border border-sia-linha bg-sia-branco px-3 text-sm text-sia-tinta"><option value="A-Z">Ordem: A - Z</option><option value="Z-A">Ordem: Z - A</option><option value="PADRAO">Ordem padrão (nome)</option></select></label>
            </div>
            {canManage && <div className="flex flex-wrap items-center gap-2"><span className="mr-2 text-xs font-semibold uppercase tracking-wider text-sia-texto-sec">Situação</span>{filtros.map(([value, label]) => <button key={value} type="button" aria-pressed={filtroStatus === value} onClick={() => setFiltroStatus(value)} className={`min-h-10 rounded-full border px-4 text-sm font-medium ${filtroStatus === value ? "border-sia-tinta bg-sia-tinta text-sia-branco" : "border-sia-linha bg-sia-branco text-sia-tinta"}`}>{label}</button>)}</div>}
        </Card>
        <Card className="relative">
            {menuAberto !== null && <div className="fixed inset-0 z-[9999]" onClick={() => setMenuAberto(null)} />}
            {carregando && <div className="p-4"><EstadoTela tipo="carregando" titulo="Carregando dados do banco..." /></div>}
            {erro && <div className="p-4"><EstadoTela tipo="erro" titulo={erro} /></div>}
            {!carregando && !erro && alpinistas.length === 0 && <div className="p-4"><EstadoTela tipo="vazio" titulo={buscaResultado ? "Nenhum alpinista encontrado." : "Nenhum alpinista cadastrado."} /></div>}
            {!carregando && !erro && alpinistas.length > 0 && alpinistasFiltrados.length === 0 && <div className="p-4"><EstadoTela tipo="vazio" titulo="Nenhum alpinista encontrado com os filtros selecionados." /></div>}
            {!carregando && !erro && alpinistasFiltrados.length > 0 && <table className="block w-full table-fixed text-left lg:table">
                <thead className="hidden bg-sia-suave text-xs uppercase tracking-wider text-sia-texto-sec lg:table-header-group"><tr><th className="w-1/4 px-3 py-3">Alpinista</th><th className="px-3 py-3">Idade</th><th className="px-3 py-3">Grupo</th><th className="px-3 py-3 lg:w-40">{canManage ? "Telefone" : "WhatsApp"}</th>{canManage && <th className="px-3 py-3">Trabalhos</th>}<th className="px-3 py-3">Música</th>{canManage && <><th className="px-3 py-3">Situação</th><th className="px-3 py-3">Ações</th></>}</tr></thead>
                <tbody className="block lg:table-row-group">{alpinistasFiltrados.map((alpinista) => {
                    const full = isAlpinistaFull(alpinista) ? alpinista : null;
                    const idade = full ? full.idade_atual : !isAlpinistaFull(alpinista) ? alpinista.idade : null;
                    const violeiro = full ? full.eh_violeiro : !isAlpinistaFull(alpinista) && alpinista.musica.violeiro;
                    const canta = full ? full.canta : !isAlpinistaFull(alpinista) && alpinista.musica.canta;
                    const status = full?.status === "ativo" || full?.status === "confirmado" ? "confirmado" : full?.status === "pendente" ? "pendente" : "neutro";
                    return <tr key={alpinista.id} onClick={() => abrirFicha(alpinista)} className="relative m-3 block min-w-0 rounded-xl border border-sia-linha bg-sia-branco lg:m-0 lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:border-sia-linha">
                        <td className="block min-w-0 px-4 py-4 lg:table-cell lg:px-3"><div className="flex min-w-0 items-center gap-3">{alpinista.foto ? <img src={alpinista.foto} alt="Foto" className="h-10 w-10 shrink-0 rounded-full object-cover" /> : <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sia-suave font-bold text-sia-tinta">{alpinista.nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0).toUpperCase()).join("")}</span>}<span className="min-w-0"><span role="link" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); abrirFicha(alpinista); } }} className="block cursor-pointer break-words font-semibold text-sia-tinta">{alpinista.nome}</span>{canManage && full && <span className="block break-all text-sm text-sia-texto-sec">{full.email || "—"}</span>}</span></div></td>
                        <td className={celula}><span className={rotulo}>Idade</span><span>{idade ?? "—"}</span></td>
                        <td className={celula}><span className={rotulo}>Grupo</span><span className="break-words text-right">{alpinista.grupo || "—"}</span></td>
                        <td className={celula}><span className={rotulo}>{canManage ? "Telefone" : "WhatsApp"}</span><span className="whitespace-nowrap text-right">{telefoneParaExibicao(full ? full.telefone : !isAlpinistaFull(alpinista) ? alpinista.whatsapp : "") || "—"}</span></td>
                        {canManage && <td className={celula}><span className={rotulo}>Trabalhos</span><span>{full?.historico_equipes?.length ?? "—"}</span></td>}
                        <td className={celula}><span className={rotulo}>Música</span><span className="flex flex-wrap justify-end gap-1 lg:justify-start">{violeiro && <span>Violeiro</span>}{canta && <span>Canta</span>}{!violeiro && !canta && "—"}</span></td>
                        {canManage && <td className={celula}><span className={rotulo}>Situação</span>{full ? <StatusChip status={status}>{full.status.charAt(0).toUpperCase() + full.status.slice(1)}</StatusChip> : "—"}</td>}
                        {canManage && <td className="relative block px-4 pb-4 text-right lg:table-cell lg:px-3 lg:py-4">{full && <><button type="button" aria-label={`Ações de ${alpinista.nome}`} aria-expanded={menuAberto === alpinista.id} onClick={(e) => alternarMenu(e, alpinista.id)} className="relative z-20 min-h-11 min-w-11 rounded-xl text-sia-tinta hover:bg-sia-suave">•••</button>{menuAberto === alpinista.id && <div className="absolute right-4 top-12 z-[10000] flex w-40 flex-col rounded-xl border border-sia-linha bg-sia-branco p-2 shadow-flutuante" onClick={(e) => e.stopPropagation()}><button type="button" onClick={(e) => { e.stopPropagation(); abrirModalEdicao(full); }} className="rounded-lg px-3 py-2 text-left text-sia-tinta hover:bg-sia-suave">Editar</button><button type="button" onClick={(e) => { e.stopPropagation(); confirmarDelecao(full); }} className="rounded-lg px-3 py-2 text-left text-sia-vermelho-texto hover:bg-sia-recusado-fundo">Excluir</button></div>}</>}</td>}
                    </tr>;
                })}</tbody>
            </table>}
            {!carregando && !erro && totalAlpinistas > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sia-linha bg-sia-suave p-4 text-sm text-sia-texto-sec"><span>Total no banco: <strong className="text-sia-tinta">{totalAlpinistas}</strong></span><div className="flex flex-wrap gap-2"><Button variante="secundario" onClick={irParaPrimeiraPagina} disabled={!prevPageUrl} title="Voltar para a primeira página" aria-label="Voltar para a primeira página">‹‹</Button><Button variante="secundario" onClick={() => prevPageUrl && buscarAlpinistas(prevPageUrl)} disabled={!prevPageUrl}>Anterior</Button><Button variante="secundario" onClick={() => nextPageUrl && buscarAlpinistas(nextPageUrl)} disabled={!nextPageUrl}>Próximo</Button></div></div>}
        </Card>
    </>;
}
