"use client";
import { createPortal } from "react-dom";
import { useState } from "react";
import { siaFetch } from "../lib/sia-api";
import { readApiError } from "../lib/form-api-error";
import type { Dispatch, SetStateAction, ReactNode } from "react";
import { isAlpinistaFull, type CuidadoAlpinista, type AlpinistaFull, type AlpinistaProfile } from "../lib/sia-profile-contracts";
import { AlpinistaSummaryPanel, telefoneParaExibicao } from "./AlpinistaSummaryPanel";
import { SiaIcon } from "./icons/SiaIcon";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { StatusChip } from "./ui/StatusChip";

type Props = { isFichaOpen: boolean; alpinistaSelecionado: AlpinistaProfile | null; selectedFull: AlpinistaFull | null; canManage: boolean; abrirModalEdicao: (a: AlpinistaFull) => void; setIsFichaOpen: Dispatch<SetStateAction<boolean>>; setAbaHistorico: Dispatch<SetStateAction<'encontros' | 'equipe' | 'eventos'>>; setIsHistoricoGeralOpen: Dispatch<SetStateAction<boolean>>; };
function Campo({ nome, children }: { nome: string; children: ReactNode }) { return <div className="min-w-0"><dt className="text-xs text-sia-texto-sec">{nome}</dt><dd className="mt-1 break-words font-medium text-sia-tinta">{children}</dd></div>; }
function Bloco({ titulo, children }: { titulo: string; children: ReactNode }) { return <Card className="p-5"><h3 className="mb-4 font-semibold text-sia-tinta">{titulo}</h3><dl className="grid gap-4 text-sm sm:grid-cols-2">{children}</dl></Card>; }
const simNao = (valor: boolean | null) => valor === null ? "Não informado" : valor ? "Sim" : "Não";
const dataLocal = (valor: string | null) => valor ? valor.split("-").reverse().join("/") : "Não informada";

