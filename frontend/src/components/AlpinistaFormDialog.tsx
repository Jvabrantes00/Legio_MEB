"use client";
import { createPortal } from "react-dom";
import type { Dispatch, SetStateAction } from "react";
import { useState } from "react";
import { ControleCpf, ControleCuidado } from "./AlpinistaRecordDialog";
import type { AlpinistaFormValues, DadosRevelados } from "../lib/integration-contracts";
import { Button } from "./ui/Button";

type Props = { canManage: boolean; isModalOpen: boolean; setIsModalOpen: Dispatch<SetStateAction<boolean>>; cpfMascarado: string | null; idEdicao: number | null; salvarAlpinista: (e: React.FormEvent, valores: AlpinistaFormValues, revelados: DadosRevelados) => Promise<void>; formData: AlpinistaFormValues; handleChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => void; salvando: boolean; };
const campo = "mt-1 min-h-11 w-full rounded-xl border border-sia-linha bg-sia-branco px-3 text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao";
const secoes = [["identificacao", "Identificação"], ["contato", "Contato"], ["filiacao", "Filiação e responsáveis"], ["sacramental", "Vida sacramental"], ["movimento", "Movimento"], ["saude", "Cuidado e saúde"]] as const;
export function AlpinistaFormDialog({ canManage, isModalOpen, setIsModalOpen, idEdicao, cpfMascarado, salvarAlpinista, formData: valores, handleChange, salvando }: Props) {
    const [cpf, setCpf] = useState<string>();
    const [cuidado, setCuidado] = useState<Pick<AlpinistaFormValues,
        "restricaoSaude" | "medicacao" | "is_neurodivergente" | "tipo_neurodivergente">>();
    const formData = { ...valores, ...cuidado, cpf: cpf ?? valores.cpf };
    const revelados = {
        cpf: cpfMascarado === null ? !!formData.cpf.trim() : cpf !== undefined,
        cuidado: cuidado !== undefined,
    };
    function alterarCuidado(e: React.ChangeEvent<HTMLInputElement>) {
        if (!cuidado) return handleChange(e);
        const { name, type, checked, value } = e.target;
        setCuidado({ ...cuidado, [name]: type === "checkbox" ? checked : value });
    }
    if (!canManage || !isModalOpen) return null;
    return createPortal(<div className="fixed inset-0 z-[9999] flex items-center justify-center p-4"><div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-40" />
        <div role="dialog" aria-modal="true" aria-labelledby="form-titulo" className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-sia-branco shadow-flutuante">
            <header className="flex items-center justify-between gap-4 border-b border-sia-linha p-5"><h2 id="form-titulo" className="text-xl font-bold text-sia-tinta">{idEdicao ? "Editar Alpinista" : "Cadastrar Novo Alpinista"}</h2><button type="button" aria-label="Fechar" onClick={() => setIsModalOpen(false)} className="min-h-11 min-w-11 rounded-xl text-sia-tinta hover:bg-sia-suave">×</button></header>
            <div className="min-h-0 flex-1 overflow-y-auto bg-sia-neutro-fundo p-4 sm:p-6"><div className="grid gap-5 md:grid-cols-4">
                <nav aria-label="Seções do formulário" className="flex flex-wrap content-start gap-2 md:flex-col">{secoes.map(([id, label]) => <button type="button" key={id} onClick={() => document.getElementById(`secao-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" })} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-sia-acao hover:bg-sia-suave">{label}</button>)}</nav>
                <form id="form-alpinista" onSubmit={e => salvarAlpinista(e, formData, revelados)} className="space-y-4 md:col-span-3">
                    <section id="secao-identificacao" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Identificação</h3><div className="grid gap-4 sm:grid-cols-2">
                        <div className="sm:col-span-2"><label htmlFor="nome">Nome Completo *</label><input id="nome" type="text" name="nome" required value={formData.nome} onChange={handleChange} className={campo} /></div>
                        {idEdicao && cpfMascarado && cpf === undefined ?
                            <div>CPF<ControleCpf id={idEdicao} mascara={cpfMascarado} aoRevelar={dados => setCpf(dados.cpf ?? "")} /></div> :
                        <div><label htmlFor="cpf">CPF (opcional)</label><input id="cpf" type="text" name="cpf" inputMode="numeric" value={formData.cpf} onChange={idEdicao ? e => setCpf(e.target.value) : handleChange} placeholder="Com ou sem pontuação" className={campo} /></div>}
                        <div><label htmlFor="dataNascimento">Data de Nascimento</label><input id="dataNascimento" type="date" name="dataNascimento" value={formData.dataNascimento} onChange={handleChange} className={campo} /></div>
                    </div></section>
                    <section id="secao-contato" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Contato</h3><div className="grid gap-4 sm:grid-cols-2">
                        <div><label htmlFor="email">E-mail *</label><input id="email" type="email" name="email" required value={formData.email} onChange={handleChange} className={campo} /></div>
                        <div><label htmlFor="telefone">Telefone / WhatsApp *</label><input id="telefone" type="tel" name="telefone" required value={formData.telefone} onChange={handleChange} className={campo} /></div>
                        <div className="sm:col-span-2"><label htmlFor="endereco">Endereço</label><input id="endereco" type="text" name="endereco" value={formData.endereco} onChange={handleChange} className={campo} /></div>
                    </div></section>
                    <section id="secao-filiacao" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Filiação e responsáveis</h3><div className="grid gap-4 sm:grid-cols-2">
                        {([["nomePai", "Nome do Pai/Resp", "text"], ["telefonePai", "Telefone do Pai/Resp", "tel"], ["nomeMae", "Nome da Mãe/Resp", "text"], ["telefoneMae", "Telefone da Mãe/Resp", "tel"]] as const).map(([name, label, type]) => <div key={name}><label htmlFor={name}>{label}</label><input id={name} type={type} name={name} value={formData[name]} onChange={handleChange} className={campo} /></div>)}
                    </div></section>
                    <section id="secao-sacramental" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Vida sacramental</h3><div className="grid gap-4 sm:grid-cols-3">{([["batizado", "Batizado"], ["primeira_comunhao", "Primeira comunhão"], ["crismado", "Crismado"]] as const).map(([name, label]) => <div key={name}><label htmlFor={name}>{label}</label><select id={name} name={name} value={formData[name]} onChange={handleChange} className={campo}><option value="">Não informado</option><option value="true">Sim</option><option value="false">Não</option></select></div>)}</div></section>
                    <section id="secao-movimento" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Movimento</h3><div className="grid gap-4 sm:grid-cols-2">
                        <div><label htmlFor="grupo">Grupo</label><input id="grupo" type="text" name="grupo" value={formData.grupo} onChange={handleChange} className={campo} /></div>
                        <div><label htmlFor="conheciaEscalada">Como conheceu a Escalada</label><input id="conheciaEscalada" type="text" name="conheciaEscalada" value={formData.conheciaEscalada} onChange={handleChange} className={campo} /></div>
                        {idEdicao && <div><label htmlFor="status">Status</label><select id="status" name="status" value={formData.status} onChange={handleChange} className={campo}><option value="ativo">Ativo</option><option value="inativo">Inativo</option><option value="pendente">Pendente</option><option value="confirmado">Confirmado</option></select></div>}
                    </div></section>
                    <section id="secao-saude" className="rounded-xl border border-sia-linha bg-sia-branco p-5"><h3 className="mb-4 text-lg font-semibold text-sia-tinta">Cuidado e saúde</h3><div className="grid gap-4">
                        {idEdicao && !cuidado ?
                            <ControleCuidado id={idEdicao} aoRevelar={dados => setCuidado({
                                restricaoSaude: dados.restricaoSaude ?? "",
                                medicacao: dados.medicacao ?? "",
                                is_neurodivergente: dados.is_neurodivergente,
                                tipo_neurodivergente: dados.tipo_neurodivergente ?? "",
                            })} /> : <>
                        <div><label htmlFor="restricaoSaude">Restrições de Saúde</label><input id="restricaoSaude" type="text" name="restricaoSaude" value={formData.restricaoSaude} onChange={alterarCuidado} placeholder="Alergias, condições, etc." className={campo} /></div>
                        <div><label htmlFor="medicacao">Medicações em Uso</label><input id="medicacao" type="text" name="medicacao" value={formData.medicacao} onChange={alterarCuidado} className={campo} /></div>
                        <div className="flex items-center gap-2"><input id="is_neurodivergente" type="checkbox" name="is_neurodivergente" checked={formData.is_neurodivergente} onChange={alterarCuidado} /><label htmlFor="is_neurodivergente">É neurodivergente?</label></div>
                        {formData.is_neurodivergente && <div><label htmlFor="tipo_neurodivergente">Tipo de neurodivergência</label><input id="tipo_neurodivergente" type="text" name="tipo_neurodivergente" value={formData.tipo_neurodivergente} onChange={alterarCuidado} className={campo} /></div>}
                        </>}
                    </div></section>
                </form>
            </div></div>
            <footer className="flex flex-wrap justify-end gap-3 border-t border-sia-linha bg-sia-branco p-4"><Button variante="secundario" onClick={() => setIsModalOpen(false)}>Cancelar</Button><Button type="submit" form="form-alpinista" disabled={salvando}>{salvando ? "Salvando..." : idEdicao ? "Salvar Alterações" : "Salvar Alpinista"}</Button></footer>
        </div>
    </div>, document.body);
}
