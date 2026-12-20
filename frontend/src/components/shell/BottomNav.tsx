"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { siaNavigation } from "../../lib/sia-navigation";
import { useSiaSession } from "../SiaSessionProvider";
import { SiaIcon } from "../icons/SiaIcon";

const icons = { "/": "inicio", "/alpinistas": "alpinistas", "/encontros": "encontros", "/calendario": "calendario" } as const;

export function BottomNav() {
  const { session } = useSiaSession();
  const pathname = usePathname();
  const items = siaNavigation(session);
  if (!items.length) return null;
  return <nav aria-label="Navegação inferior" className="fixed inset-x-0 bottom-0 z-30 flex border-t border-sia-linha bg-sia-branco pb-[env(safe-area-inset-bottom)] md:hidden">
    {items.map((item) => {
      const ativo = item.rota === "/" ? pathname === "/" : pathname.startsWith(item.rota);
      return <Link key={item.rota} href={item.rota} aria-current={ativo ? "page" : undefined}
        className={`flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao ${ativo ? "bg-sia-suave text-sia-tinta" : "text-sia-tinta hover:bg-sia-suave"}`}>
        <SiaIcon name={icons[item.rota]} ativo={ativo} /><span>{item.nome}</span>
      </Link>;
    })}
  </nav>;
}
