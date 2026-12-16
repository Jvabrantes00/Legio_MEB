# Calendário Institucional

**Estado do desenho:** Proposta de alinhamento visual; decisões D.6 mantidas.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Projetar agenda dos Encontros, editar pelos comandos autorizados e divulgar PDFs.

## Quem vê
Todos os papéis reconhecidos consultam; Diretoria e Suporte gerem calendário e publicam; superuser técnico separado. Publicações internas restritas. Acesso a item não amplia acesso ao Encontro.

## Referências
- [[../IDENTIDADE_VISUAL]] — Calendário — alinhado à navegação nova.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/calendario/page.tsx`.
- `frontend/src/components/InstitutionalCalendarHeader.tsx`.
- `frontend/src/components/InstitutionalCalendarViews.tsx`.
- `frontend/src/components/CalendarEncounterDrawer.tsx`.
- `frontend/src/components/EncounterAgendaSection.tsx`.
- `frontend/src/components/CalendarEncounterForm.tsx`.
- `frontend/src/components/CalendarEncounterEditor.tsx`.
- `frontend/src/components/CalendarExportDialog.tsx`.
- `frontend/src/lib/institutional-calendar.ts`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `docs/workplans/PHASE_1B_D6.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Mês/ano, Hoje, setas, 42 dias, mini-cards até 2 e +N, provisório *, ano com pontos, filtros Todos/Encontros; Eventos/Outros desabilitados | Projeção D.6; filtros não filtram enquanto só Encontros | Médio: dados, navegação ou operação | Nenhuma regra nova; validar visual |
| [Existe] | Drawer agenda, Abrir Encontro completo conforme acesso, editar/oficializar, + e Novo compromisso para gestores | Comandos e permissions D.6 | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Existe] | Exportar público/interno, 3 combinações, preview, publicação e histórico | WeasyPrint e storage privado; BUG-CAL-01 fora GE-8 | Alto: autorização, integridade ou privacidade | Preservar bug conhecido sem corrigir neste pacote |
| [Existe] | Form novo Encontro: nome/tipo/local, dias, Pré opcional, preparatórias, avaliação, aviso conflito consultivo | Contratos D.6; editor existente sem redesign de função | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Barra única, tokens globais, ícones próprios, drawer 640/novo 680, cartões agenda 2×2 | Somente apresentação de capacidades existentes | Baixo: apresentação | Validar visual |
| [Proposta] | Deep link Ver no Calendário abre mês e drawer; ordenação por datas Preparação/Pré/Dias/Pós | Hoje abre mês atual; código inicia pelo Pré | Médio: dados, navegação ou operação | Definir parâmetro e ordenação |
| [Proposta] | Esconder campo Pré-Encontro para Acampamento | Hoje campo aparece para todos; tipo no contrato | Alto: autorização, integridade ou privacidade | Validar regra e compatibilidade |

## Estados
[Existe] estados atuais de consulta e erro; [Proposta] desenho global, sem permissão preservada; não ativar Eventos/Outros. Confirmar vazio e loading no código local.

## Celular
[Existe] grade de pontos, dia escolhido e +; [Proposta] barra inferior e Exportar junto ao título.

## Perguntas em aberto
Confirmar deep link, ordenação e regra Pré/Acampamento. BUG-CAL-01 continua pendente. Como garantir Abrir Encontro não amplia acesso?
