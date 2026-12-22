"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { SiaIcon } from "../../../components/icons/SiaIcon";
import { siaFetch } from "../../../lib/sia-api";
import {
  buildPaginatedPath,
  paginationControls,
  type PaginatedResponse,
} from "../../../lib/integration-contracts";
import {
  buildEncontroCreatePayload,
  ENCONTRO_STATUS_CHOICES,
  ENCONTRO_TIPO_CHOICES,
  type EncontroFormValues,
} from "../../../lib/encontro-form-contract";
import { errorMessage, readApiError } from "../../../lib/form-api-error";
import { useSiaSession } from "../../../components/SiaSessionProvider";
import { canManageEncontros, canViewEncontros } from "../../../lib/sia-capabilities";
import { isEncontroFull, type EncontroProfile } from "../../../lib/sia-profile-contracts";

const MAPA_STATUS: Record<string, string> = Object.fromEntries(
  ENCONTRO_STATUS_CHOICES.map(({ value, label }) => [value, label]),
);

const INITIAL_ENCONTRO_FORM: EncontroFormValues = {
  encontro: "",
  tipo: "Escalada",
  data_referencia: "",
  data_exato: "",
  local: "Nova Betânia",
  status: "em_agendamento",
};

export default function Encontros() {
  const { session, loading: sessionLoading, error: sessionError } = useSiaSession();
  const canManage = canManageEncontros(session);

  const [encontros, setEncontros] = useState<EncontroProfile[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalEncontros, setTotalEncontros] = useState(0);
  const [temPaginaAnterior, setTemPaginaAnterior] = useState(false);
  const [temProximaPagina, setTemProximaPagina] = useState(false);
  const [ordemMaisRecente, setOrdemMaisRecente] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [formData, setFormData] = useState<EncontroFormValues>(INITIAL_ENCONTRO_FORM);

  const carregarEncontros = useCallback(async (pagina: number) => {
    try {
      const resposta = await siaFetch(buildPaginatedPath("/encontros/", {}, pagina), {
        method: "GET",
      });

      if (resposta.ok) {
        const dados: PaginatedResponse<EncontroProfile> = await resposta.json();
        const controls = paginationControls(dados);
        setEncontros(dados.results);
        setTotalEncontros(controls.total);
        setTemPaginaAnterior(controls.hasPrevious);
        setTemProximaPagina(controls.hasNext);
        setPaginaAtual(pagina);
      } else {
        toast.error(await readApiError(resposta, "Falha ao buscar os encontros do servidor."));
      }
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Erro de conexão com o servidor."));
    } finally {
      setCarregando(false);
    }
  }, []);

  useEffect(() => {
    if (sessionLoading || !canViewEncontros(session)) return;
    const timer = window.setTimeout(() => void carregarEncontros(1), 0);
    return () => window.clearTimeout(timer);
  }, [carregarEncontros, sessionLoading, session]);

  const mudarPagina = (pagina: number) => {
    if (pagina < 1 || carregando) return;
    setCarregando(true);
    carregarEncontros(pagina);
  };

  const encontrosOrdenados = [...encontros].sort((a, b) => {
    const dataA = new Date(a.data_referencia).getTime();
    const dataB = new Date(b.data_referencia).getTime();
    return ordemMaisRecente ? dataB - dataA : dataA - dataB;
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  // Prepara a tela para um NOVO cadastro
  const abrirModalNovo = () => {
    setFormData({ ...INITIAL_ENCONTRO_FORM });
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);

    try {
      const resposta = await siaFetch("/encontros/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(buildEncontroCreatePayload(formData)),
      });

      if (resposta.ok) {
        setIsModalOpen(false); // Fecha a janelinha
        setPaginaAtual(1);
        carregarEncontros(1);   // Atualiza a tabela com os novos dados

        // Mensagem dinâmica: avisa se criou ou se atualizou
        toast.success("Encontro agendado com sucesso!");
      } else {
        toast.error(await readApiError(resposta, "Não foi possível salvar o encontro."));
      }
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Erro ao tentar conectar com o servidor."));
    } finally {
      setSalvando(false);
    }
  };

  const deletarEncontro = async (id: number) => {
    if (!canManage) return;
    if (!window.confirm("Tem certeza que deseja excluir este encontro definitivamente?")) return;

    try {
      const resposta = await siaFetch(`/encontros/${id}/`, {
        method: "DELETE",
      });

      if (resposta.ok) {
        toast.success("Encontro excluído com sucesso!");
        const paginaDestino = encontros.length === 1 && paginaAtual > 1
          ? paginaAtual - 1
          : paginaAtual;
        carregarEncontros(paginaDestino); // Evita permanecer em uma página vazia
      } else {
        toast.error(await readApiError(resposta, "Erro ao excluir encontro."));
      }
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Erro de conexão."));
    }
  };

  if (sessionLoading) return <p className="p-10 text-sia-texto-sec">Carregando sessão...</p>;
  if (sessionError) return <p className="p-10 text-sia-vermelho-texto">{sessionError}</p>;
  if (!canViewEncontros(session)) return <p className="p-10 text-sia-texto-sec">Seu papel não permite acessar Encontros.</p>;

  return (
    <div className="space-y-6 relative">

      {/* CABEÇALHO DA PÁGINA */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-sia-branco p-6 rounded-sia-card border border-sia-linha">
        <div>
          <h1 className="text-3xl font-bold text-sia-tinta">Encontros</h1>
          <p className="text-sia-texto-sec mt-1">{canManage ? "Gerencie" : "Consulte"} os encontros do Movimento Escalada</p>
        </div>
        {canManage && <button
          onClick={abrirModalNovo}
          className="min-h-11 bg-sia-acao hover:bg-sia-acao-forte text-sia-branco px-5 py-2.5 rounded-xl font-medium transition-colors"
        >
          + Novo Encontro
        </button>}
      </div>

      {carregando ? (
        <p className="p-10 text-center text-sia-texto-sec font-medium">Carregando encontros...</p>
      ) : (
        <div className="bg-sia-branco rounded-sia-card border border-sia-linha overflow-hidden">

          {encontros.length === 0 ? (
            <div className="p-10 text-center text-sia-texto-sec">
              Nenhum encontro cadastrado.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-sia-nevoa border-b border-sia-linha text-sm text-sia-texto-sec uppercase tracking-wider">
                    <th className="px-4 py-4 font-medium">Encontro</th>

                    <th
                      className="px-4 py-4 font-medium cursor-pointer hover:text-sia-acao transition-colors flex items-center gap-1"
                      onClick={() => setOrdemMaisRecente(!ordemMaisRecente)}
                      title="Clique para inverter a ordem"
                    >
                      Data (Referência) {ordemMaisRecente ? "↓" : "↑"}
                    </th>

                    <th className="px-4 py-4 font-medium">Tipo</th>
                    {canManage && <th className="px-4 py-4 font-medium">Data do Encontro</th>}
                    {canManage && <th className="px-4 py-4 font-medium">Status</th>}
                    <th className="px-4 py-4 font-medium text-right">{canManage ? "Ações" : "Resumo"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sia-linha">

                  {encontrosOrdenados.map((encontro) => (
                    <tr key={encontro.id} className="hover:bg-sia-nevoa transition-colors">
                      <td className="px-4 py-4 font-medium text-sia-tinta">{encontro.encontro}</td>

                      <td className="px-4 py-4 text-sia-texto-sec text-sm">
                        {new Date(encontro.data_referencia).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}
                      </td>

                      <td className="px-4 py-4 text-sia-texto-sec">{encontro.tipo}</td>
                      {canManage && isEncontroFull(encontro) && <td className="px-4 py-4 text-sia-texto-sec">{encontro.data_exato}</td>}

                      {canManage && isEncontroFull(encontro) && <td className="px-4 py-4">
                        <span className={`px-3 py-1 rounded-full text-sm font-medium ${encontro.status === "agendado" ? "bg-sia-sucesso-fundo text-sia-sucesso" : "bg-sia-suave text-sia-acao-forte"}`}>
                          {MAPA_STATUS[encontro.status] || encontro.status}
                        </span>
                      </td>}

                      <td className="px-4 py-4 flex gap-3 justify-end items-center">
                        <Link
                          href={`/encontros/${encontro.id}`}
                          className="flex min-h-11 items-center gap-1 px-4 py-2 border border-sia-linha bg-sia-branco hover:bg-sia-suave text-sia-tinta rounded-xl text-sm font-semibold transition-colors"
                        >
                          {canManage ? <SiaIcon name="ajustes" className="h-4 w-4" /> : null} {canManage ? "Gerenciar" : "Ver resumo"}
                        </Link>

                        {canManage && <button
                          onClick={() => deletarEncontro(encontro.id)}
                          className="p-2 text-sia-texto-sec hover:text-sia-vermelho-texto hover:bg-sia-recusado-fundo rounded-lg transition-colors"
                          title="Excluir Encontro"
                        >
                          < Trash2 size={20} />
                        </button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="flex flex-wrap gap-3 items-center justify-between border-t border-sia-linha px-6 py-4">
            <p className="text-sm text-sia-texto-sec">
              Página {paginaAtual} · {totalEncontros} encontro(s) no total
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => mudarPagina(paginaAtual - 1)}
                disabled={!temPaginaAnterior || carregando}
                className="min-h-11 px-4 py-2 text-sm font-medium border border-sia-linha rounded-xl text-sia-tinta disabled:bg-sia-desativado"
              >
                Anterior
              </button>
              <button
                type="button"
                onClick={() => mudarPagina(paginaAtual + 1)}
                disabled={!temProximaPagina || carregando}
                className="min-h-11 px-4 py-2 text-sm font-medium border border-sia-linha rounded-xl text-sia-tinta disabled:bg-sia-desativado"
              >
                Próxima
              </button>
            </div>
          </div>
        </div>
      )}


      {canManage && isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="pointer-events-none absolute inset-0 bg-sia-tinta opacity-50" />
          <div className="relative bg-sia-branco rounded-xl p-8 w-full max-w-md shadow-flutuante">
            <h2 className="text-2xl font-bold mb-6 text-sia-tinta">Novo Encontro</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-sia-tinta mb-1">Nome do Encontro</label>
                <input
                  type="text"
                  name="encontro"
                  required
                  value={formData.encontro}
                  onChange={handleInputChange}
                  className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2 focus:ring-2 focus:ring-sia-acao focus:border-sia-acao"
                  placeholder="Ex: Encontro XXXXXXX"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-sia-tinta mb-1">Tipo do Encontro</label>
                  <select
                    name="tipo"
                    value={formData.tipo}
                    onChange={handleInputChange}
                    className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2"
                  >
                    {ENCONTRO_TIPO_CHOICES.map(({ value, label }) => (
                      <option key={value} value={value}>{label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-sia-tinta mb-1">
                    Data de Início
                  </label>
                  <input
                    type="date"
                    name="data_referencia"
                    required
                    value={formData.data_referencia}
                    onChange={handleInputChange}
                    className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2 focus:ring-2 focus:ring-sia-acao focus:border-sia-acao transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-sia-tinta mb-1">
                    Dias do Encontro
                  </label>
                  <input
                    type="text"
                    name="data_exato"
                    required
                    value={formData.data_exato}
                    onChange={handleInputChange}
                    placeholder="Ex: 19, 24, 25 e 26 de Julho"
                    className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2 focus:ring-2 focus:ring-sia-acao focus:border-sia-acao transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-sia-tinta mb-1">Local</label>
                <input
                  type="text"
                  name="local"
                  required
                  value={formData.local}
                  onChange={handleInputChange}
                  className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2 focus:ring-2 focus:ring-sia-acao focus:border-sia-acao transition-all"
                />
              </div>

              {/* CAMPO STATUS (Seletor do tipo Dropdown) */}
              <div>
                <label className="block text-sm font-medium text-sia-tinta mb-1">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="min-h-11 w-full border border-sia-linha bg-sia-branco text-sia-tinta rounded-lg px-4 py-2 focus:ring-2 focus:ring-sia-acao focus:border-sia-acao transition-all"
                >
                  {ENCONTRO_STATUS_CHOICES.map(({ value, label }) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-3 mt-8">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="min-h-11 px-4 py-2 font-medium text-sia-tinta hover:bg-sia-suave rounded-lg transition-colors border border-sia-linha"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando}
                  className="min-h-11 px-6 py-2 bg-sia-acao hover:bg-sia-acao-forte text-sia-branco rounded-lg font-medium transition-colors disabled:bg-sia-desativado"
                >
                  {/* Se estiver salvando, muda o texto, senão mostra o texto normal */}
                  {salvando ? "Salvando..." : "Salvar Encontro"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
