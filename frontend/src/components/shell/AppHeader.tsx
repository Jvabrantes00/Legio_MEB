"use client";

import Link from "next/link";
import { siaNavigation } from "../../lib/sia-navigation";
import { SiaSimbolo } from "../brand/SiaSimbolo";
import { useSiaSession } from "../SiaSessionProvider";
import { AccountMenu } from "./AccountMenu";
import { ModuleNav } from "./ModuleNav";

export function AppHeader() {
  const { session, loading, error } = useSiaSession();
  return <header className="border-b border-sia-linha bg-sia-branco">
    <div className="mx-auto flex w-full max-w-[1360px] items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
      <Link href="/" className="flex min-h-11 items-center gap-2 rounded-lg text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"><SiaSimbolo tamanho={32} /><span className="font-bold">SIA</span></Link>
      <ModuleNav />
      <AccountMenu />
    </div>
    {!loading && !error && siaNavigation(session).length === 0 && <p className="mx-auto max-w-[1360px] px-4 pb-3 text-sm text-sia-tinta">Nenhum módulo disponível para seu papel.</p>}
  </header>;
}
