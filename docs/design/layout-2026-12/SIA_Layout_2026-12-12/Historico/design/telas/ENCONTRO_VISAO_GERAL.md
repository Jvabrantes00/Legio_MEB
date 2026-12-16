# Encontro — Visão geral

**Estado do desenho:** Aprovado no quadro final; confirmar Precisa de você.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Apresentar contexto da edição e acesso às frentes, sem criar prontidão fictícia.

## Quem vê
Atual: Fichas, Diretoria e Suporte full; Formação e Comunicação summary/acessos específicos; superuser técnico separado. MME não tem acesso geral a Encontros no canViewEncontros; acesso às propostas é domínio separado. Alvo por pasta exige confronto de capabilities.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Visão geral.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `frontend/src/components/EncounterAgendaSection.tsx`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Resumo Workspace: capacidade, inscrições, pendentes, confirmados, check-ins, aptos, equipes/funções, vagas estruturais/preenchidas, agenda | Workspace summary/contexto/capabilities | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Lifecycle real e comandos de etapas não ligados à tela | Services; GE-8 por scripts para etapas | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | Cabeçalho alvo com etapas 5 segmentos, dias restantes, Ver no Calendário e Mais ações | Lifecycle e calendário; deep link proposto; ações dependem capability | Médio: dados, navegação ou operação | Definir ações reais e navegação |
| [Proposta] | 6 cards de frentes com números e barras; abas com contagem e alerta | Resumo existente parcial; dados conferidos [Proposta], Formação e Quadrante precisam agregados | Médio: métrica inventada | Confirmar fonte de cada número e critério de barra |
| [Proposta] | Abas conforme tipo/pasta: Convidados no AVC/Acampamento, Equipe sem Formação no Acampamento, Formação/Violeiros por pasta, Fotos | Capabilities; Pré-Encontro AVC não verificado; MME sem acesso geral | Alto: autorização, integridade ou privacidade | Decidir permissão e tipo; não liberar por UI |
| [Proposta] | Precisa de você lateral | Conflita com remoção de tarefas no Início; não há definição de fonte | Médio: dados, navegação ou operação | Confirmar se fica ou sai |

## Estados
[Existe] carregando, erro, vazio, sem permissão e legado em texto; [Proposta] apresentação. Não aplicar cards a tipo/etapa indevidos.

## Celular
[Proposta] etapa em 5 segmentos, abas roláveis, frentes em lista com barra.

## Perguntas em aberto
Precisa de você permanece? De onde vêm contagens de fotos/dados conferidos? Como lidar com status laterais? Acesso MME e AVC?
