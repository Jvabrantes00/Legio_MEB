"use client";

import { LoaderCircle } from "lucide-react";
import type { ButtonHTMLAttributes } from "react";

type Variante = "primario" | "secundario" | "discreto" | "solicitar-destrutivo" | "confirmar-destrutivo";
type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & { variante?: Variante; carregando?: boolean };

const variantes: Record<Variante, string> = {
  primario: "bg-sia-acao text-sia-branco hover:bg-sia-acao-forte active:bg-sia-acao-forte",
  secundario: "border border-sia-linha bg-sia-branco text-sia-tinta hover:bg-sia-suave",
  discreto: "text-sia-acao hover:bg-sia-suave",
  "solicitar-destrutivo": "border border-sia-vermelho bg-sia-branco text-sia-vermelho-texto hover:bg-sia-recusado-fundo",
  "confirmar-destrutivo": "bg-sia-vermelho-texto text-sia-branco hover:bg-sia-vermelho-forte active:bg-sia-vermelho-forte",
};

export function Button({ variante = "primario", carregando = false, disabled, type = "button", className = "", children, onClick, ...props }: ButtonProps) {
  return <button {...props} type={type} disabled={disabled || carregando} aria-busy={carregando || undefined}
    onClick={carregando ? undefined : onClick}
    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao active:translate-y-px ${variantes[variante]} ${disabled && !carregando ? "disabled:bg-sia-desativado disabled:text-sia-branco" : ""} ${className}`}>
    {carregando && <LoaderCircle aria-hidden="true" className="h-5 w-5 animate-spin motion-reduce:animate-none" />}{children}
  </button>;
}
