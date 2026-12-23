"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import {
  emptyPublicRegistrationValues,
  finalizePublicRegistration,
  formatCepInput,
  loadPublicRegistration,
  validatePublicRegistration,
  type PublicRegistrationEncounter,
  type PublicRegistrationErrors,
  type PublicRegistrationValues,
} from "../lib/public-registration-contract";
import { AddressSection, CareSection, ContactSection, EsppaSection, IdentificationSection, OriginSacramentsSection, ResponsibleSection } from "./public-registration/PublicRegistrationSections";
import { Button } from "./ui/Button";
import { Card } from "./ui/Card";
import { PublicRegistrationReview } from "./public-registration/PublicRegistrationReview";
import { fieldSteps, PublicRegistrationSteps, registrationStepNames, type RegistrationStep } from "./public-registration/PublicRegistrationSteps";

type LoadState = "loading" | "ready" | "not-found" | "not-open" | "closed" | "temporary";

export function createSingleSubmissionGuard() {
  let inFlight = false;
  return async function run<T>(operation: () => Promise<T>): Promise<T | undefined> {
    if (inFlight) return undefined;
    inFlight = true;
    try {
      return await operation();
    } finally {
      inFlight = false;
    }
  };
}

function closedState(encounter: PublicRegistrationEncounter): LoadState {
  if (encounter.inscricoes_abertas) return "ready";
  const opensAt = Date.parse(encounter.inscricoes_abrem_em);
  return Number.isFinite(opensAt) && Date.now() < opensAt ? "not-open" : "closed";
}

export function PublicRegistrationStatusCard({ state }: { state: Exclude<LoadState, "ready"> }) {
  const content = {
    loading: ["Carregando ficha", "Estamos consultando a disponibilidade das inscrições."],
    "not-found": ["Ficha indisponível", "Este Encontro não está disponível para inscrição por este endereço."],
    "not-open": ["Inscrições ainda não abertas", "A ficha estará disponível quando o período de inscrições começar."],
    closed: ["Inscrições encerradas", "O período público de inscrições para este Encontro terminou."],
    temporary: ["Serviço temporariamente indisponível", "Tente novamente em alguns instantes."],
  }[state];
  return <main className="flex min-h-screen items-center justify-center bg-sia-nevoa p-4"><Card role="status" grande flutuante className="w-full max-w-lg p-8 text-center"><div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-sia-acao text-xl font-black text-sia-branco">MEB</div><h1 className="text-2xl font-bold text-sia-tinta">{content[0]}</h1><p className="mt-3 text-sia-texto-sec">{content[1]}</p></Card></main>;
}

export function PublicRegistrationSuccess() {
  return <main className="flex min-h-screen items-center justify-center bg-sia-nevoa p-4"><Card role="status" grande flutuante className="w-full max-w-xl p-8 text-center"><div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-sia-sucesso text-2xl text-sia-branco">✓</div><h1 className="text-2xl font-bold text-sia-tinta">Inscrição recebida com sucesso.</h1><p className="mt-3 text-sia-texto-sec">Agora aguarde o contato ou convite do Movimento Escalada.</p></Card></main>;
}

export function PublicSubmissionFeedback({ message, feedbackRef }: { message: string; feedbackRef?: Ref<HTMLDivElement> }) {
  return <div ref={feedbackRef} tabIndex={-1} role="alert" className="mt-5 rounded-xl border border-sia-vermelho bg-sia-recusado-fundo p-4 text-sia-vermelho-texto">{message}</div>;
}

