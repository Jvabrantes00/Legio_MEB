# Ficha pública

**Estado do desenho:** Fundamentos e cuidado aprovados; outras etapas/revisão/confirmação não especificadas.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Receber inscrição de Escalada/ESPPA em superfície pública isolada; preservar acolhimento e dados declarados.

## Quem vê
Público sem login via link da inscrição; AVC/Acampamento não usam ficha. Não revelar cadastros, saúde de terceiros ou dados internos.

## Referências
- [[../IDENTIDADE_VISUAL]] — Superfície pública; Estado das telas.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/inscricoes/[publicId]/page.tsx`.
- `backend/core/urls.py (InscricaoEncontroPublicaAPIView)`.
- `docs/workplans/R3C_PUBLIC_REGISTRATION_SPEC.md`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Formulário público e envio final de Escalada/ESPPA | Configuração janela/public_id; inscrição não cria Alpinista automaticamente | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Topo navy, símbolo e cards, etapas com barra, Sim/Não segmentado, aviso privacidade e tom acolhedor | Fundamentos aprovados; redesign de cuidado | Alto: autorização, integridade ou privacidade | Validar textos e manter respostas tri-state quando exigidas |
| [Existe] | Campos/validações conforme contrato público existente | Identificação; pelo menos contato email ou telefone; responsável menor; ESPPA cônjuge/referência; cuidado condicional | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Demais etapas, revisão e confirmação no desenho novo | Fluxo funcional de revisão e finalização normatizado; desenho não informado | Alto: autorização, integridade ou privacidade | Especificar etapas visualmente antes de implementar |

## Estados
Estados do novo desenho além de cuidado: não informados. Preservar validações, janela fechada, erro e confirmação existentes conforme contrato; não adicionar dados internos ou rascunho persistido.

## Celular
Não informado desenho completo das demais etapas; topo e cards aprovados como linguagem pública.

## Perguntas em aberto
Layout de todas etapas, revisão e confirmação? Texto final de privacidade/consentimento? Conferir implementação atual dos estados sem inventar edição/cancelamento.

## Observações
A ficha pública exige contato pelo menos um (diferente do cadastro Alpinista); não misturar. Sacramentos Sim/Não/Não informado e cuidado com opção de não informar quando prevista devem manter semântica.
