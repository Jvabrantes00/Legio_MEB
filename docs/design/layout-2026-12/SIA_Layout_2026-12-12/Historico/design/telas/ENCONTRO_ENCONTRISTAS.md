# Encontro — Encontristas

**Estado do desenho:** Proposta, aguardando ajustes.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Organizar inscrições, fila por tipo e caminho do participante, preservando distinção inscrição/convite/confirmação/resultado.

## Quem vê
Fichas, Diretoria e Suporte conforme capabilities de consulta/contato/configuração; superuser técnico. Não expor telefone a quem só tem summary.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Encontristas; Painéis e estados.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `frontend/src/components/EncounterCandidatesPanel.tsx`.
- `frontend/src/components/EncounterRegistrationConfigCard.tsx`.
- `backend/core/urls.py (inscricoes, convites, resultados, resolucoes)`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Configuração inscrição: período, vagas, faixa, link e edição; recebidas, pendentes, confirmados | Workspace configuração e resumo | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Existe] | Busca nome/telefone autorizada, filtros situação/origem, tabela e paginação | Consultar_contato e contrato candidato | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Convidados e concluíram, coluna Convite; resolução cadastral, convite, confirmação, resultado | Services existentes; GE-8 não homologado pela tela | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | Caminho visual e seleção em lote Convidar para participar, ficha lateral com responsável/paróquia | Operações individuais backend; lote e novo contrato não definidos | Alto: autorização, integridade ou privacidade | Definir lote, seleção, informações e permissões |
| [Proposta] | Aptidão só faixa etária (Não apto fora da faixa) | Decisão de vaga atual pode aguardar Diretoria | Alto: autorização, integridade ou privacidade | Resolver divergência aptidão/decisão |

## Estados
[Existe] estados em texto, configuração ausente e lista vazia; [Proposta] skeleton/empty state, erro mantendo filtros, acesso negado e só consulta. Não realizar convites automaticamente.

## Celular
Não especificado.

## Perguntas em aberto
Escopo de lote? Origem paróquia/responsável? Aptidão por qual data? AVC/Acampamento fora do GE-8?
