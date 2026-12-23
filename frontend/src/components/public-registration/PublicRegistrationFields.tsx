import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export function Field({ label, error, id, required, ...props }: FieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-sia-tinta">
        {label}{required ? <span className="text-sia-vermelho-texto"> *</span> : null}
      </label>
      <input id={id} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}
        className="min-h-12 w-full rounded-xl border border-sia-linha bg-sia-branco px-3 py-2 text-sia-tinta transition focus:border-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao" {...props} />
      {error ? <p id={errorId} className="mt-1 text-sm text-sia-vermelho-texto">{error}</p> : null}
    </div>
  );
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string;
  error?: string;
}

export function TextArea({ label, error, id, required, ...props }: TextAreaProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-sia-tinta">
        {label}{required ? <span className="text-sia-vermelho-texto"> *</span> : null}
      </label>
      <textarea id={id} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}
        className="min-h-24 w-full rounded-xl border border-sia-linha bg-sia-branco px-3 py-2 text-sia-tinta transition focus:border-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao" {...props} />
      {error ? <p id={errorId} className="mt-1 text-sm text-sia-vermelho-texto">{error}</p> : null}
    </div>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  error?: string;
  options: readonly { value: string; label: string }[];
}

export function SelectField({ label, error, id, required, options, ...props }: SelectFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-sia-tinta">
        {label}{required ? <span className="text-sia-vermelho-texto"> *</span> : null}
      </label>
      <select id={id} required={required} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined}
        className="min-h-12 w-full rounded-xl border border-sia-linha bg-sia-branco px-3 py-2 text-sia-tinta transition focus:border-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sia-acao" {...props}>
        <option value="">Selecione</option>
        {options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
      </select>
      {error ? <p id={errorId} className="mt-1 text-sm text-sia-vermelho-texto">{error}</p> : null}
    </div>
  );
}

export function RadioGroup({ legend, name, value, options, onChange, error }: {
  legend: string;
  name: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (value: string) => void;
  error?: string;
}) {
  const errorId = `${name}-error`;
  return (
    <fieldset aria-describedby={error ? errorId : undefined}>
      <legend className="mb-2 text-sm font-semibold text-sia-tinta">{legend} <span className="text-sia-vermelho-texto">*</span></legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label key={option.value} className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border border-sia-linha bg-sia-branco px-3 py-2 text-sm">
            <input type="radio" name={name} value={option.value} checked={value === option.value}
              onChange={() => onChange(option.value)} className="h-5 w-5 accent-sia-acao focus-visible:outline focus-visible:outline-2 focus-visible:outline-sia-acao" />
            {option.label}
          </label>
        ))}
      </div>
      {error ? <p id={errorId} className="mt-1 text-sm text-sia-vermelho-texto">{error}</p> : null}
    </fieldset>
  );
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-sia-card-g border border-sia-linha bg-sia-branco p-5 sm:p-8">
      <h2 className="text-xl font-bold text-sia-tinta">{title}</h2>
      {description ? <p className="mt-1 text-sm text-sia-texto-sec">{description}</p> : null}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>
    </section>
  );
}
