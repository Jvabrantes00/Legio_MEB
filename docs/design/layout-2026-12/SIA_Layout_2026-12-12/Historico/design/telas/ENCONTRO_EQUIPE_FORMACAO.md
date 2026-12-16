# Encontro — Equipe e Formação

**Estado do desenho:** Proposta.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Compor manualmente equipes e gerir convites, sessões formativas e presença preparatória.

## Quem vê
Equipe: Fichas, Diretoria, Suporte e superuser gestão; CG contextual consulta. Formação: Formação, Diretoria, Suporte e superuser gestão; Fichas consulta. MME propostas específicas; não acesso geral ao Workspace atual.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Equipe e Formação; Painéis e estados.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `frontend/src/components/encounter-team/EncounterTeamPanel.tsx`.
- `frontend/src/components/encounter-team/EncounterTeamSetup.tsx`.
- `frontend/src/components/encounter-formation/EncounterFormationSection.tsx`.
- `docs/domain/ENCOUNTER_WORK.md`.
- `docs/domain/ENCOUNTER_FORMATION.md`.
- `docs/domain/ENCOUNTER_MME.md`.
- `docs/workplans/GE_2_EQUIPE_CANONICA.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Equipes/funções e vagas estruturais/preenchidas; preparar equipes, avisos vínculos legados | Snapshot; eh_coordenacao; modelo e status | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Quatro seções, cards com barra e chip Completa/Abaixo da referência, Alocar na vaga livre (ação existente) | Dados equipe/role, não tornar referência consultiva em constraint | Médio: dados, navegação ou operação | Definir cálculo de preenchimento e composição |
| [Existe] | Aguardando alocação, alocar/realocar/desalocar/retirar/substituir/resultado, avisos e bloqueios | Comandos canônicos; retirada distinta de desalocar; correção auditada | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Existe] | Convites de trabalho: seleção, resposta definitiva, confirmação avisos, iniciar trabalho; sem envio | Convite TRABALHAR e TrabalhoEncontro separados | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Atalho propostas MME e aproveitamento oficial por Fichas | PropostaVioleiros; MME não aloca diretamente | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Existe] | Sessões e palestrantes internos/externos, criar/editar/cancelar/realizar, Ministrou/Não ministrou | Catálogo fixo e status; AVC regras próprias | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Agrupar Formação por bloco do catálogo | Só apresentação; confirmar blocos aplicáveis | Baixo: apresentação | Validar desenho |
| [Backend] | Presença preparatória: reuniões, presente/justificado/sem justificativa e justificativa | Policy contextual; não remover automaticamente | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |

## Estados
[Existe] avisos confirmação, bloqueio de vaga, estados de trabalho, cancelar/realizar sessão, legado; [Proposta] novo desenho, vazios/esqueleto; sem permissão/consulta apenas. Preservar regras do GE-3B.

## Celular
Não especificado.

## Perguntas em aberto
Cálculo Completa vs referência? Catálogo real pendente. Como MME acessa propostas sem ampliar Encontros? Presença contextual? Aprovar divisão em seções.
