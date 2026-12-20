"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Comum = { rotulo: string; ajuda?: string; erro?: string; icone?: ReactNode; acao?: ReactNode };
type FieldProps = Comum & (
  | ({ como?: "entrada" } & InputHTMLAttributes<HTMLInputElement>)
  | ({ como: "selecao" } & SelectHTMLAttributes<HTMLSelectElement>)
  | ({ como: "texto-longo" } & TextareaHTMLAttributes<HTMLTextAreaElement>)
);

export function Field(props: FieldProps) {
  const gerado = useId();
  const { rotulo, ajuda, erro, como, icone, acao, ...resto } = props;
  const { id = gerado, className = "" } = resto;
  const descrito = [props["aria-describedby"], ajuda && `${id}-ajuda`, erro && `${id}-erro`].filter(Boolean).join(" ") || undefined;
  const classes = `min-h-11 w-full rounded-xl border bg-sia-branco px-3 text-sia-tinta focus-visible:border-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao ${erro ? "border-sia-vermelho-texto" : "border-sia-linha"} ${className}`;
  const common = { id, className: classes, "aria-invalid": erro ? true : props["aria-invalid"], "aria-describedby": descrito };
  let controle;
  if (como === "selecao") {
    controle = <select {...resto as SelectHTMLAttributes<HTMLSelectElement>} {...common} />;
  } else if (como === "texto-longo") {
    controle = <textarea {...resto as TextareaHTMLAttributes<HTMLTextAreaElement>} {...common} />;
  } else {
    controle = <input {...resto as InputHTMLAttributes<HTMLInputElement>} {...common} />;
  }
  return <div><label htmlFor={id} className="mb-1 block text-sia-tinta">{rotulo}</label>{icone || acao ? <div className="relative">
    {icone && <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center">{icone}</span>}
    {controle}
    {acao && <span className="absolute inset-y-0 right-1 flex items-center">{acao}</span>}
  </div> : controle}
    {ajuda && <p id={`${id}-ajuda`} className="mt-1 text-sia-texto-sec">{ajuda}</p>}
    {erro && <p id={`${id}-erro`} className="mt-1 text-sia-vermelho-texto">{erro}</p>}
  </div>;
}
