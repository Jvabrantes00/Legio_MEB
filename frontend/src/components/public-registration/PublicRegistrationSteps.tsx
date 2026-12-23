import type { PublicRegistrationValues } from "../../lib/public-registration-contract";

export type RegistrationStep = 1 | 2 | 3 | 4 | 5;
export const fieldSteps: Record<keyof PublicRegistrationValues, Exclude<RegistrationStep, 5>> = {
  nome_completo: 1, apelido: 1, data_nascimento: 1, cpf: 1, email: 1, telefone_whatsapp: 1,
  cep: 2, logradouro: 2, numero: 2, complemento: 2, bairro: 2, cidade: 2, uf: 2,
  responsavel_nome: 2, responsavel_cpf: 2, responsavel_parentesco: 2, responsavel_telefone: 2, responsavel_email: 2,
  estado_civil: 2, nome_conjuge: 2, telefone_conjuge: 2, nome_referencia: 2, relacao_referencia: 2, telefone_referencia: 2,
  como_conheceu: 3, como_conheceu_outro: 3, batismo: 3, primeira_comunhao: 3, crisma: 3,
  possui_alergias: 4, alergias: 4, possui_restricoes_intolerancias: 4, restricoes_intolerancias: 4,
  usa_medicamentos: 4, medicamentos: 4, horarios_medicamentos: 4, observacoes_medicamentos: 4,
  neurodivergencia_apoio: 4, neurodivergencia_condicao: 4, necessidades_apoio: 4,
  sensibilidades_desconfortos: 4, o_que_ajuda: 4, outras_informacoes: 4,
};

export function registrationStepNames(esppa: boolean) {
  return ["Sobre você", esppa ? "Endereço e estado civil" : "Endereço e responsável", "Sacramentos", "Cuidado e acolhimento", "Revisão"];
}

export function PublicRegistrationSteps({ step, esppa }: { step: RegistrationStep; esppa: boolean }) {
  return <nav className="min-w-0 rounded-sia-card-g border border-sia-linha bg-sia-branco p-5 shadow-flutuante">
    <div className="flex justify-between gap-3 text-sm"><p className="font-bold">Etapa {step} de 5</p><span className="text-right text-sia-texto-sec lg:hidden">{registrationStepNames(esppa)[step - 1]}</span></div>
    <div aria-hidden="true" className="mt-3 grid grid-cols-5 gap-1">{registrationStepNames(esppa).map((name, index) => <span key={name} className={`h-1.5 rounded-full ${index < step ? "bg-sia-acao" : "bg-sia-linha"}`} />)}</div>
    <ol className="sr-only mt-4 space-y-1 lg:not-sr-only">{registrationStepNames(esppa).map((name, index) => <li key={name} aria-current={index + 1 === step ? "step" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 ${index + 1 === step ? "bg-sia-suave font-bold text-sia-tinta" : "text-sia-texto-sec"}`}><span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${index + 1 === step ? "bg-sia-acao text-sia-branco" : "border border-sia-linha"}`}>{index + 1}</span>{name}</li>)}</ol>
  </nav>;
}
