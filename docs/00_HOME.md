# SIA/MEB — Contexto do Projeto

Este arquivo é o ponto de entrada da documentação. Ele roteia o contexto; não
substitui os documentos de referência nem os `AGENTS.md` aplicáveis.

## Estado verificado em 2026-11-24

HEAD `7547ad0807a6cb4518805eb9d26302c5ed685ddf` na branch
`sia/roadmap-rebaseline`, publicada segundo verificação Git relatada pelo ARCH.
GE-2A, GE-2B-1 e GE-2B-2 estão implementados. Permanecem pendentes a suíte
PostgreSQL completa no HEAD, o build, a homologação com usuários reais e a
estratégia de migração do legado. Consulte o [README](../README.md), o
[handoff](HANDOFF.md) e o [estado detalhado](PROJECT_STATE.md).

> Nota de 2026-12-15: o estado acima é um snapshot histórico de 24/11/2026 e é
> preservado como registro. O estado vigente da branch `sia/gestao-encontros`
> e a ordem vigente do roadmap estão no [handoff](HANDOFF.md) (atualização de
> 2026-12-15). O layout definitivo foi homologado visualmente em 15/12/2026; a
> implementação não está autorizada.

## Estado atual

> Snapshot histórico de 11/nov/2026 — não descreve o estado atual.

- A Fase 0 está formalmente concluída.
- O Roadmap Re-baseline e sua implementação R.3I estão em andamento.
- R.3I.24 está implementada e validada de forma focada.
- R.3I.25 — Bloco 1 está concluído conforme confirmação do usuário; o
  Bloco 2, Encontristas, ainda não foi iniciado.
- A revalidação PostgreSQL da R.3I.16 e a R.3I.23 continuam abertas.
- Commits locais, não publicados: C0 (Pré-seleção de Encontristas, backend,
  `426b177`) e C1 (R.3I.16-C5 B1, schema e integridade de entrega,
  `1c42f63`). O B1 está commitado, mas não ativado; B2–B4 não estão
  autorizados. Detalhes em [[PROJECT_STATE]].
- A ordem das próximas execuções funcionais ainda não foi definida.

Consulte:

- [[PROJECT_STATE]] — fonte principal do estado corrente;
- [[workplans/R3C_IMPLEMENTATION_PLAN|R.3C.7 — Plano de implementação]] —
  plano detalhado dos estados comprovados, das validações registradas e das
  pendências ainda abertas;
- [[ARCHITECTURE]] — arquitetura corrente;
- [[AUTHORIZATION_MATRIX]] — permissões implementadas;
- [[AGENTS_INDEX]] — alcance das instruções dos agentes.

O contexto arquitetural aprovado da R.3C permanece em:

- [[workplans/R3C_ENCONTROS_ARCHITECTURE|R.3C — Arquitetura do Workspace/Encontristas]];
- [[workplans/R3C_PUBLIC_REGISTRATION_SPEC|R.3C — Ficha pública de Escalada e ESPPA]];
- [[workplans/R3C_ENCONTRISTAS_TECHNICAL_MODEL|R.3C.5 — Modelagem técnica de Encontristas]].

Entrega externa de convites e reconciliação (R.3I.16-C5; C5.3-B1, schema e
integridade, aceito tecnicamente e sem ativação; B2–B4 não iniciados):

- [[workplans/R3I16_C5_ENTREGA_RECONCILIACAO|R.3I.16-C5 — Entrega externa e reconciliação]];
- [[operations/INVITATION_ASYNC|Convites assíncronos — operação]].

## Como carregar contexto

### Regra geral

1. Leia e aplique primeiro os `AGENTS.md` que alcançam o arquivo ou diretório
   da tarefa.
2. Use este arquivo como roteador.
3. Não leia toda a pasta `docs/` por padrão.
4. Carregue somente os documentos relacionados à tarefa atual.
5. Não releia documentos quando a informação necessária já estiver
   suficientemente disponível no contexto da sessão.
6. Amplie a leitura apenas quando surgir evidência de dependência adicional.

### Documentos de domínio e workplans

