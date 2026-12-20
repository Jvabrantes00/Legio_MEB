"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { keepFocusInsideDialog } from "../../lib/dialog-focus";

type DialogProps = { aberto: boolean; titulo: string; aoFechar: () => void; ocupado?: boolean; children: ReactNode };
export function Dialog({ aberto, titulo, aoFechar, ocupado = false, children }: DialogProps) {
  const id = useId();
  const dialogo = useRef<HTMLDivElement>(null);
  const atual = useRef({ aoFechar, ocupado });
  useEffect(() => {
    atual.current = { aoFechar, ocupado };
  }, [aoFechar, ocupado]);
  useEffect(() => {
    if (!aberto) return;
    const anterior = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const elemento = dialogo.current;
    const primeiro = elemento?.querySelector<HTMLElement>('[data-foco-inicial]:not([disabled])')
      ?? elemento?.querySelector<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ?? elemento;
    primeiro?.focus();
    function teclado(event: KeyboardEvent) {
      if (event.key === "Escape" && !atual.current.ocupado) { event.preventDefault(); atual.current.aoFechar(); }
      keepFocusInsideDialog(event, elemento);
    }
    document.addEventListener("keydown", teclado);
    return () => { document.removeEventListener("keydown", teclado); anterior?.focus(); };
  }, [aberto]);
  if (!aberto) return null;
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
    <div aria-hidden="true" className="absolute inset-0 bg-sia-tinta opacity-40" />
    <div ref={dialogo} role="dialog" aria-modal="true" aria-labelledby={id} tabIndex={-1} className="relative w-full max-w-lg rounded-sia-card-g border border-sia-linha bg-sia-branco p-6 shadow-flutuante focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao">
      <div className="flex items-center justify-between gap-4"><h2 id={id} className="font-titulo text-sia-tinta">{titulo}</h2>
        <button type="button" aria-label="Fechar" disabled={ocupado} onClick={() => { if (!ocupado) aoFechar(); }} className="min-h-11 min-w-11 rounded-xl text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao">×</button></div>
      {children}
    </div>
  </div>;
}
