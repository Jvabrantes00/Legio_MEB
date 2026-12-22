"use client"

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Users } from "lucide-react";
import { useParams } from "next/navigation";
import { siaFetch } from "../../../../lib/sia-api";
import { useSiaSession } from "../../../../components/SiaSessionProvider";
import { ConfirmedAlpinistasTable } from "../../../../components/ConfirmedAlpinistasTable";
import { EncounterCandidatesPanel } from "../../../../components/EncounterCandidatesPanel";
import { EncounterTeamPanel } from "../../../../components/encounter-team/EncounterTeamPanel";
import { EncounterTeamShortcuts } from "../../../../components/encounter-team/EncounterTeamShortcuts";
import { EncounterTeamSetup } from "../../../../components/encounter-team/EncounterTeamSetup";
import { EncounterFormationSection } from "../../../../components/encounter-formation/EncounterFormationSection";
import { EncounterColorGroupsSection } from "../../../../components/encounter-color-groups/EncounterColorGroupsSection";
import { PreEncounterCheckin } from "../../../../components/PreEncounterCheckin";
import { EncounterRegistrationConfigCard } from "../../../../components/EncounterRegistrationConfigCard";
import {
    EncounterWorkspace,
    type EncounterWorkspaceTab,
} from "../../../../components/EncounterWorkspace";
import { canManageEncontros, canManageInstitutionalCalendar } from "../../../../lib/sia-capabilities";
import {
    parsePreEncounterContextCapabilities,
    type PreEncounterContextCapabilities,
} from "../../../../lib/pre-encounter-contract";
import {
    confirmedAlpinistas,
    type AlpinistaFull, type ConfirmedAlpinista, type EncounterParticipation,
    type FuncaoEncontro,
} from "../../../../lib/sia-profile-contracts";
import {
    appendUniqueById,
    buildPaginatedPath,
    paginationControls,
    readUnpaginatedCollection,
    startPaginatedSearch,
    type PaginatedResponse,
} from "../../../../lib/integration-contracts";
import { errorMessage, readApiError } from "../../../../lib/form-api-error";

export default function DetalhesEncontro() {
    const { session, loading, error } = useSiaSession();
    const params = useParams<{ id: string }>();
    const [preCapabilities, setPreCapabilities] = useState<PreEncounterContextCapabilities | null>(null);
    const [preCapabilitiesLoading, setPreCapabilitiesLoading] = useState(true);
    const [preCapabilitiesError, setPreCapabilitiesError] = useState<string | null>(null);

    const loadPreCapabilities = useCallback(async () => {
        setPreCapabilitiesLoading(true);
        setPreCapabilitiesError(null);
        try {
            const response = await siaFetch(`/encontros/${params.id}/pre-encontro/capabilities/`);
            if (!response.ok) throw new Error(await readApiError(response, "Não foi possível carregar o acesso ao Pré-Encontro."));
            setPreCapabilities(parsePreEncounterContextCapabilities(await response.json()));
        } catch (caught: unknown) {
            setPreCapabilities(null);
            setPreCapabilitiesError(errorMessage(caught, "Não foi possível carregar o acesso ao Pré-Encontro."));
        } finally {
            setPreCapabilitiesLoading(false);
        }
    }, [params.id]);

    useEffect(() => {
        const timer = window.setTimeout(() => {
            if (!loading && session && params.id) void loadPreCapabilities();
            else if (!loading) setPreCapabilitiesLoading(false);
        }, 0);
        return () => window.clearTimeout(timer);
    }, [loadPreCapabilities, loading, params.id, session]);

    if (loading) return <p className="p-10 text-sia-texto-sec">Carregando sessão...</p>;
    if (error) return <p className="p-10 text-sia-vermelho-texto">{error}</p>;
    if (preCapabilitiesLoading) return <p className="p-10 text-sia-texto-sec">Carregando acesso ao Encontro...</p>;
    return canManageEncontros(session)
        ? <ManagedEncounterDetails preCapabilities={preCapabilities} preCapabilitiesError={preCapabilitiesError} onReloadPreCapabilities={loadPreCapabilities} />
        : <EncounterSummaryDetails preCapabilities={preCapabilities} preCapabilitiesError={preCapabilitiesError} onReloadPreCapabilities={loadPreCapabilities} />;
}

type PreEncounterAccessProps = {
    preCapabilities: PreEncounterContextCapabilities | null;
    preCapabilitiesError: string | null;
    onReloadPreCapabilities: () => Promise<void>;
};

