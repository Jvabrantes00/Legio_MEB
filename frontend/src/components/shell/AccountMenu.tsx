"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import toast from "react-hot-toast";
import { authMutation } from "../../lib/sia-api";
import { errorMessage, readApiError } from "../../lib/form-api-error";
import { useSiaSession } from "../SiaSessionProvider";

export function AccountMenu() {
  const { session } = useSiaSession();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setOpen(false); button.current?.focus(); }
    };
    const outside = (event: MouseEvent) => {
      if (!container.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", keydown);
    document.addEventListener("mousedown", outside);
    return () => { document.removeEventListener("keydown", keydown); document.removeEventListener("mousedown", outside); };
  }, [open]);
  async function logout() {
    try {
      const response = await authMutation("/api/auth/logout");
      if (!response.ok) { toast.error(await readApiError(response, "Não foi possível encerrar a sessão.")); return; }
      router.push("/login");
      router.refresh();
    } catch (error: unknown) {
      toast.error(errorMessage(error, "Não foi possível encerrar a sessão."));
    }
  }
  return <div ref={container} className="relative">
    <button ref={button} type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="min-h-11 min-w-11 rounded-lg px-3 text-sia-tinta hover:bg-sia-suave focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao">Conta</button>
    {open && <div className="absolute right-0 top-full z-30 min-w-44 rounded-lg border border-sia-linha bg-sia-branco p-2 shadow-lg">
      {session?.username && <p className="px-3 py-2 text-sm text-sia-tinta">{session.username}</p>}
      <button type="button" onClick={logout} className="flex min-h-11 w-full items-center gap-2 rounded-lg px-3 text-sia-tinta hover:bg-sia-suave focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"><LogOut size={20} aria-hidden="true" />Sair</button>
    </div>}
  </div>;
}
