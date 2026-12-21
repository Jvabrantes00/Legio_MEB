"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SiaIcon } from "../../components/icons/SiaIcon";
import { Card } from "../../components/ui/Card";
import { EstadoTela } from "../../components/ui/EstadoTela";
import { useSiaSession } from "../../components/SiaSessionProvider";
import { canViewDashboard } from "../../lib/sia-capabilities";
import { dashboardCards, type DashboardStats } from "../../lib/dashboard-contract";
import { siaFetch } from "../../lib/sia-api";
import { readApiError } from "../../lib/form-api-error";

export default function Dashboard() {
  const { session, loading: sessionLoading, error: sessionError } = useSiaSession();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (sessionLoading || !canViewDashboard(session)) return;
    const controller = new AbortController();
    async function load() {
      try {
        const response = await siaFetch("/dashboard-stats/", { signal: controller.signal });
        if (!response.ok) throw new Error(await readApiError(response, "Não foi possível carregar o panorama do sistema."));
        const body: DashboardStats = await response.json();
        if (!controller.signal.aborted) setStats(body);
      } catch (failure) {
        if (!controller.signal.aborted) setError(
          failure instanceof Error ? failure.message : "Panorama indisponível.",
        );
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void load();
    return () => controller.abort();
  }, [sessionLoading, session]);

  if (sessionLoading) return <EstadoTela tipo="carregando" titulo="Carregando sessão..." />;
  if (sessionError) return <EstadoTela tipo="erro" titulo={sessionError} />;
  if (!canViewDashboard(session)) return <EstadoTela tipo="sem-permissao" titulo="Seu papel não permite acessar o dashboard. Use os módulos disponíveis no menu." />;
  if (loading) return <EstadoTela tipo="carregando" titulo="Carregando panorama do sistema..." />;
  if (error || !stats) return <EstadoTela tipo="erro" titulo={error || "Panorama indisponível."} />;

  const cards = dashboardCards(stats);
  const nextEncounter = stats.proximosEncontros?.[0];

  return <div className="min-w-0 space-y-6 pb-28 md:pb-0">
    <div>
      <h1 className="break-words text-3xl font-bold text-sia-tinta">Bem-vindo, {stats.usuarioLogado}!</h1>
      <p className="mt-1 text-sia-texto-sec">Panorama baseado nos dados agregados do servidor.</p>
    </div>

    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => <Card key={card.label} className="min-w-0 p-5">
        <div className="mb-3 flex items-center gap-3 text-sia-acao"><SiaIcon name={card.label === "Fichas pendentes" ? "ficha" : "alpinistas"} /><p className="text-sm font-medium text-sia-texto-sec">{card.label}</p></div>
        <p className="text-2xl font-bold text-sia-tinta">{card.value}</p>
      </Card>)}
      <Card className="min-w-0 p-5">
        <div className="mb-3 flex items-center gap-3 text-sia-acao"><SiaIcon name="calendario" /><p className="text-sm font-medium text-sia-texto-sec">Próximo Encontro</p></div>
        <p className="break-words text-xl font-bold text-sia-tinta">{nextEncounter?.nome || "Nenhum encontro futuro"}</p>
        {nextEncounter && <p className="mt-1 text-sm text-sia-texto-sec">{nextEncounter.data}</p>}
      </Card>
    </div>

    <Card className="p-5">
      <h2 className="mb-3 text-lg font-bold text-sia-tinta">Consultar módulos</h2>
      <div className="flex flex-wrap gap-x-4">
        <Link href="/alpinistas" className="inline-flex min-h-11 items-center text-sia-acao hover:underline">Alpinistas</Link>
        <Link href="/encontros" className="inline-flex min-h-11 items-center text-sia-acao hover:underline">Encontros</Link>
        <Link href="/calendario" className="inline-flex min-h-11 items-center text-sia-acao hover:underline">Calendário</Link>
      </div>
    </Card>
  </div>;
}
