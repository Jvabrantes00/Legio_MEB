"use client";

// ============================================================================
// IMPORTAÇÕES
// ============================================================================
import { useState, useEffect } from "react";
import { AlpinistaList } from "../../../components/AlpinistaList";
import { AlpinistaFormDialog } from "../../../components/AlpinistaFormDialog";
import { AlpinistaRecordDialog } from "../../../components/AlpinistaRecordDialog";
import { AlpinistaHistoryDialog } from "../../../components/AlpinistaHistoryDialog";
import { AlpinistaDeleteDialog } from "../../../components/AlpinistaDeleteDialog";
import { siaFetch } from "../../../lib/sia-api";
import {
    buildAlpinistaCreatePayload,
    buildAlpinistaUpdatePayload,
    buildPaginatedPath,
    type AlpinistaFormValues,
    type DadosRevelados,
    type SacramentValue,
} from "../../../lib/integration-contracts";
import { errorMessage, readApiError, readDrfFormError } from "../../../lib/form-api-error";
import { useSiaSession } from "../../../components/SiaSessionProvider";
import { canManageAlpinistas, canViewAlpinistas } from "../../../lib/sia-capabilities";
import { isAlpinistaFull, type AlpinistaFull, type AlpinistaProfile } from "../../../lib/sia-profile-contracts";

const EMPTY_ALPINISTA_FORM: AlpinistaFormValues = {
    nome: '', email: '', telefone: '', cpf: '', dataNascimento: '',
    endereco: '', nomePai: '', telefonePai: '', nomeMae: '',
    telefoneMae: '', restricaoSaude: '', medicacao: '', conheciaEscalada: '',
    grupo: '', status: 'pendente', is_neurodivergente: false,
    tipo_neurodivergente: '', batizado: '', primeira_comunhao: '', crismado: '',
};

function sacramentFromApi(value: boolean | null): SacramentValue {
    return value === null ? '' : String(value) as SacramentValue;
}

