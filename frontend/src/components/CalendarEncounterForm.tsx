"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";

import { errorMessage, readApiError } from "../lib/form-api-error";
import { keepFocusInsideDialog } from "../lib/dialog-focus";
import {
  buildEncounterAgendaPayload,
  emptyEncounterAgendaForm,
  ESCALADA_DAY_SUGGESTIONS,
  type EncounterAgendaFormValues,
} from "../lib/institutional-calendar";
import { siaFetch } from "../lib/sia-api";

interface CalendarEncounterFormProps {
  open: boolean;
  initialDate?: string;
  onClose: () => void;
  onCreated: (warnings: number) => void;
}

const fieldClass = "min-h-11 w-full min-w-0 rounded-xl border border-sia-linha bg-sia-branco px-3 py-2 text-sm text-sia-tinta transition focus:border-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao";

export function CalendarEncounterForm({ open, initialDate = "", onClose, onCreated }: CalendarEncounterFormProps) {
  const [values, setValues] = useState<EncounterAgendaFormValues>(() => emptyEncounterAgendaForm(initialDate));
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const firstInput = useRef<HTMLInputElement>(null);
  const dialog = useRef<HTMLElement>(null);
  const savingRef = useRef(false);

  useEffect(() => {
    savingRef.current = saving;
  }, [saving]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const focusTimer = window.setTimeout(() => firstInput.current?.focus(), 0);
    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !savingRef.current) onClose();
      keepFocusInsideDialog(event, dialog.current);
    };
    document.addEventListener("keydown", keydown);
    return () => {
      document.removeEventListener("keydown", keydown);
      window.clearTimeout(focusTimer);
      previous?.focus();
    };
  }, [initialDate, onClose, open]);

  if (!open) return null;

  const updateDay = (index: number, field: "data" | "rotulo", value: string) => {
    setValues((current) => ({
      ...current,
      dias: current.dias.map((day, dayIndex) => dayIndex === index ? { ...day, [field]: value } : day),
    }));
  };

  const updateMeeting = (index: number, field: "data" | "horario" | "local" | "complemento", value: string) => {
    setValues((current) => ({
      ...current,
      reunioes: current.reunioes.map((meeting, meetingIndex) => meetingIndex === index
        ? { ...meeting, [field]: value }
        : meeting),
    }));
  };

  const addDay = () => setValues((current) => ({
    ...current,
    dias: [
      ...current.dias,
      {
        data: "",
        rotulo: current.tipo === "Escalada"
          ? (ESCALADA_DAY_SUGGESTIONS[current.dias.length] ?? "")
          : "",
      },
    ],
  }));

  const addMeeting = () => setValues((current) => ({
    ...current,
    reunioes: [...current.reunioes, { data: "", horario: "19:30", local: current.local, complemento: "" }],
  }));

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setFormError(null);
    try {
      const response = await siaFetch("/calendario-institucional/encontros/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(buildEncounterAgendaPayload(values)),
      });
      if (!response.ok) throw new Error(await readApiError(response, "Não foi possível criar o Encontro."));
      const body: { avisos_conflito?: unknown[] } = await response.json();
      const warnings = body.avisos_conflito?.length ?? 0;
      toast.success("Encontro e Agenda criados.");
      onCreated(warnings);
      onClose();
    } catch (error: unknown) {
      setFormError(errorMessage(error, "Não foi possível criar o Encontro."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-stretch justify-end" role="presentation" onMouseDown={(event) => {
      if (event.target === event.currentTarget && !saving) onClose();
    }}>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-sia-tinta opacity-40" />
      <section ref={dialog} role="dialog" aria-modal="true" aria-labelledby="new-calendar-encounter" tabIndex={-1} className="relative h-full w-full overflow-y-auto bg-sia-branco shadow-flutuante sm:max-w-2xl">
        <form onSubmit={submit} className="min-h-full">
          <header className="sticky top-0 z-10 flex items-start justify-between border-b border-sia-linha bg-sia-branco px-5 py-4 backdrop-blur">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-sia-acao">Novo compromisso</p>
              <h2 id="new-calendar-encounter" className="mt-1 text-2xl font-bold text-sia-tinta">Encontro com Agenda completa</h2>
            </div>
            <button type="button" onClick={onClose} disabled={saving} aria-label="Fechar formulário" className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sia-texto-sec hover:bg-sia-suave focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao"><X /></button>
          </header>

          <div className="space-y-8 p-5 sm:p-7">
            {formError ? <p role="alert" className="rounded-lg border border-sia-vermelho bg-sia-recusado-fundo px-4 py-3 text-sm text-sia-vermelho-texto">{formError}</p> : null}

            <fieldset className="space-y-4">
              <legend className="text-base font-bold text-sia-tinta">Dados do Encontro</legend>
              <div>
                <label htmlFor="calendar-encounter-name" className="mb-1 block text-sm font-semibold text-sia-tinta">Nome</label>
                <input ref={firstInput} id="calendar-encounter-name" required value={values.encontro} onChange={(event) => setValues({ ...values, encontro: event.target.value })} className={fieldClass} placeholder="Ex.: Escalada 2027" />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="calendar-encounter-type" className="mb-1 block text-sm font-semibold text-sia-tinta">Tipo</label>
                  <select id="calendar-encounter-type" value={values.tipo} onChange={(event) => setValues({ ...values, tipo: event.target.value as EncounterAgendaFormValues["tipo"] })} className={fieldClass}>
                    <option>Escalada</option><option>AVC</option><option>Esppa</option><option>Acampamento</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="calendar-encounter-location" className="mb-1 block text-sm font-semibold text-sia-tinta">Local</label>
                  <input id="calendar-encounter-location" required value={values.local} onChange={(event) => setValues({ ...values, local: event.target.value })} className={fieldClass} />
                </div>
              </div>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-base font-bold text-sia-tinta">Dias do Encontro</legend>
              <p className="text-sm text-sia-texto-sec">Os rótulos são sugestões editáveis.</p>
              {values.dias.map((day, index) => (
                <div key={index} className="grid gap-2 rounded-xl border border-sia-linha bg-sia-suave p-3 sm:grid-cols-[1fr_1.2fr_auto]">
                  <label className="text-xs font-semibold text-sia-texto-sec">Data {index + 1}<input aria-label={`Data do Encontro ${index + 1}`} required type="date" value={day.data} onChange={(event) => updateDay(index, "data", event.target.value)} className={`${fieldClass} mt-1`} /></label>
                  <label className="text-xs font-semibold text-sia-texto-sec">Rótulo<input aria-label={`Rótulo do dia ${index + 1}`} value={day.rotulo} onChange={(event) => updateDay(index, "rotulo", event.target.value)} className={`${fieldClass} mt-1`} /></label>
                  <button type="button" aria-label={`Remover data ${index + 1}`} disabled={values.dias.length === 1} onClick={() => setValues({ ...values, dias: values.dias.filter((_, itemIndex) => itemIndex !== index) })} className="self-end inline-grid h-11 w-11 place-items-center rounded-xl text-sia-vermelho-texto hover:bg-sia-recusado-fundo disabled:text-sia-desativado"><Trash2 size={18} /></button>
                </div>
              ))}
              <button type="button" onClick={addDay} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-sia-linha px-3 py-2 text-sm font-semibold text-sia-acao hover:bg-sia-suave"><Plus size={16} />Adicionar data</button>
            </fieldset>

            <fieldset>
              <legend className="text-base font-bold text-sia-tinta">Pré-Encontro</legend>
              <label className="mt-3 block text-sm font-semibold text-sia-tinta">Data do Pré-Encontro (opcional)<input aria-label="Data do Pré-Encontro" type="date" value={values.preEncontroData} onChange={(event) => setValues({ ...values, preEncontroData: event.target.value })} className={`${fieldClass} mt-1 max-w-xs`} /></label>
              <p className="mt-2 text-sm text-sia-texto-sec">Item próprio da Agenda, diferente das Preparatórias e dos dias do Encontro.</p>
            </fieldset>

            <fieldset className="space-y-3">
              <legend className="text-base font-bold text-sia-tinta">Preparatórias</legend>
              {values.reunioes.length === 0 ? <p className="text-sm text-sia-texto-sec">Nenhuma preparatória.</p> : null}
              {values.reunioes.map((meeting, index) => (
                <div key={index} className="rounded-xl border border-sia-linha p-3">
                  <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold text-sia-tinta">{index + 1}ª Preparatória</h3><button type="button" aria-label={`Remover preparatória ${index + 1}`} onClick={() => setValues({ ...values, reunioes: values.reunioes.filter((_, itemIndex) => itemIndex !== index) })} className="inline-grid h-11 w-11 place-items-center rounded-xl text-sia-vermelho-texto hover:bg-sia-recusado-fundo"><Trash2 size={18} /></button></div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-sia-texto-sec">Data<input required aria-label={`Data da preparatória ${index + 1}`} type="date" value={meeting.data} onChange={(event) => updateMeeting(index, "data", event.target.value)} className={`${fieldClass} mt-1`} /></label>
                    <label className="text-xs font-semibold text-sia-texto-sec">Horário<input required aria-label={`Horário da preparatória ${index + 1}`} type="time" value={meeting.horario} onChange={(event) => updateMeeting(index, "horario", event.target.value)} className={`${fieldClass} mt-1`} /></label>
                    <label className="text-xs font-semibold text-sia-texto-sec">Local<input required aria-label={`Local da preparatória ${index + 1}`} value={meeting.local} onChange={(event) => updateMeeting(index, "local", event.target.value)} className={`${fieldClass} mt-1`} /></label>
                    <label className="text-xs font-semibold text-sia-texto-sec">Complemento opcional<input aria-label={`Complemento da preparatória ${index + 1}`} value={meeting.complemento} onChange={(event) => updateMeeting(index, "complemento", event.target.value)} className={`${fieldClass} mt-1`} placeholder="Ex.: Missa de Entrega" /></label>
                  </div>
                </div>
              ))}
              <button type="button" onClick={addMeeting} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-dashed border-sia-linha px-3 py-2 text-sm font-semibold text-sia-acao hover:bg-sia-suave"><Plus size={16} />Adicionar preparatória</button>
            </fieldset>

            <fieldset>
              <legend className="text-base font-bold text-sia-tinta">Pós-Encontro</legend>
              <label className="mt-3 block text-sm font-semibold text-sia-tinta">Avaliação opcional<input type="date" value={values.avaliacaoData} onChange={(event) => setValues({ ...values, avaliacaoData: event.target.value })} className={`${fieldClass} mt-1 max-w-xs`} /></label>
            </fieldset>
          </div>

          <footer className="sticky bottom-0 z-10 flex justify-end gap-3 border-t border-sia-linha bg-sia-branco px-5 py-4">
            <button type="button" onClick={onClose} disabled={saving} className="min-h-11 rounded-xl border border-sia-linha px-4 py-2 text-sm font-semibold text-sia-tinta hover:bg-sia-suave">Cancelar</button>
            <button type="submit" disabled={saving} className="min-h-11 rounded-xl bg-sia-acao px-5 py-2 text-sm font-bold text-sia-branco hover:bg-sia-acao-forte disabled:bg-sia-desativado">{saving ? "Criando..." : "Criar Encontro"}</button>
          </footer>
        </form>
      </section>
    </div>
  );
}
