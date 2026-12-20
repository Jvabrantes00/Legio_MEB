"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siaNavigation } from "../../lib/sia-navigation";
import { useSiaSession } from "../SiaSessionProvider";
import { SiaIcon } from "../icons/SiaIcon";

const icons = { "/": "inicio", "/alpinistas": "alpinistas", "/encontros": "encontros", "/calendario": "calendario" } as const;

export function ModuleNav() {
  const { session } = useSiaSession();
  const pathname = usePathname();
  return <nav aria-label="Navegação principal" className="hidden items-center gap-1 md:flex">
    {siaNavigation(session).map((item) => {
      const ativo = item.rota === "/" ? pathname === "/" : pathname.startsWith(item.rota);
      return <Link key={item.rota} href={item.rota} aria-current={ativo ? "page" : undefined}
        className={`flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao ${ativo ? "bg-sia-suave text-sia-tinta" : "text-sia-tinta hover:bg-sia-suave"}`}>
        <SiaIcon name={icons[item.rota]} ativo={ativo} /><span>{item.nome}</span>
      </Link>;
    })}
  </nav>;
}
