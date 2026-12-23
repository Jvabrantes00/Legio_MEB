"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "./ui/Button";

import {
  submitPublicInvitation,
  type PublicInvitation as Invitation,
  type PublicInvitationAction,
} from "../lib/public-invitation";

function civilDateLabel(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : value;
}

function InvitationDetails({ invitation }: { invitation: Invitation }) {
  return <div className="mt-6 rounded-2xl border border-sia-linha bg-sia-nevoa p-5">
    <h2 className="text-xl font-bold text-sia-tinta">{invitation.titulo_encontro}</h2>
    <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-sia-texto-sec">Convite para participar</p>
    <p className="mt-3 text-sia-tinta">Datas: {invitation.datas_encontro.map(civilDateLabel).join(", ")}</p>
    <p className="mt-2 text-sm text-sia-texto-sec">Prazo: {new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }).format(new Date(invitation.prazo_resposta))}</p>
  </div>;
}

export function PublicInvitation({ token }: { token: string }) {
  const [birthDate, setBirthDate] = useState("");
  const [invitation, setInvitation] = useState<Invitation | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [confirmingRefusal, setConfirmingRefusal] = useState(false);
  const feedbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error) feedbackRef.current?.focus();
  }, [error]);

  async function perform(action: PublicInvitationAction) {
    if (!birthDate) {
      setError("Informe sua data de nascimento.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const result = await submitPublicInvitation(token, birthDate, action);
      if (result.success === true) {
        setInvitation(result.convite);
        setConfirmingRefusal(false);
      } else {
        setError(result.message);
      }
    } finally {
      setLoading(false);
    }
  }

  const authenticated = invitation !== null;
  return <main className="flex min-h-screen items-center justify-center bg-sia-nevoa p-4">
    <section className="w-full max-w-xl rounded-sia-card-g border border-sia-linha bg-sia-branco p-6 shadow-flutuante sm:p-9" aria-busy={loading}>
      <p className="text-sm font-bold uppercase tracking-widest text-sia-acao">Movimento Escalada de Brasília</p>
      <h1 className="mt-2 text-3xl font-black text-sia-tinta">Resposta ao convite</h1>
      {!authenticated ? <form className="mt-7" onSubmit={(event) => { event.preventDefault(); void perform("validar"); }} noValidate>
        <p className="text-sia-texto-sec">Para acessar o convite, confirme sua data de nascimento.</p>
        <label htmlFor="birth-date" className="mt-5 block font-semibold text-sia-tinta">Data de nascimento</label>
        <input id="birth-date" type="date" required value={birthDate} onChange={(event) => { setBirthDate(event.target.value); setError(""); }} className="mt-2 min-h-12 w-full min-w-0 rounded-xl border border-sia-linha bg-sia-branco px-4 text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao" />
        <Button type="submit" disabled={loading} className="mt-5 min-h-12 w-full">{loading ? "Validando…" : "Acessar convite"}</Button>
      </form> : <>
        <InvitationDetails invitation={invitation} />
        <div role="status" className="mt-5 rounded-xl border border-sia-linha bg-sia-suave p-4 text-sia-tinta">{invitation.mensagem}</div>
        {invitation.pode_responder ? <>
          <p className="mt-5 text-sm text-sia-texto-sec">Confirmar registra sua resposta ao convite. A presença efetiva no Encontro será registrada separadamente.</p>
          {!confirmingRefusal ? <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <Button type="button" variante="solicitar-destrutivo" disabled={loading} onClick={() => setConfirmingRefusal(true)} className="min-h-12">Recusar</Button>
            <Button type="button" disabled={loading} onClick={() => void perform("confirmar")} className="min-h-12">{loading ? "Registrando…" : "Confirmar convite"}</Button>
          </div> : <div className="mt-6 rounded-2xl border border-sia-vermelho bg-sia-recusado-fundo p-5">
            <p className="font-bold text-sia-vermelho-texto">Você confirma que deseja recusar este convite?</p>
            <p className="mt-2 text-sm text-sia-vermelho-texto">A recusa é final para esta oportunidade.</p>
            <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button type="button" variante="secundario" onClick={() => setConfirmingRefusal(false)} className="min-h-12">Voltar</Button>
              <Button type="button" variante="confirmar-destrutivo" disabled={loading} onClick={() => void perform("recusar")} className="min-h-12">{loading ? "Registrando…" : "Sim, recusar convite"}</Button>
            </div>
          </div>}
        </> : null}
      </>}
      {error ? <div ref={feedbackRef} tabIndex={-1} role="alert" className="mt-5 rounded-xl border border-sia-vermelho bg-sia-recusado-fundo p-4 text-sia-vermelho-texto">{error}</div> : null}
    </section>
  </main>;
}