- `docs/domain/*` registra regras estáveis de domínio.
- `docs/workplans/*` registra execução, progresso, decisões técnicas, testes,
  débitos e histórico de uma fase.
- Não carregue documentos desses dois grupos indiscriminadamente em tarefas de
  outros domínios.

### Roadmap Re-baseline

Se a tarefa envolver a auditoria do roadmap histórico, comparação entre
planejado e implementado, maturidade, checkpoint de produto/arquitetura ou
Roadmap v2, leia:

1. `docs/workplans/ROADMAP_REBASELINE.md`;
2. `docs/PROJECT_STATE.md` somente quando o estado atual for necessário;
3. fontes históricas citadas pelo workplan conforme a etapa em execução.

Não avance de uma etapa R para a seguinte sem o checkpoint previsto.

### Calendário Institucional — fatia de Encontros

Se a tarefa envolver Calendário Institucional, projeção ou agenda de
Encontros, `CalendarioEncontro`, `DiaEncontro`, criação/edição pelo
Calendário, frontend do Calendário, PDF mensal/anual, versões divulgadas ou
histórico de divulgação, leia nesta ordem:

1. `docs/decisions/ADR-001-calendario-institucional.md`;
2. `docs/domain/INSTITUTIONAL_CALENDAR.md`;
3. `docs/workplans/PHASE_1B_D6.md`.

Consulte a documentação e o código do núcleo de Encontros somente quando a
tarefa exigir. Não carregue D.2–D.5 sem dependência real.

### Inscrição, convite e participação em Encontros

Se a tarefa envolver inscrição em Escalada ou ESPPA, convite de Encontro,
confirmação, participação, `CONCLUIU`, `FALTOU`, `DESISTIU` ou criação de
`PerfilAlpinista` por conclusão, leia nesta ordem:

1. `docs/domain/ENCOUNTER_PARTICIPATION.md`;
2. `docs/workplans/PHASE_1B_D2.md`.

Consulte `docs/PROJECT_STATE.md` somente quando o estado global do projeto for
necessário. Carregue outros documentos apenas diante de dependência real da
tarefa.

### Equipes e Trabalho em Encontro

Estado da implementação: [GE-2 — equipe canônica](workplans/GE_2_EQUIPE_CANONICA.md).

Se a tarefa envolver templates ou equipes de Encontro, roles/funções, convite
para trabalhar, alocação, `TrabalhoEncontro`, coordenação, reuniões ou presença
preparatória, autorização contextual da Coordenação Geral ou elegibilidade
para trabalhar, leia nesta ordem:

1. `docs/domain/ENCOUNTER_WORK.md`;
2. `docs/workplans/PHASE_1B_D3.md`.

Consulte `docs/PROJECT_STATE.md` somente quando o estado global for necessário.
Consulte `docs/domain/ENCOUNTER_PARTICIPATION.md` quando houver dependência
direta do `ConviteEncontro` criado na D.2. Não carregue outros domínios sem
evidência de necessidade.

### Formação em Encontros

Se a tarefa envolver palestras, bate-papos, sessões formativas, palestrantes,
palestrante externo, histórico formativo ou Formação em Encontros, leia nesta
ordem:

1. `docs/domain/ENCOUNTER_FORMATION.md`;
2. `docs/workplans/PHASE_1B_D4.md`.

Consulte `docs/domain/ENCOUNTER_WORK.md` somente quando houver dependência
direta de `TrabalhoEncontro`, especialmente para a regra de palestrante no
AVC. Consulte `docs/AUTHORIZATION_MATRIX.md` somente quando a tarefa envolver
permissões. Não carregue outros domínios indiscriminadamente.

### Quadrante de Encontro

O Quadrante tem grupos por cores, versões, PDFs sem saúde e armazenamento protegido; o PDF com saúde está disponível na API e na tela, com aprovação visual informada (D44);
outras partes ainda não foram implementadas. Consulte:

1. [Domínio do Quadrante](domain/ENCOUNTER_QUADRANTE.md);
2. [Plano GE-5](workplans/GE_5_QUADRANTE.md);
3. [ADR-002 — snapshots e saúde](decisions/ADR-002-quadrante-snapshots-saude.md).

### MME e Propostas de Violeiros