export default function AlpinistasPage() {
    const { session, loading: sessionLoading, error: sessionError } = useSiaSession();
    const canManage = canManageAlpinistas(session);

    // ============================================================================
    // ESTADOS GERAIS E FILTROS DA LISTA
    // ============================================================================

    const [alpinistas, setAlpinistas] = useState<AlpinistaProfile[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [nextPageUrl, setNextPageUrl] = useState<string | null>(null);
    const [prevPageUrl, setPrevPageUrl] = useState<string | null>(null);
    const [totalAlpinistas, setTotalAlpinistas] = useState(0);

    // FILTROS
    const [buscaResultado, setBuscaResultado] = useState("");
    const [busca, setBusca] = useState(""); // Filtro de Texto (Nome, Email, Tel)
    const [filtroStatus, setFiltroStatus] = useState("TODOS"); // NOVO: Filtro Avançado de Status
    const [filtroOrdem, setFiltroOrdem] = useState("A-Z")

    // ============================================================================
    // ESTADO: CONTROLE DO MENU DROPDOWN (TRÊS PONTINHOS)
    // ============================================================================
    const [menuAberto, setMenuAberto] = useState<number | null>(null);

    // ============================================================================
    // ESTADOS DO MODAL DE FORMULÁRIO (CREATE E UPDATE)
    // ============================================================================
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [idEdicao, setIdEdicao] = useState<number | null>(null);
    const [cpfMascarado, setCpfMascarado] = useState<string | null>(null);
    const [formData, setFormData] = useState<AlpinistaFormValues>(EMPTY_ALPINISTA_FORM);

    // ============================================================================
    // ESTADOS DA FICHA DETALHADA (READ) E EXCLUSÃO (DELETE)
    // ============================================================================
    const [isFichaOpen, setIsFichaOpen] = useState(false);
    const [alpinistaSelecionado, setAlpinistaSelecionado] = useState<AlpinistaProfile | null>(null);

    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [alpinistaParaDeletar, setAlpinistaParaDeletar] = useState<AlpinistaFull | null>(null);
    const [deletando, setDeletando] = useState(false);

    const [isHistoricoGeralOpen, setIsHistoricoGeralOpen] = useState(false);
    const [abaHistorico, setAbaHistorico] = useState<'encontros' | 'equipe' | 'eventos'>('encontros');

    // ============================================================================
    // INTEGRAÇÃO COM A API (DEBOUCE)
    // ============================================================================
    const buscarAlpinistas = async (
        url: string = buildPaginatedPath("/alpinistas/", {}, 1),
    ) => {
        try {
            setCarregando(true);
            setErro("");
            const resposta = await siaFetch(url);

            if (!resposta.ok) throw new Error(await readApiError(resposta, "Não foi possível carregar a lista de alpinistas."));

            const dados = await resposta.json();
            setBuscaResultado(new URLSearchParams(url.split("?")[1] || "").get("search") || "");
            setAlpinistas(dados.results || []);
            setNextPageUrl(dados.next || null);
            setPrevPageUrl(dados.previous || null);

            setTotalAlpinistas(dados.count || 0);

        } catch (error: unknown) {
            setErro(errorMessage(error, "Não foi possível carregar a lista de alpinistas."));
        } finally {
            setCarregando(false);
        }
    };

    useEffect(()=> {
        if (sessionLoading || !canViewAlpinistas(session)) return;
        const timer = setTimeout(() => {
            const url = buildPaginatedPath(
                "/alpinistas/",
                { search: busca.trim() },
                1,
            );

            buscarAlpinistas(url);
        }, 500);
        return () => clearTimeout(timer);
    }, [busca, sessionLoading, session]);

    const irParaPrimeiraPagina = () => {
        const url = buildPaginatedPath(
            "/alpinistas/",
            { search: busca.trim() },
            1,
        );
        buscarAlpinistas(url);
    }

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const target = e.target as HTMLInputElement;
        const { name, value, type, checked } = target;
        setFormData(prev => ({ ...prev,
            [name]: type === 'checkbox' ? checked : value }));
    };

    const salvarAlpinista = async (e: React.FormEvent, valores: AlpinistaFormValues, revelados: DadosRevelados) => {
        e.preventDefault();
        setSalvando(true);

        try {
            const payload = idEdicao
                ? buildAlpinistaUpdatePayload(valores, revelados)
                : buildAlpinistaCreatePayload(valores);

            const url = idEdicao
                ? `/alpinistas/${idEdicao}/`
                : "/alpinistas/";

            const metodo = idEdicao ? "PATCH" : "POST";

            const resposta = await siaFetch(url, {
                method: metodo,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!resposta.ok) {
                throw new Error(await readDrfFormError(
                    resposta,
                    "Erro ao salvar. Verifique os dados e tente novamente.",
                ));
            }

            setIsModalOpen(false);
            buscarAlpinistas(buildPaginatedPath("/alpinistas/", { search: busca.trim() }, 1));

        } catch (error: unknown) {
            alert(errorMessage(error, "Não foi possível salvar o alpinista."));
        } finally {
            setSalvando(false);
        }
    };

    const executarDelecao = async () => {
        if (!alpinistaParaDeletar) return;
        setDeletando(true);

        try {
            const resposta = await siaFetch(`/alpinistas/${alpinistaParaDeletar.id}/`, {
                method: "DELETE"
            });

            if (!resposta.ok) throw new Error(await readApiError(resposta, "Não foi possível excluir o alpinista."));

            setIsDeleteModalOpen(false);
            setAlpinistaParaDeletar(null);

            const url = buildPaginatedPath(
                "/alpinistas/",
                { search: busca.trim() },
                1,
            );
            buscarAlpinistas(url);

        } catch (error: unknown) {
            alert(errorMessage(error, "Não foi possível excluir o alpinista."));
        } finally {
            setDeletando(false);
        }
    };

    // ============================================================================
    // CONTROLES DE ABERTURA DE MODAIS E MENUS
    // ============================================================================
    const alternarMenu = (e: React.MouseEvent, id: number) => {
        e.stopPropagation();
        setMenuAberto(prev => (prev === id ? null : id));
    };

    const abrirModalNovo = () => {
        setIdEdicao(null);
        setCpfMascarado(null);
        setFormData({ ...EMPTY_ALPINISTA_FORM });
        setIsModalOpen(true);
    };

    const abrirModalEdicao = (alpinista: AlpinistaFull) => {
        setIdEdicao(alpinista.id);
        setCpfMascarado(alpinista.cpf);
        setFormData({
            ...EMPTY_ALPINISTA_FORM,
            nome: alpinista.nome, email: alpinista.email, telefone: alpinista.telefone,
            dataNascimento: alpinista.dataNascimento ?? '',
            endereco: alpinista.endereco ?? '', nomePai: alpinista.nomePai ?? '',
            telefonePai: alpinista.telefonePai ?? '', nomeMae: alpinista.nomeMae ?? '',
            telefoneMae: alpinista.telefoneMae ?? '',
            conheciaEscalada: alpinista.conheciaEscalada ?? '',
            grupo: alpinista.grupo ?? '', status: alpinista.status,
            batizado: sacramentFromApi(alpinista.batizado),
            primeira_comunhao: sacramentFromApi(alpinista.primeira_comunhao),
            crismado: sacramentFromApi(alpinista.crismado),
        });

        setIsFichaOpen(false);
        setMenuAberto(null);
        setIsModalOpen(true);
    };

    const abrirFicha = (alpinista: AlpinistaProfile) => {
        setAlpinistaSelecionado(alpinista);
        setIsFichaOpen(true);
    };

    const confirmarDelecao = (alpinista: AlpinistaFull) => {
        setAlpinistaParaDeletar(alpinista);
        setMenuAberto(null);
        setIsDeleteModalOpen(true);
    };

    const alpinistasFiltrados = alpinistas
        .filter((alpinista) => {
            return filtroStatus === "TODOS" ||
                (isAlpinistaFull(alpinista) && alpinista.status === filtroStatus);
    })
        .sort((a,b) =>{
            if (filtroOrdem === "A-Z") {
                return a.nome.localeCompare(b.nome);
            } else if (filtroOrdem === "Z-A") {
                return b.nome.localeCompare(a.nome);
            }
            return 0;
        });


    const selectedFull = alpinistaSelecionado && isAlpinistaFull(alpinistaSelecionado)
        ? alpinistaSelecionado : null;
    const encontrosSeguros = selectedFull?.encontros_realizados || [];
    const equipesSeguras = selectedFull?.historico_equipes || [];
    const eventosSeguros = selectedFull?.historico_eventos || [];

    if (sessionLoading) return <p className="p-10 text-sia-texto-sec">Carregando sessão...</p>;
    if (sessionError) return <p className="p-10 text-sia-vermelho-texto">{sessionError}</p>;
    if (!canViewAlpinistas(session)) return <p className="p-10 text-sia-texto-sec">Seu papel não permite acessar Alpinistas.</p>;

    // ============================================================================
    // RENDERIZAÇÃO DA INTERFACE (JSX / HTML)
    // ============================================================================
    return (
        <div className="space-y-6 relative">

            <AlpinistaList canManage={canManage} abrirModalNovo={abrirModalNovo} busca={busca} buscaResultado={buscaResultado} setBusca={setBusca} filtroStatus={filtroStatus} setFiltroStatus={setFiltroStatus} filtroOrdem={filtroOrdem} setFiltroOrdem={setFiltroOrdem} menuAberto={menuAberto} setMenuAberto={setMenuAberto} carregando={carregando} erro={erro} alpinistas={alpinistas} alpinistasFiltrados={alpinistasFiltrados} abrirFicha={abrirFicha} alternarMenu={alternarMenu} abrirModalEdicao={abrirModalEdicao} confirmarDelecao={confirmarDelecao} totalAlpinistas={totalAlpinistas} prevPageUrl={prevPageUrl} nextPageUrl={nextPageUrl} irParaPrimeiraPagina={irParaPrimeiraPagina} buscarAlpinistas={buscarAlpinistas} />
            {isModalOpen && <AlpinistaFormDialog key={idEdicao ?? "novo"} cpfMascarado={cpfMascarado} canManage={canManage} isModalOpen={isModalOpen} setIsModalOpen={setIsModalOpen} idEdicao={idEdicao} salvarAlpinista={salvarAlpinista} formData={formData} handleChange={handleChange} salvando={salvando} />}
            <AlpinistaRecordDialog isFichaOpen={isFichaOpen} alpinistaSelecionado={alpinistaSelecionado} selectedFull={selectedFull} canManage={canManage} abrirModalEdicao={abrirModalEdicao} setIsFichaOpen={setIsFichaOpen} setAbaHistorico={setAbaHistorico} setIsHistoricoGeralOpen={setIsHistoricoGeralOpen} />
            <AlpinistaHistoryDialog isHistoricoGeralOpen={isHistoricoGeralOpen} selectedFull={selectedFull} setIsHistoricoGeralOpen={setIsHistoricoGeralOpen} abaHistorico={abaHistorico} setAbaHistorico={setAbaHistorico} encontrosSeguros={encontrosSeguros} equipesSeguras={equipesSeguras} eventosSeguros={eventosSeguros} />
            <AlpinistaDeleteDialog canManage={canManage} isDeleteModalOpen={isDeleteModalOpen} alpinistaParaDeletar={alpinistaParaDeletar} setIsDeleteModalOpen={setIsDeleteModalOpen} setAlpinistaParaDeletar={setAlpinistaParaDeletar} deletando={deletando} executarDelecao={executarDelecao} />

        </div>
    );
}