export function PublicRegistrationForm({ publicId }: { publicId: string }) {
  const [loadState, setLoadState] = useState<LoadState>("loading");
  const [encounter, setEncounter] = useState<PublicRegistrationEncounter | null>(null);
  const [values, setValues] = useState(emptyPublicRegistrationValues);
  const [errors, setErrors] = useState<PublicRegistrationErrors>({});
  const [step, setStep] = useState<RegistrationStep>(1);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const submitFeedbackRef = useRef<HTMLDivElement>(null);
  const submissionGuardRef = useRef(createSingleSubmissionGuard());

  useEffect(() => {
    const controller = new AbortController();
    void loadPublicRegistration(publicId, controller.signal).then(({ response, encounter: loaded }) => {
      if (response.status === 404) return setLoadState("not-found");
      if (!response.ok || !loaded) return setLoadState("temporary");
      setEncounter(loaded);
      setLoadState(closedState(loaded));
    }).catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setLoadState("temporary");
    });
    return () => controller.abort();
  }, [publicId]);

  useEffect(() => {
    if (submitError) submitFeedbackRef.current?.focus();
  }, [submitError]);

  function change(key: keyof PublicRegistrationValues, value: string) {
    const nextValue = key === "cep" ? formatCepInput(value) : value;
    setValues((current) => {
      const next = { ...current, [key]: nextValue };
      if (key === "possui_alergias" && nextValue === "nao") next.alergias = "";
      if (key === "possui_restricoes_intolerancias" && nextValue === "nao") next.restricoes_intolerancias = "";
      if (key === "usa_medicamentos" && nextValue === "nao") {
        next.medicamentos = ""; next.horarios_medicamentos = ""; next.observacoes_medicamentos = "";
      }
      if (key === "neurodivergencia_apoio" && nextValue !== "sim") {
        next.neurodivergencia_condicao = ""; next.necessidades_apoio = "";
        next.sensibilidades_desconfortos = ""; next.o_que_ajuda = ""; next.outras_informacoes = "";
      }
      if (key === "como_conheceu" && nextValue !== "outro") next.como_conheceu_outro = "";
      if (key === "estado_civil") {
        if (nextValue === "casado") { next.nome_referencia = ""; next.relacao_referencia = ""; next.telefone_referencia = ""; }
        else { next.nome_conjuge = ""; next.telefone_conjuge = ""; }
      }
      return next;
    });
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function goToStep(next: RegistrationStep) {
    setErrors({});
    setStep(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
    requestAnimationFrame(() => stepTitleRef.current?.focus());
  }

  function focusField(field: keyof PublicRegistrationValues) {
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const target = document.getElementById(field) ?? document.querySelector<HTMLInputElement>(`input[name="${field}"]`);
      if (target instanceof HTMLElement) target.focus();
      else errorSummaryRef.current?.focus();
    }));
  }

  function openReview(event: React.FormEvent) {
    event.preventDefault();
    if (!encounter || step === 5) return;
    const allErrors = validatePublicRegistration(values, encounter);
    const nextErrors: PublicRegistrationErrors = {};
    for (const field of Object.keys(allErrors) as (keyof PublicRegistrationValues)[]) {
      if (fieldSteps[field] === step) nextErrors[field] = allErrors[field];
    }
    setErrors(nextErrors);
    const firstField = Object.keys(nextErrors)[0] as keyof PublicRegistrationValues | undefined;
    if (firstField) {
      focusField(firstField);
      return;
    }
    setSubmitError("");
    goToStep((step + 1) as RegistrationStep);
  }

  async function finalize() {
    if (!encounter || submitted) return;
    const latestErrors = validatePublicRegistration(values, encounter);
    if (Object.keys(latestErrors).length) {
      const firstField = Object.keys(latestErrors)[0] as keyof PublicRegistrationValues;
      setStep(fieldSteps[firstField]);
      setErrors(Object.fromEntries(Object.entries(latestErrors).filter(([field]) => fieldSteps[field as keyof PublicRegistrationValues] === fieldSteps[firstField])));
      setSubmitError("Corrija os campos destacados antes de finalizar a inscrição.");
      focusField(firstField);
      return;
    }
    await submissionGuardRef.current(async () => {
      setSubmitting(true);
      setSubmitError("");
      try {
        const result = await finalizePublicRegistration(publicId, values, encounter);
        if (result.success === true) {
          setSubmitted(true);
        } else {
          setSubmitError(result.message);
          if (result.status === 400) setStep(1);
        }
      } catch {
        setSubmitError("Não foi possível enviar agora. Verifique sua conexão e tente novamente.");
      } finally {
        setSubmitting(false);
      }
    });
  }

  if (loadState !== "ready" || !encounter) return <PublicRegistrationStatusCard state={loadState === "ready" ? "temporary" : loadState} />;
  if (submitted) return <PublicRegistrationSuccess />;

  return <main className="min-h-screen bg-sia-nevoa pb-16 text-sia-tinta">
    <header className="bg-sia-tinta text-sia-branco"><div className="mx-auto max-w-6xl px-5 pb-16 pt-8 text-center sm:px-6 lg:pb-24 lg:text-left"><p className="text-sm font-bold uppercase tracking-widest text-sia-branco">Movimento Escalada de Brasília</p><h1 className="mt-2 text-3xl font-black sm:text-4xl">{encounter.titulo}</h1><p className="mt-2 text-sia-branco">Ficha de inscrição — {encounter.tipo}</p></div></header>
    <div className="relative mx-auto -mt-10 grid max-w-6xl min-w-0 gap-5 px-4 sm:px-6 lg:-mt-16 lg:grid-cols-[280px_minmax(0,1fr)] lg:items-start">
      <PublicRegistrationSteps step={step} esppa={encounter.tipo === "Esppa"} />
      <div className="min-w-0 space-y-5">
      <h2 className="text-2xl font-bold text-sia-tinta focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao" ref={stepTitleRef} tabIndex={-1}>{registrationStepNames(encounter.tipo === "Esppa")[step - 1]}</h2>
      {step === 5 ? <>
        <PublicRegistrationReview values={values} encounter={encounter} disabled={submitting} onEdit={(field) => { setSubmitError(""); goToStep(fieldSteps[field]); }} />
        {submitError ? <PublicSubmissionFeedback message={submitError} feedbackRef={submitFeedbackRef} /> : null}
        <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
          <Button type="button" variante="secundario" onClick={() => { setSubmitError(""); goToStep(4); }} disabled={submitting} className="min-h-12">Voltar e editar</Button>
          <Button type="button" onClick={() => void finalize()} carregando={submitting} className="min-h-12 sm:min-w-56">{submitting ? "Enviando…" : "Finalizar inscrição"}</Button>
        </div>
      </> : <form onSubmit={openReview} noValidate className="space-y-6">
        {submitError ? <PublicSubmissionFeedback message={submitError} feedbackRef={submitFeedbackRef} /> : null}
        {Object.keys(errors).length ? <div ref={errorSummaryRef} tabIndex={-1} role="alert" className="rounded-xl border border-sia-vermelho bg-sia-recusado-fundo p-4 text-sia-vermelho-texto"><p className="font-bold">Revise os campos destacados.</p><p className="mt-1 text-sm">Há informações obrigatórias ou condicionais que precisam ser preenchidas.</p></div> : null}
        {step === 1 ? <><IdentificationSection values={values} errors={errors} encounter={encounter} change={change} /><ContactSection values={values} errors={errors} encounter={encounter} change={change} /></> : null}
        {step === 2 ? <><AddressSection values={values} errors={errors} encounter={encounter} change={change} /><ResponsibleSection values={values} errors={errors} encounter={encounter} change={change} /><EsppaSection values={values} errors={errors} encounter={encounter} change={change} /></> : null}
        {step === 3 ? <OriginSacramentsSection values={values} errors={errors} encounter={encounter} change={change} /> : null}
        {step === 4 ? <CareSection values={values} errors={errors} encounter={encounter} change={change} /> : null}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm text-sia-texto-sec">Você poderá revisar tudo antes do envio.</p><div className="flex gap-3">{step > 1 ? <Button type="button" variante="secundario" className="min-h-12 flex-1" onClick={() => goToStep((step - 1) as RegistrationStep)}>Voltar</Button> : null}<Button type="submit" className="min-h-12 flex-1 sm:min-w-56">{step === 4 ? "Revisar inscrição" : "Continuar"}</Button></div></div>
      </form>}
      </div>
    </div>
  </main>;
}
