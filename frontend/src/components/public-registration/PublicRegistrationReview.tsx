import { Button } from "../ui/Button";
import type { PublicRegistrationEncounter, PublicRegistrationValues } from "../../lib/public-registration-contract";
import { isMinorOnFirstOfficialDay } from "../../lib/public-registration-contract";

const labels: Partial<Record<keyof PublicRegistrationValues, string>> = {
  nome_completo: "Nome completo", apelido: "Apelido", data_nascimento: "Data de nascimento", cpf: "CPF do participante",
  email: "E-mail", telefone_whatsapp: "Telefone/WhatsApp", cep: "CEP", logradouro: "Logradouro", numero: "Número",
  complemento: "Complemento", bairro: "Bairro", cidade: "Cidade", uf: "UF", como_conheceu: "Como conheceu",
  como_conheceu_outro: "Detalhe", batismo: "Batismo", primeira_comunhao: "Primeira Comunhão", crisma: "Crisma",
  responsavel_nome: "Nome", responsavel_cpf: "CPF", responsavel_parentesco: "Parentesco/relação", responsavel_telefone: "Telefone", responsavel_email: "E-mail",
  possui_alergias: "Possui alergias", alergias: "Alergias", possui_restricoes_intolerancias: "Possui restrições/intolerâncias",
  restricoes_intolerancias: "Restrições/intolerâncias", usa_medicamentos: "Usa medicamentos", medicamentos: "Medicamentos",
  horarios_medicamentos: "Horários", observacoes_medicamentos: "Observações", neurodivergencia_apoio: "Condição ou necessidade de apoio",
  neurodivergencia_condicao: "Condição/neurodivergência", necessidades_apoio: "Necessidades de apoio",
  sensibilidades_desconfortos: "Sensibilidades/desconfortos", o_que_ajuda: "O que ajuda", outras_informacoes: "Outras informações",
  estado_civil: "Estado civil", nome_conjuge: "Nome do cônjuge", telefone_conjuge: "Telefone do cônjuge",
  nome_referencia: "Pessoa de referência", relacao_referencia: "Relação", telefone_referencia: "Telefone da referência",
};
const valueLabels: Record<string, string> = {
  sim: "Sim", nao: "Não", nao_sei: "Não sei", nao_informado: "Não informado", prefere_nao_informar: "Prefiro não informar",
  indicacao: "Indicação de amigo/familiar", paroquia: "Paróquia", redes_sociais: "Redes sociais", ja_conhecia: "Já conhecia o Movimento Escalada", outro: "Outro",
  solteiro: "Solteiro(a)", casado: "Casado(a)", viuvo: "Viúvo(a)", divorciado: "Divorciado(a)", pai_mae: "Pai ou mãe",
  irmao_irma: "Irmão ou irmã", outro_familiar: "Outro familiar", amigo: "Amigo(a)",
};

function ReviewSection({ title, values, fields, onEdit, disabled }: { title: string; values: PublicRegistrationValues; fields: (keyof PublicRegistrationValues)[]; onEdit?: (field: keyof PublicRegistrationValues) => void; disabled?: boolean }) {
  const visible = fields.filter((field) => values[field].trim());
  if (!visible.length) return null;
  return <section className="rounded-2xl border border-sia-linha bg-sia-branco p-5 shadow-sm">
    <div className="flex items-start justify-between gap-3"><h2 className="text-lg font-bold text-sia-tinta">{title}</h2>
    {onEdit ? <Button type="button" variante="discreto" disabled={disabled} aria-label={`Editar ${title}`} onClick={() => onEdit(fields[0])}>Editar</Button> : null}</div>
    <dl className="mt-4 grid gap-4 sm:grid-cols-2">
      {visible.map((field) => <div key={field}><dt className="text-xs font-bold uppercase tracking-wide text-sia-texto-sec">{labels[field]}</dt><dd className="mt-1 break-words whitespace-pre-wrap text-sm text-sia-tinta">{valueLabels[values[field]] ?? values[field]}</dd></div>)}
    </dl>
  </section>;
}

export function PublicRegistrationReview({ values, encounter, onEdit, disabled }: { values: PublicRegistrationValues; encounter: PublicRegistrationEncounter; onEdit?: (field: keyof PublicRegistrationValues) => void; disabled?: boolean }) {
  const minor = isMinorOnFirstOfficialDay(values.data_nascimento, encounter);
  return <div className="space-y-5" data-testid="registration-review">
    <div className="rounded-2xl border border-sia-linha bg-sia-suave p-5"><h2 className="text-xl font-bold text-sia-tinta">Revise antes de enviar</h2><p className="mt-1 text-sm text-sia-tinta">A inscrição só será criada quando você confirmar no final desta página.</p></div>
    <ReviewSection disabled={disabled} onEdit={onEdit} title="Identificação" values={values} fields={["nome_completo", "apelido", "data_nascimento", "cpf"]} />
    <ReviewSection disabled={disabled} onEdit={onEdit} title="Contato" values={values} fields={["email", "telefone_whatsapp"]} />
    <ReviewSection disabled={disabled} onEdit={onEdit} title="Endereço" values={values} fields={["cep", "logradouro", "numero", "complemento", "bairro", "cidade", "uf"]} />
    <ReviewSection disabled={disabled} onEdit={onEdit} title={minor ? "Responsável legal" : "Contato de emergência"} values={values} fields={["responsavel_nome", "responsavel_cpf", "responsavel_parentesco", "responsavel_telefone", "responsavel_email"]} />
    <ReviewSection disabled={disabled} onEdit={onEdit} title="Movimento e sacramentos" values={values} fields={["como_conheceu", "como_conheceu_outro", "batismo", "primeira_comunhao", "crisma"]} />
    <ReviewSection disabled={disabled} onEdit={onEdit} title="Cuidado e acolhimento" values={values} fields={["possui_alergias", "alergias", "possui_restricoes_intolerancias", "restricoes_intolerancias", "usa_medicamentos", "medicamentos", "horarios_medicamentos", "observacoes_medicamentos", "neurodivergencia_apoio", "neurodivergencia_condicao", "sensibilidades_desconfortos", "o_que_ajuda", "necessidades_apoio", "outras_informacoes"]} />
    {encounter.tipo === "Esppa" ? <ReviewSection disabled={disabled} onEdit={onEdit} title="Informações do ESPPA" values={values} fields={["estado_civil", "nome_conjuge", "telefone_conjuge", "nome_referencia", "relacao_referencia", "telefone_referencia"]} /> : null}
  </div>;
}