function EncounterSummaryDetails({ preCapabilities, preCapabilitiesError, onReloadPreCapabilities }: PreEncounterAccessProps) {
    const { session } = useSiaSession();
    const params = useParams<{ id: string }>();
    const encontroId = params.id;
    const [section, setSection] = useState<EncounterWorkspaceTab>("visao-geral");
    return (
        <EncounterWorkspace
            encontroId={encontroId}
            activeTab={section}
            onTabChange={setSection}
            renderEncontristas={(workspaceCapabilities, resumo) => (
                <EncounterCandidatesPanel encontroId={encontroId} capabilities={workspaceCapabilities} resumo={resumo} />
            )}
            renderPreEncounter={() => (
                <PreEncounterCheckin encontroId={encontroId} initialCapabilities={preCapabilities} capabilitiesError={preCapabilitiesError} onReloadCapabilities={onReloadPreCapabilities} />
            )}
            renderTeam={(capabilities, equipes, resumoErro, context) => (
                <EncounterTeamShortcuts secoes={[...(capabilities.acessar_equipes ? [{ id: "equipes" as const, rotulo: "Equipes" }] : []), ...(capabilities.acessar_equipes && equipes?.modelo_equipes === "CANONICO" && canManageEncontros(session) ? [{ id: "convites" as const, rotulo: "Convites de trabalho" }] : []), ...(capabilities.acessar_formacao ? [{ id: "formacao" as const, rotulo: "Formação" }] : []), ...(capabilities.acessar_grupos_cores ? [{ id: "grupos" as const, rotulo: "Grupos por cor" }] : [])]}>{(ativa) => <>
                    {capabilities.acessar_equipes && <div hidden={ativa !== "equipes" && ativa !== "convites"}><EncounterTeamPanel key={encontroId} encontroId={Number(encontroId)} capabilities={capabilities} equipes={equipes} resumoErro={resumoErro} secao={ativa === "convites" ? "convites" : "equipes"} /></div>}
                    {capabilities.acessar_formacao && <div hidden={ativa !== "formacao"}><EncounterFormationSection key={`formacao-${encontroId}`} encontroId={Number(encontroId)} gerenciar={capabilities.gerenciar_formacao} context={context} /></div>}
                    {capabilities.acessar_grupos_cores && <div hidden={ativa !== "grupos"}><EncounterColorGroupsSection key={`grupos-cores-${encontroId}`} encontroId={Number(encontroId)} gerenciar={capabilities.gerenciar_grupos_cores} context={context} /></div>}
                </>}</EncounterTeamShortcuts>
            )}
        />
    );
}