function useRevelacao<T>(id: number, acao: "revelar-cpf" | "revelar-cuidado", aoRevelar?: (valor: T) => void) {
    const [dados, setDados] = useState<T | null>(null);
    const [erro, setErro] = useState("");
    const [ocupado, setOcupado] = useState(false);
    async function revelar(motivo?: string) {
        setOcupado(true);
        setErro("");
        const falha = "Não foi possível consultar os dados.";
        try {
            const resposta = await siaFetch(`/alpinistas/${id}/${acao}/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(motivo ? { motivo } : {}),
            });
            if (!resposta.ok) {
                setErro(await readApiError(resposta, falha));
                return;
            }
            const valor: T = await resposta.json();
            if (aoRevelar) aoRevelar(valor);
            else setDados(valor);
        } catch {
            setErro(falha);
        } finally {
            setOcupado(false);
        }
    }
    return { dados, revelar, ocupado, erro };
}

export function ControleCpf({ id, mascara, aoRevelar }: {
    id: number;
    mascara: string;
    aoRevelar?: (valor: { cpf: string | null }) => void;
}) {
    const { dados, revelar, ocupado, erro } = useRevelacao<{ cpf: string | null }>(id, "revelar-cpf", aoRevelar);
    if (dados) return <span>{dados.cpf || "Não informado"}</span>;
    return <div className="flex flex-wrap items-center gap-2">
        <span>{mascara}</span>
        <Button type="button" variante="secundario" disabled={ocupado} onClick={() => revelar()}>Mostrar CPF</Button>
        {erro && <p role="alert">{erro}</p>}
    </div>;
}

export function ControleCuidado({ id, aoRevelar }: {
    id: number;
    aoRevelar?: (valor: CuidadoAlpinista) => void;
}) {
    const [motivo, setMotivo] = useState("");
    const { dados, revelar, ocupado, erro } = useRevelacao<CuidadoAlpinista>(id, "revelar-cuidado", aoRevelar);
    if (dados) return <dl className="grid gap-4">
        <Campo nome="Restrições de Saúde / Alergias">{dados.restricaoSaude || "Nenhuma restrição informada."}</Campo>
        <Campo nome="Medicações em Uso">{dados.medicacao || "Nenhuma medicação informada."}</Campo>
        <Campo nome="Neurodivergência">{dados.is_neurodivergente ? dados.tipo_neurodivergente || "Sim" : "Não"}</Campo>
    </dl>;
    return <div className="grid gap-3">
        <label>Motivo do acesso
            <select className="mt-1 min-h-11 w-full rounded-xl border border-sia-linha bg-sia-branco px-3 text-sia-tinta"
                value={motivo} onChange={e => setMotivo(e.target.value)} disabled={ocupado}>
                <option value="">Selecione um motivo</option>
                <option value="preparacao_encontro">Preparação de encontro</option>
                <option value="cuidado_atividade">Cuidado durante atividade</option>
                <option value="atualizacao_cadastral">Atualização cadastral</option>
                <option value="pedido_titular">Pedido da pessoa ou responsável</option>
            </select>
        </label>
        <Button type="button" variante="secundario" disabled={!motivo || ocupado} onClick={() => revelar(motivo)}>Ver cuidado</Button>
        {erro && <p role="alert">{erro}</p>}
    </div>;
}

export function AlpinistaRecordDialog({ isFichaOpen, alpinistaSelecionado: pessoa, selectedFull, canManage, abrirModalEdicao, setIsFichaOpen, setAbaHistorico, setIsHistoricoGeralOpen }: Props) {
    if (!isFichaOpen || !pessoa) return null;
    const full = isAlpinistaFull(pessoa) ? pessoa : null;
    const idade = full ? full.idade_atual : !isAlpinistaFull(pessoa) ? pessoa.idade : null;
    const status = full?.status === "ativo" || full?.status === "confirmado" ? "confirmado" : full?.status === "pendente" ? "pendente" : "neutro";
    const encontros = full?.encontros_realizados || [];
    const equipes = full?.historico_equipes || [];
    const eventos = full?.historico_eventos || [];
    const abrirHistorico = (aba: 'encontros' | 'equipe' | 'eventos') => { setAbaHistorico(aba); setIsHistoricoGeralOpen(true); };
    return createPortal(<div className="fixed inset-0 z-[9999] flex items-center justify-center p-4"><div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-40" />
        <div role="dialog" aria-modal="true" aria-labelledby="ficha-titulo" className="relative flex max-h-[90vh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl bg-sia-branco shadow-flutuante">
            <header className="flex flex-wrap items-center gap-4 border-b border-sia-linha p-5">
                {pessoa.foto ? <img src={pessoa.foto} alt="Foto" className="h-16 w-16 rounded-full object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-full bg-sia-suave text-xl font-bold text-sia-tinta">{pessoa.nome.trim().split(/\s+/).slice(0, 2).map((parte) => parte.charAt(0).toUpperCase()).join("")}</div>}
                <div className="min-w-0 flex-1"><h2 id="ficha-titulo" className="break-words text-2xl font-bold text-sia-tinta">{pessoa.nome}</h2><p className="text-sm text-sia-texto-sec">{idade != null && <>{idade} anos · </>}{pessoa.grupo || "Grupo não informado"}</p>{full && <StatusChip status={status}>{full.status.toUpperCase()}</StatusChip>}</div>
                {canManage && selectedFull && <Button variante="secundario" onClick={() => abrirModalEdicao(selectedFull)}>Editar</Button>}
                <button type="button" aria-label="Fechar" onClick={() => setIsFichaOpen(false)} className="min-h-11 min-w-11 rounded-xl text-sia-tinta hover:bg-sia-suave">×</button>
            </header>
            <div className="flex-1 overflow-y-auto bg-sia-neutro-fundo p-4 sm:p-6">{full ? <div className="grid gap-5 lg:grid-cols-3"><div className="space-y-4 lg:col-span-2">
                <Bloco titulo="Dados pessoais"><Campo nome="Data de Nascimento">{dataLocal(full.dataNascimento)}</Campo><Campo nome="Grupo">{full.grupo || "Não informado"}</Campo>{full.cpf && <Campo nome="CPF"><ControleCpf key={full.id} id={full.id} mascara={full.cpf} /></Campo>}</Bloco>
                <Bloco titulo="Contato"><Campo nome="E-mail">{full.email || "Não informado"}</Campo><Campo nome="Telefone">{(full.telefone && telefoneParaExibicao(full.telefone)) || "Não informado"}</Campo><Campo nome="Endereço">{full.endereco || "Não informado"}</Campo></Bloco>
                <Bloco titulo="Filiação"><Campo nome="Nome do Pai/Resp">{full.nomePai || "Não informado"}</Campo><Campo nome="Telefone do Pai/Resp">{(full.telefonePai && telefoneParaExibicao(full.telefonePai)) || "Não informado"}</Campo><Campo nome="Nome da Mãe/Resp">{full.nomeMae || "Não informado"}</Campo><Campo nome="Telefone da Mãe/Resp">{(full.telefoneMae && telefoneParaExibicao(full.telefoneMae)) || "Não informado"}</Campo></Bloco>
                <Bloco titulo="Vida sacramental"><Campo nome="Batizado">{simNao(full.batizado)}</Campo><Campo nome="Primeira comunhão">{simNao(full.primeira_comunhao)}</Campo><Campo nome="Crismado">{simNao(full.crismado)}</Campo></Bloco>
                <Bloco titulo="Música"><Campo nome="Violeiro">{full.eh_violeiro ? "Sim" : "Não"}</Campo><Campo nome="Canta">{full.canta ? "Sim" : "Não"}</Campo></Bloco>
                <Bloco titulo="Cuidado e saúde"><Campo nome="Acesso protegido"><ControleCuidado key={full.id} id={full.id} /></Campo></Bloco>
            </div><aside className="space-y-4"><h3 className="text-lg font-bold text-sia-tinta">Caminho no Movimento</h3>
                <Card className="p-4"><button type="button" title="Clique para ver todos os encontros" onClick={() => abrirHistorico('encontros')} className="flex w-full items-center justify-between gap-2 text-left font-semibold text-sia-acao"><span className="flex items-center gap-2"><SiaIcon name="encontros" /> Encontros (Encontrista)</span><span>{encontros.length}</span></button>{encontros.length ? <ul className="mt-3 space-y-2">{encontros.slice(0, 3).map((item, i) => <li key={i} className="rounded-lg bg-sia-suave p-3 text-sm"><p className="font-medium">{item.nome_encontro}</p><p className="text-sia-texto-sec">{item.tipo}</p></li>)}</ul> : <p className="mt-3 text-sm text-sia-texto-sec">Nenhum encontro realizado.</p>}{encontros.length > 3 && <p className="mt-2 text-sm text-sia-texto-sec">+ {encontros.length - 3} registros...</p>}</Card>
                <Card className="p-4"><button type="button" title="Clique para ver todos os trabalhos" onClick={() => abrirHistorico('equipe')} className="flex w-full items-center justify-between gap-2 text-left font-semibold text-sia-acao"><span className="flex items-center gap-2"><SiaIcon name="equipes" /> Trabalhos em Equipes</span><span>{equipes.length}</span></button>{equipes.length ? <ul className="mt-3 space-y-2">{equipes.slice(0, 3).map((item, i) => <li key={i} className="rounded-lg bg-sia-suave p-3 text-sm"><p className="font-medium">{item.nome_encontro}</p><p className="text-sia-texto-sec">{item.equipe}</p></li>)}</ul> : <p className="mt-3 text-sm text-sia-texto-sec">Ainda não trabalhou em equipes.</p>}{equipes.length > 3 && <p className="mt-2 text-sm text-sia-texto-sec">+ {equipes.length - 3} registros...</p>}</Card>
                <Card className="p-4"><button type="button" title="Clique para ver todos os eventos" onClick={() => abrirHistorico('eventos')} className="flex w-full items-center justify-between gap-2 text-left font-semibold text-sia-acao"><span className="flex items-center gap-2"><SiaIcon name="eventos" /> Eventos Gerais</span><span>{eventos.length}</span></button>{eventos.length ? <ul className="mt-3 space-y-2">{eventos.slice(0, 3).map((item, i) => <li key={i} className="rounded-lg bg-sia-suave p-3 text-sm"><p className="font-medium">{item.nome_evento}</p><p className="text-sia-texto-sec">{item.data || 'Data Indefinida'}</p></li>)}</ul> : <p className="mt-3 text-sm text-sia-texto-sec">Nenhuma participação em eventos.</p>}{eventos.length > 3 && <p className="mt-2 text-sm text-sia-texto-sec">+ {eventos.length - 3} registros...</p>}</Card>
            </aside></div> : <AlpinistaSummaryPanel profile={pessoa as Exclude<AlpinistaProfile, AlpinistaFull>} />}</div>
        </div>
    </div>, document.body);
}
