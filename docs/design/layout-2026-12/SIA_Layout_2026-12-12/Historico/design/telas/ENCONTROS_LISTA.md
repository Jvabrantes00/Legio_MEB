# Encontros — lista

**Estado do desenho:** Aprovado no quadro final da especificação; Handoff anterior diz proposta.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Separar próximos/em andamento e histórico finalizado, com filtros e acesso a cada edição.

## Quem vê
Atual: Fichas, Diretoria e Suporte full; Formação e Comunicação summary/acessos específicos; superuser técnico separado. MME não tem acesso geral a Encontros no canViewEncontros; acesso às propostas é domínio separado. Alvo por pasta exige confronto de capabilities.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Lista e Visão geral.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Lista paginada e operações de Encontro atuais | Encontros API; role e status | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Cards próximos/em andamento com datas provisórias, dias restantes e 3 contagens de progresso | Calendário/Workspace; não inventar percentuais, não inferir lifecycle | Médio: dados, navegação ou operação | Definir origem de contagens por lista |
| [Proposta] | Histórico só finalizados por ano; cancelar/adiar fora do histórico | Filtro/lifecycle; não apagar registros nem perder acesso autorizado | Alto: autorização, integridade ou privacidade | Definir onde consultar adiados/cancelados |
| [Backend] | Coluna concluíram | Resultado de participação; sem fluxo visual completo | Médio: dados, navegação ou operação | Autorizar ligação/contrato e testes |
| [Proposta] | Chips tipo, busca/status, Novo Encontro só Diretoria/Suporte no alvo | Matriz CRUD geral inclui Fichas; Calendário gestão Diretoria/Suporte | Alto: autorização, integridade ou privacidade | Resolver divergência de criação; verificar filtros server-side |

## Estados
[Existe] listagem e estados atuais; [Proposta] vazios próximos/histórico, skeleton, erro e consulta somente leitura. Não esconder dados históricos por engano.

## Celular
[Proposta] cards compactos, chips roláveis e histórico em lista por ano.

## Perguntas em aberto
Onde localizar cancelados/adiados? Qual permissão para Novo Encontro? Como obter agregados sem N+1? Aprovação visual divergente no Handoff.