function ManagedEncounterDetails({ preCapabilities, preCapabilitiesError, onReloadPreCapabilities }: PreEncounterAccessProps) {
    const { session } = useSiaSession();
    const params = useParams<{ id: string }>();
    const encontroId = params.id;

    const [abaAtiva, setAbaAtiva] = useState<EncounterWorkspaceTab>("visao-geral");
    const [visaoEquipe, setVisaoEquipe] = useState<{ encontroId: string; visao: "legada" | "canonica" } | null>(null);

    const [modoLista, setModoLista] = useState<"pendentes" | "confirmados">("pendentes");

    const [pendentes, setPendentes] = useState<AlpinistaFull[]>([]);
    const [paginaPendentes, setPaginaPendentes] = useState(1);
    const [temMaisPendentes, setTemMaisPendentes] = useState(false);
    const [carregandoMaisPendentes, setCarregandoMaisPendentes] = useState(false);
    const [confirmados, setConfirmados] = useState<ConfirmedAlpinista[]>([]);
    const [selecionados, setSelecionados] = useState<number[]>([]);
    const [efetivando, setEfetivando] = useState(false);

    const buscarPendentes = useCallback(async (pagina = 1, acrescentar = false) => {
        try {
            if (acrescentar) setCarregandoMaisPendentes(true);
            const path = buildPaginatedPath(
                "/alpinistas/",
                { status: "pendente" },
                pagina,
            );
            const resposta = await siaFetch(path);
            if (!resposta.ok) throw new Error(await readApiError(resposta, "Erro ao buscar alpinistas pendentes."));
            {
                const dados: PaginatedResponse<AlpinistaFull> = await resposta.json();
                const controls = paginationControls(dados);
                setPendentes((atuais) => acrescentar
                    ? appendUniqueById(atuais, dados.results)
                    : dados.results
                );
                setPaginaPendentes(pagina);
                setTemMaisPendentes(controls.hasNext);
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Erro ao buscar alpinistas pendentes."));
        } finally {
            setCarregandoMaisPendentes(false);
        }
    }, []);

    const buscarConfirmados = useCallback(async () => {
        try {
            const resposta = await siaFetch(`/participacoes-encontros/?encontro=${encontroId}`);
            if (!resposta.ok) throw new Error(await readApiError(resposta, "Erro ao buscar alpinistas confirmados."));
            {
                const dados = await readUnpaginatedCollection<EncounterParticipation>(resposta);
                setConfirmados(confirmedAlpinistas(dados));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Erro ao buscar alpinistas confirmados."));
        }
    }, [encontroId]);

    useEffect(() => {
        if (abaAtiva !== "encontristas") return;
        const timer = window.setTimeout(() => {
            void buscarPendentes();
            void buscarConfirmados();
            setSelecionados([]);
        }, 0);
        return () => window.clearTimeout(timer);
    }, [abaAtiva, buscarConfirmados, buscarPendentes]);

    const toggleSelecao = (id: number) => {
        if (selecionados.includes(id)) {
            setSelecionados(selecionados.filter((item) => item !== id));
        } else {
            setSelecionados([...selecionados, id]);
        }
    }

    const efetivarSelecionados = async () => {
        if (selecionados.length === 0) return toast.error("Selecione pelo menos um alpinista.");
        setEfetivando(true);
        try {
            const resposta = await siaFetch(`/encontros/${encontroId}/efetivar-encontristas/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify ({ alpinistas_ids: selecionados })
            });

            if (resposta.ok) {
                toast.success("Alpinistas confirmados no encontro!");
                setSelecionados([]);
                buscarPendentes();
                buscarConfirmados();
                setModoLista("confirmados");
            } else {
                toast.error(await readApiError(resposta, "Erro ao efetivar alpinistas."));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Falha de conexão."));
        } finally {
            setEfetivando(false);
        }
    };

    const alternarCoordenador = async (participacaoId: number, statusAtual: boolean) => {
        try {
            // Usamos PATCH porque queremos atualizar apenas um campo (coordenador)
            const resposta = await siaFetch(`/participacoes-encontros/${participacaoId}/`, {
                method: "PATCH", 
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ coordenador: !statusAtual }) // Inverte o status atual
            });

            if (resposta.ok) {
                buscarEquipeTrabalho(); // Recarrega os cards para pintar a coroa
            } else {
                toast.error(await readApiError(resposta, "Erro ao atualizar coordenador."));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Falha de conexão."));
        }
    };


    const removerSelecionados = async () => {
        if (selecionados.length === 0) return toast.error("Selecione pelo menos um alpinista para remover.");
        setEfetivando(true); 
        try {
            const resposta = await siaFetch(`/encontros/${encontroId}/remover-encontristas/`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify ({ alpinistas_ids: selecionados })
            });

            if (resposta.ok) {
                toast.success("Alpinistas removidos do encontro!");
                setSelecionados([]);
                buscarPendentes(); 
                buscarConfirmados(); 
            } else {
                toast.error(await readApiError(resposta, "Erro ao remover alpinistas."));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Falha de conexão."));
        } finally {
            setEfetivando(false);
        }
    };

    // ==========================================
    // ESTADOS: EQUIPES DE TRABALHO
    // ==========================================

    const [funcoes, setFuncoes] = useState<FuncaoEncontro[]>([]);
    const [equipeTrabalho, setEquipeTrabalho] = useState<EncounterParticipation[]>([]);

    const [isModalEquipeOpen, setIsModalEquipeOpen] = useState(false);
    const [funcaoAtual, setFuncaoAtual] = useState<FuncaoEncontro | null>(null);
    const [termoBusca, setTermoBusca] = useState("");
    const [resultadosBusca, setResultadosBusca] = useState<AlpinistaFull[]>([]);
    const [buscando, setBuscando] = useState(false);
    const [paginaBuscaEquipe, setPaginaBuscaEquipe] = useState(1);
    const [buscaTemAnterior, setBuscaTemAnterior] = useState(false);
    const [buscaTemProxima, setBuscaTemProxima] = useState(false);

    const buscarFuncoes = useCallback(async () => {
        try {
            const resposta = await siaFetch("/funcoes/");
            if (!resposta.ok) throw new Error(await readApiError(resposta, "Erro ao buscar funções."));
            {
                const dados = await readUnpaginatedCollection<FuncaoEncontro>(resposta);
                setFuncoes(dados.filter((funcao) => funcao.tipo !== "encontrista"));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Erro ao buscar funções."));
        }
    }, []);

    const buscarEquipeTrabalho = useCallback(async () => {
        try {
            const resposta = await siaFetch(`/participacoes-encontros/?encontro=${encontroId}`);
            if (!resposta.ok) throw new Error(await readApiError(resposta, "Erro ao buscar equipe de trabalho."));
            {
                const dados = await readUnpaginatedCollection<EncounterParticipation>(resposta);
                setEquipeTrabalho(dados.filter((participacao) => participacao.funcao.tipo !== "encontrista"));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Erro ao buscar equipe de trabalho."));
        }
    }, [encontroId]);

    useEffect(() => {
        if (abaAtiva !== "equipe") return;
        const timer = window.setTimeout(() => {
            void buscarFuncoes();
            void buscarEquipeTrabalho();
        }, 0);
        return () => window.clearTimeout(timer);
    }, [abaAtiva, buscarEquipeTrabalho, buscarFuncoes]);

    useEffect(() => {
        const delayDebouceFn = setTimeout(async () => {
            if(termoBusca.length >= 2){
                setBuscando(true);
                try {
                    const path = buildPaginatedPath(
                        "/alpinistas/",
                        { search: termoBusca, status: "ativo" },
                        paginaBuscaEquipe,
                    );
                    const resposta = await siaFetch(path);
                    if (!resposta.ok) throw new Error(await readApiError(resposta, "Erro na busca."));
                    {
                        const dados: PaginatedResponse<AlpinistaFull> = await resposta.json();
                        const controls = paginationControls(dados);
                        setResultadosBusca(dados.results);
                        setBuscaTemAnterior(controls.hasPrevious);
                        setBuscaTemProxima(controls.hasNext);
                    }
                } catch (error: unknown) {
                    toast.error(errorMessage(error, "Erro na busca."));
                } finally {
                    setBuscando(false);
                }
            } else {
                setResultadosBusca([]);
            }
        }, 500);
        
        return () => clearTimeout(delayDebouceFn);
    }, [termoBusca, paginaBuscaEquipe]);

    const adicionarNaEquipe = async (alpinistaId: number) => {
        if (!funcaoAtual) return;
        try {
            const payload = {
                encontro_id: encontroId,
                alpinista_id: alpinistaId,
                funcao_id: funcaoAtual.id
            };

            const resposta = await siaFetch("/participacoes-encontros/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });

            if(resposta.ok) {
                toast.success(`Alpinista adicionado à ${funcaoAtual.nome}!`);
                buscarEquipeTrabalho();
                setIsModalEquipeOpen(false);
                setTermoBusca("");
            } else {
                toast.error(await readApiError(resposta, "Erro ao adicionar na equipe."));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Falha de conexão."));
        }
    };

    const removerDaEquipe = async (participacaoId: number) => {
        if(!window.confirm("Remover este alpinista da equipe?")) return;
        try {
            const resposta = await siaFetch(`/participacoes-encontros/${participacaoId}/`, {
                method: "DELETE",
            });

            if (resposta.ok) {
                toast.success("Alpinista removido da equipe.");
                buscarEquipeTrabalho();
            } else {
                toast.error(await readApiError(resposta, "Erro ao remover da equipe."));
            }
        } catch (error: unknown) {
            toast.error(errorMessage(error, "Falha de conexão."));
        }
    };

    return (
        <EncounterWorkspace
            encontroId={encontroId}
            activeTab={abaAtiva}
            onTabChange={setAbaAtiva}
            renderPreEncounter={() => (
                <PreEncounterCheckin encontroId={encontroId} initialCapabilities={preCapabilities} capabilitiesError={preCapabilitiesError} onReloadCapabilities={onReloadPreCapabilities} />
            )}
            renderTeam={(capabilities, equipes, resumoErro, context) => { const visaoEfetiva = visaoEquipe?.encontroId === encontroId ? visaoEquipe.visao : equipes?.modelo_equipes === "CANONICO" ? "canonica" : "legada"; return (
                <EncounterTeamShortcuts secoes={[...(capabilities.acessar_equipes ? [{ id: "equipes" as const, rotulo: "Equipes" }] : []), ...(capabilities.acessar_equipes && equipes?.modelo_equipes === "CANONICO" && canManageEncontros(session) && visaoEfetiva === "canonica" ? [{ id: "convites" as const, rotulo: "Convites de trabalho" }] : []), ...(capabilities.acessar_formacao ? [{ id: "formacao" as const, rotulo: "Formação" }] : []), ...(capabilities.acessar_grupos_cores ? [{ id: "grupos" as const, rotulo: "Grupos por cor" }] : [])]}>{(ativa) => <>
                    {capabilities.acessar_equipes && <>
                    <div hidden={ativa !== "equipes"}><div role="group" aria-label="Visão de equipes" className="flex flex-wrap gap-2 mb-4">
                        <button type="button" aria-pressed={visaoEfetiva === "legada"} onClick={() => setVisaoEquipe({ encontroId, visao: "legada" })} className={`min-h-11 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sia-acao ${visaoEfetiva === "legada" ? "bg-sia-tinta text-sia-branco" : "bg-sia-suave text-sia-texto-sec hover:bg-sia-linha"}`}>Matriz legada</button>
                        <button type="button" aria-pressed={visaoEfetiva === "canonica"} onClick={() => setVisaoEquipe({ encontroId, visao: "canonica" })} className={`min-h-11 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-sia-acao ${visaoEfetiva === "canonica" ? "bg-sia-tinta text-sia-branco" : "bg-sia-suave text-sia-texto-sec hover:bg-sia-linha"}`}>Visão canônica</button>
                    </div>
                    </div>{visaoEfetiva === "canonica" && <div hidden={ativa !== "equipes" && ativa !== "convites"}><EncounterTeamPanel key={encontroId} encontroId={Number(encontroId)} capabilities={capabilities} equipes={equipes} resumoErro={resumoErro} secao={ativa === "convites" ? "convites" : "equipes"} /></div>}
                    <div hidden={ativa !== "equipes"}>{visaoEfetiva === "legada" && equipes?.modelo_equipes === "LEGADO" && canManageInstitutionalCalendar(session) && <EncounterTeamSetup encontroId={Number(encontroId)} modelo="LEGADO" canActivate canPrepare={false} onChange={() => window.location.reload()} />}</div>
                    <div hidden={visaoEfetiva === "canonica" || ativa !== "equipes"}>
                <div className="bg-sia-branco p-6 rounded-2xl shadow-sm border border-sia-linha min-h-[400px]">
                    <div className="animate-in fade-in duration-300 relative">
                        
                        {/* CABEÇALHO DA ABA E BOTÃO DA MATRIZ */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 border-b pb-4 gap-4">
                            <div>
                                <h2 className="text-xl font-bold text-sia-tinta">Montagem das Equipes</h2>
                                <p className="text-sm text-sia-texto-sec mt-1">Pré-selecione os alpinistas para cada função deste encontro.</p>
                            </div>
                            
                        </div>

                        {/* GRID DOS CARDS DE FUNÇÃO (Opção B) */}
                        {funcoes.length === 0 ? (
                            <div className="text-center p-10 text-sia-texto-sec bg-sia-nevoa rounded-xl border border-dashed border-sia-linha">
                                Nenhuma função de trabalho cadastrada no sistema. (Ex: Cozinha, Apoio).
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                                {funcoes.map((funcao) => {
                                    // Filtra os trabalhadores específicos deste card
                                    const trabalhadores = equipeTrabalho.filter(p => p.funcao?.id === funcao.id);
                                    
                                    return (
                                        <div key={funcao.id} className="bg-sia-branco border border-sia-linha rounded-xl shadow-sm overflow-hidden flex flex-col">
                                            {/* Cabeçalho do Card */}
                                            <div className="bg-sia-nevoa px-4 py-3 border-b border-sia-linha flex justify-between items-center">
                                                <h3 className="font-bold text-sia-tinta">{funcao.nome}</h3>
                                                <span className="bg-sia-linha text-sia-tinta text-xs font-bold px-2 py-1 rounded-full">
                                                    {trabalhadores.length}
                                                </span>
                                            </div>
                                            
                                            {/* Lista de Membros */}
                                            <div className="p-4 flex-1">
                                                {trabalhadores.length === 0 ? (
                                                    <p className="text-sm text-sia-texto-sec text-center py-4">Equipe vazia</p>
                                                ) : (
                                                    <ul className="space-y-3">
                                                        {trabalhadores.map((trab) => (
                                                            <li key={trab.id} className="flex justify-between items-center group p-1 -mx-1 hover:bg-sia-nevoa rounded transition-colors">
                                                                <div className="flex min-w-0 items-center gap-2">
                                                                    <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-sia-suave text-xs font-bold text-sia-tinta">{(trab.alpinista?.nome ?? "").trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase()}</span>{/* BOTÃO DA COROA */}
                                                                    <button
                                                                        onClick={() => alternarCoordenador(trab.id, trab.coordenador)}
                                                                        className="min-h-11 min-w-11 rounded-lg text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"
                                                                        title={trab.coordenador ? "Remover Coordenação" : "Tornar Coordenador"}
                                                                    >
                                                                        👣
                                                                    </button>
                                                                    
                                                                    {/* NOME DO ALPINISTA (Muda de cor se for coordenador) */}
                                                                    <span className={`text-sm ${trab.coordenador ? 'font-bold text-sia-acao' : 'font-semibold text-sia-tinta'}`}>
                                                                        {trab.alpinista?.nome}{trab.coordenador && <span className="ml-1 text-xs text-sia-texto-sec">Coord.</span>}
                                                                    </span>
                                                                </div>
                                                                
                                                                {/* BOTÃO DE REMOVER (X) */}
                                                                <button 
                                                                    onClick={() => removerDaEquipe(trab.id)}
                                                                    className="min-h-11 min-w-11 rounded-lg text-sia-vermelho-texto focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"
                                                                    title="Remover da Equipe"
                                                                >
                                                                    ✕
                                                                </button>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                )}
                                            </div>
                                            
                                            {/* Botão de Adicionar no Rodapé do Card */}
                                            <div className="p-3 border-t border-sia-linha bg-sia-nevoa">
                                                <button 
                                                    onClick={() => {
                                                        setFuncaoAtual(funcao);
                                                        setTermoBusca("");
                                                        setResultadosBusca([]);
                                                        setPaginaBuscaEquipe(1);
                                                        setBuscaTemAnterior(false);
                                                        setBuscaTemProxima(false);
                                                        setIsModalEquipeOpen(true);
                                                    }}
                                                    className="min-h-11 w-full py-2 text-sm font-semibold text-sia-acao hover:bg-sia-suave rounded-lg transition-colors flex items-center justify-center gap-1"
                                                >
                                                    + Adicionar Membro
                                                </button>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* ========================================== */}
                        {/* MODAL DE BUSCA RÁPIDA DE ALPINISTAS        */}
                        {/* ========================================== */}
                        {isModalEquipeOpen && (
                            <div className="fixed inset-0 flex items-center justify-center z-50 p-4"><div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-60" />
                                <div className="bg-sia-branco rounded-2xl p-6 w-full max-w-md shadow-2xl relative">
                                    <button 
                                        onClick={() => setIsModalEquipeOpen(false)}
                                        className="absolute top-4 right-4 text-sia-texto-sec hover:text-sia-texto-sec"
                                    >✕</button>
                                    
                                    <h2 className="text-xl font-bold text-sia-tinta mb-1">Escalar para: {funcaoAtual?.nome}</h2>
                                    <p className="text-sm text-sia-texto-sec mb-5">Busque pelo nome do alpinista (apenas ativos).</p>
                                    
                                    <div className="relative mb-4">
                                        <input 
                                            type="text" 
                                            placeholder="Digite o nome..." 
                                            value={termoBusca}
                                            onChange={(e) => {
                                                const next = startPaginatedSearch(e.target.value);
                                                setTermoBusca(next.search);
                                                setPaginaBuscaEquipe(next.page);
                                            }}
                                            className="w-full border border-sia-linha rounded-lg px-4 py-3 focus:ring-2 focus:ring-sia-acao focus:outline focus:outline-2 focus:outline-sia-acao"
                                            autoFocus
                                        />
                                        {buscando && <span className="absolute right-4 top-3.5 text-sm text-sia-texto-sec">Buscando...</span>}
                                    </div>

                                    <div className="max-h-60 overflow-y-auto border border-sia-linha rounded-lg">
                                        {termoBusca.length > 0 && resultadosBusca.length === 0 && !buscando && (
                                            <p className="p-4 text-center text-sm text-sia-texto-sec">Nenhum alpinista ativo encontrado.</p>
                                        )}
                                        {resultadosBusca.map(alp => (
                                            <div key={alp.id} className="flex justify-between items-center p-3 hover:bg-sia-nevoa border-b border-sia-linha last:border-0">
                                                <span className="font-medium text-sm text-sia-tinta">{alp.nome}</span>
                                                <button 
                                                    onClick={() => adicionarNaEquipe(alp.id)}
                                                    className="px-3 py-1 bg-sia-acao text-sia-branco text-xs font-bold rounded hover:bg-sia-acao-forte transition-colors"
                                                >
                                                    Adicionar
                                                </button>
                                            </div>
                                        ))}
                                        {termoBusca.length >= 2 && (buscaTemAnterior || buscaTemProxima) && (
                                            <div className="sticky bottom-0 flex items-center justify-between gap-2 border-t border-sia-linha bg-sia-branco p-3">
                                                <button
                                                    type="button"
                                                    onClick={() => setPaginaBuscaEquipe((pagina) => pagina - 1)}
                                                    disabled={!buscaTemAnterior || buscando}
                                                    className="px-3 py-1 text-xs font-semibold border rounded disabled:text-sia-desativado"
                                                >
                                                    Anterior
                                                </button>
                                                <span className="text-xs text-sia-texto-sec">Página {paginaBuscaEquipe}</span>
                                                <button
                                                    type="button"
                                                    onClick={() => setPaginaBuscaEquipe((pagina) => pagina + 1)}
                                                    disabled={!buscaTemProxima || buscando}
                                                    className="px-3 py-1 text-xs font-semibold border rounded disabled:text-sia-desativado"
                                                >
                                                    Próxima
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                    </div>
                    </>}
                    {capabilities.acessar_formacao && <div hidden={ativa !== "formacao"}><EncounterFormationSection key={`formacao-${encontroId}`} encontroId={Number(encontroId)} gerenciar={capabilities.gerenciar_formacao} context={context} /></div>}
                    {capabilities.acessar_grupos_cores && <div hidden={ativa !== "grupos"}><EncounterColorGroupsSection key={`grupos-cores-${encontroId}`} encontroId={Number(encontroId)} gerenciar={capabilities.gerenciar_grupos_cores} context={context} /></div>}
                </>}</EncounterTeamShortcuts>
            ); }}
            renderEncontristas={(workspaceCapabilities, resumo) => (
                <div className="space-y-6">
                    <EncounterRegistrationConfigCard encontroId={encontroId} />
                    <EncounterCandidatesPanel encontroId={encontroId} capabilities={workspaceCapabilities} resumo={resumo} />
                    <section
                        aria-labelledby="legacy-candidate-operations-title"
                        className="rounded-sia-card border border-sia-linha bg-sia-branco p-4 sm:p-6"
                    >
                        <header className="mb-6 border-b pb-4">
                            <h2 id="legacy-candidate-operations-title" className="text-xl font-bold text-sia-tinta">
                                Operações legadas — transição
                            </h2>
                            <p className="text-sm text-sia-texto-sec mt-1">
                                Estes controles pertencem ao fluxo anterior e permanecem disponíveis temporariamente até a migração operacional.
                            </p>
                        </header>
                        <div className="animate-in fade-in duration-300">
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-sia-linha pb-4">
                            <div>
                                <h2 className="text-xl font-bold text-sia-tinta">Inscrições Pendentes</h2>
                                <p className="text-sm text-sia-texto-sec mt-1">Selecione os jovens que confirmaram presença no encontro.</p>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                <button
                                    onClick={() => { setModoLista("pendentes"); setSelecionados([]); }}
                                    className={`min-h-11 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm ${modoLista === "pendentes" ? "bg-sia-tinta text-sia-branco" : "bg-sia-suave text-sia-texto-sec hover:bg-sia-linha"}`}
                                >   
                                    Fila de Espera
                                </button>
                                <button
                                    onClick={() => { setModoLista("confirmados"); setSelecionados([]); }}
                                    className={`min-h-11 px-4 py-2 rounded-lg font-bold transition-colors shadow-sm ${modoLista === "confirmados" ? "bg-sia-tinta text-sia-branco" : "bg-sia-suave text-sia-texto-sec hover:bg-sia-linha"}`}
                                >
                                    Confirmados ({confirmados.length})
                                </button>
                            </div>
                        </div>

                        {modoLista === "pendentes" && (
                            <>
                                <div className="flex justify-end mb-4">
                                    <button
                                        onClick={efetivarSelecionados}
                                        disabled={selecionados.length === 0 || efetivando}
                                        className="px-6 py-2 bg-sia-sucesso hover:bg-sia-sucesso text-sia-branco rounded-lg font-bold transition-colors disabled:text-sia-desativado disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                                    >
                                        {efetivando ? "Processando..." : `Confirmar Selecionados (${selecionados.length})`}
                                    </button>
                                </div>

                                {pendentes.length === 0 ? (
                                    <div className="p-10 text-center bg-sia-nevoa rounded-xl border border-dashed border-sia-linha">
                                        <p className="text-sia-texto-sec">Não há inscrições pendentes.</p>
                                    </div>
                                ) : (
                                    <div className="border border-sia-linha rounded-xl">
                                        <table className="block w-full text-left sm:table">
                                            <thead className="sr-only bg-sia-nevoa border-b border-sia-linha text-sm text-sia-texto-sec uppercase sm:not-sr-only sm:table-header-group">
                                                <tr>
                                                    <th className="px-4 py-3 w-10 text-center"> <Users size={16} className="mx-auto" /> </th>
                                                    <th className="px-4 py-3 font-semibold">Nome</th>
                                                    <th className="px-4 py-3 font-semibold">Contato</th>
                                                    <th className="px-6 py-3 font-semibold">Idade / Nasc</th>
                                                </tr>
                                            </thead>
                                            <tbody className="block divide-y divide-sia-linha sm:table-row-group">
                                                {pendentes.map((alpinista) => (
                                                    <tr key={alpinista.id} className="grid grid-cols-[auto_minmax(0,1fr)] items-center hover:bg-sia-suave transition-colors cursor-pointer sm:table-row" onClick={() => toggleSelecao(alpinista.id)}>
                                                        <td className="px-4 py-4 text-center sm:table-cell">
                                                            <input 
                                                                type="checkbox"
                                                                checked={selecionados.includes(alpinista.id)}
                                                                onChange={() => toggleSelecao(alpinista.id)}
                                                                className="w-5 h-5 text-sia-sucesso rounded border-sia-linha focus:ring-sia-acao cursor-pointer"
                                                                onClick={ (e) => e.stopPropagation() }
                                                            />
                                                        </td>
                                                        <td className="min-w-0 px-4 py-4 sm:table-cell font-medium text-sia-tinta"><span aria-hidden="true" className="mr-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-sia-suave text-sm font-bold text-sia-acao-forte">{alpinista.nome.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span>{alpinista.nome}</td>
                                                        <td className="col-span-2 block px-4 py-2 sm:table-cell sm:py-4 text-sm text-sia-texto-sec">
                                                            <span className="font-semibold sm:hidden">Contato: </span>{alpinista.telefone} <br />
                                                            <span className="text-xs text-sia-texto-sec">{alpinista.email}</span>
                                                        </td>
                                                        <td className="col-span-2 block px-4 py-2 sm:table-cell sm:py-4 text-sm text-sia-texto-sec">
                                                            <span className="font-semibold sm:hidden">Idade / Nasc: </span>{alpinista.dataNascimento || "-"}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                                {temMaisPendentes && (
                                    <div className="mt-4 flex justify-center">
                                        <button
                                            type="button"
                                            onClick={() => buscarPendentes(paginaPendentes + 1, true)}
                                            disabled={carregandoMaisPendentes}
                                            className="px-4 py-2 text-sm font-semibold border border-sia-linha rounded-lg disabled:text-sia-desativado"
                                        >
                                            {carregandoMaisPendentes ? "Carregando..." : "Carregar mais pendentes"}
                                        </button>
                                    </div>
                                )}
                            </>
                        )}

                        {modoLista === "confirmados" && (
                            <div className="animate-in fade-in duration-300">
                                <div className="flex justify-end mb-4">
                                    <button 
                                        onClick={removerSelecionados}
                                        disabled={selecionados.length === 0 || efetivando}
                                        className="px-6 py-2 bg-sia-vermelho-texto hover:bg-sia-vermelho-forte text-sia-branco rounded-lg font-bold transition-colors disabled:text-sia-desativado disabled:cursor-not-allowed flex items-center gap-2 shadow-sm"
                                    >
                                        {efetivando ? "Processando..." : `Remover Selecionados (${selecionados.length})`}
                                    </button>
                                </div>

                                {confirmados.length === 0 ? (
                                    <div className="p-10 text-center bg-sia-nevoa rounded-xl border border-dashed border-sia-linha">
                                        <p className="text-sia-texto-sec">Nenhum alpinista pré-selecionado para este encontro ainda.</p>
                                    </div>
                                ) : (
                                    <ConfirmedAlpinistasTable people={confirmados} selected={selecionados} toggle={toggleSelecao} />
                                )}
                            </div>
                        )}
                        </div>
                    </section>
                </div>
            )}
        />
    )}