Se a tarefa envolver MME, propostas ou pré-equipes de Violeiros, candidatos,
cinco posições ativas, disponibilidade nas propostas, aproveitamento pela
escala oficial ou composição sugerida de um coordenador e quatro integrantes,
leia nesta ordem:

1. `docs/domain/ENCOUNTER_MME.md`;
2. `docs/workplans/PHASE_1B_D5.md`.

Consulte `docs/domain/ENCOUNTER_WORK.md` somente quando houver dependência
direta de `TrabalhoEncontro`, equipe oficial, alocação, elegibilidade ou
histórico de trabalho. Consulte `docs/AUTHORIZATION_MATRIX.md` somente quando a
tarefa envolver permissões. Não carregue outros domínios indiscriminadamente.

### Identidade visual e layout definitivo

Se a tarefa envolver cores, tipografia, navegação, ícones, símbolo, layout de
telas ou a adoção do layout definitivo, leia nesta ordem:

1. `docs/decisions/ADR-003-identidade-visual.md`;
2. `docs/design/IDENTIDADE_VISUAL.md`.
3. `docs/design/LAYOUT_HOMOLOGACAO_2026-12-15.md` (decisões homologadas do
   layout, retificações, divergências e pendências);
4. `docs/design/layout-2026-12/README.md` (proveniência, somente leitura; só
   quando for preciso auditar a origem das decisões).

O ADR-003 não autoriza implementação. Telas não especificadas no documento de
design não devem ser redesenhadas por inferência.

### Arquitetura

Para decisões ou mudanças arquiteturais, consulte:

- [[ARCHITECTURE]]
- [[PROJECT_STATE]]
- [[decisions/ADR-001-calendario-institucional]] para o Calendário
  Institucional e o lifecycle futuro de Encontros.

### Autorização, papéis e dados sensíveis

Para permissions, roles, escopo, privacidade ou dados sensíveis, consulte:

- [[AUTHORIZATION_MATRIX]]
- [[ARCHITECTURE]]

### Backend, domínio e migrations

Para models, migrations, services ou regras de domínio, consulte:

- [[PROJECT_STATE]]
- [[ARCHITECTURE]]
- a decisão ou documentação específica do domínio afetado, quando existir.

Leia também `/backend/AGENTS.md`. Os models, migrations e contratos atuais
continuam sendo a fonte técnica primária da implementação.

### Frontend, BFF e contratos

Leia `/frontend/AGENTS.md` e carregue somente a documentação do contrato,
feature ou fronteira arquitetural afetada. Para autenticação, BFF, mídia ou
summary/full, consulte também [[ARCHITECTURE]] e, quando houver autorização
envolvida, [[AUTHORIZATION_MATRIX]].

### Compatibilidade e regressão da Fase 0

Consulte [[PHASE_0_CLOSURE]] somente quando a tarefa envolver:

- compatibilidade com o baseline estabilizado;
- invariantes ou regressão da Fase 0;
- decisões históricas relevantes para a alteração.

## AGENTS

Os arquivos `AGENTS.md` permanecem em suas posições originais porque a
localização define seu escopo:

- `/AGENTS.md` — projeto inteiro;
- `/backend/AGENTS.md` — backend;
- `/frontend/AGENTS.md` — frontend.

Use [[AGENTS_INDEX]] como mapa de escopo. O índice não substitui a leitura dos
AGENTS aplicáveis.

## Navegação

- [[PROJECT_STATE]] — estado vivo, decisões e roadmap.
- [[ARCHITECTURE]] — fronteiras técnicas e arquitetura corrente.
- [[AUTHORIZATION_MATRIX]] — autorização implementada.
- [[decisions/ADR-001-calendario-institucional]] — decisão do Calendário
  Institucional.
- [[decisions/ADR-003-identidade-visual]] — identidade visual e layout
  definitivo; especificação em [[design/IDENTIDADE_VISUAL]].
- [[PHASE_0_CLOSURE]] — fechamento histórico da Fase 0.
- [[workplans/DEV_SEED]] — dataset controlado para testes manuais em
  desenvolvimento.
- [[AGENTS_INDEX]] — localização e alcance dos guias de agentes.
