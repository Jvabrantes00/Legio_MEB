# Início por pasta

**Estado do desenho:** Aprovado em 12/12; celular e pontos indicados pendentes.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Priorizar trabalho da pasta e o próximo Encontro, sem tarefas manuais ou bloco de pendências. Ordem: saudação, faixa do Encontro, números, bloco, próximas datas e atalhos; Fichas usa quadro ao lado da contagem.

## Quem vê
Hoje Dashboard: Fichas, Diretoria, Suporte e superuser técnico. Outras pastas: Início próprio [Proposta], não concessão automática. Diretoria e Suporte têm seletor alvo, não autorização de impersonação vigente.

## Referências
- [[../IDENTIDADE_VISUAL]] — Início por pasta; Pasta primeiro; Navegação.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/page.tsx`.
- `frontend/src/lib/dashboard-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `frontend/src/components/Sidebar.tsx`.
- `backend/core/views.py (dashboard_stats)`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `docs/domain/ENCOUNTER_MME.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Dashboard existente: totais, ativos/pendentes/inativos, fichas pendentes antigas e próximos Encontros | dashboard-stats; canViewDashboard | Médio: dados, navegação ou operação | Nenhuma regra nova; validar visual |
| [Proposta] | Faixa navy global, barra branca, ícones próprios, busca global e seletor por pasta; barra inferior móvel | Sidebar/layout, capabilities, tokens; busca global sem contrato especificado | Alto: autorização, integridade ou privacidade | Separar aparência de busca e seleção de pasta; ver divergências |
| [Existe] | Fichas: nome/data próximo Encontro; agenda existente | dashboard e calendário | Baixo: apresentação | Nenhuma regra nova; validar visual |
| [Backend] | Fichas: etapa lifecycle, total recebido/cancelado, inscrições/vagas, fila por tipo, convites respondidos/enviados | Workspace/inscrição/campanha; distinguir fila geral de edição | Médio: dados, navegação ou operação | Autorizar ligação/contrato e testes |
| [Proposta] | Fichas: recebidas/canceladas nesta semana, última data, incompletas/mais antiga, fora da faixa e aniversários até Encontro, barras por semana | Agregados reais de inscrição; critérios de incompletude/idade | Alto: autorização, integridade ou privacidade | Definir agregados, idade e critérios |
| [Proposta] | Fichas: reuniões da pasta; retirar Aguardando decisão do quadro (não remover regra de vaga) | Agenda e aptidão | Alto: autorização, integridade ou privacidade | Decisão de aptidão própria; não alterar política |
| [Proposta] | Diretoria: Visão do Movimento, inscrições/vagas, palestrantes confirmados/total e violeiros indicados/vagas, datas por pasta, Ver pasta | Agregados; semântica de confirmação e seleção de pasta | Alto: autorização, integridade ou privacidade | Decidir visibilidade e fontes |
| [Proposta] | Suporte: acessos das pastas, Alpinistas, Em produção; Agir como pasta e faixa de retorno | Identidade, auditoria, autorização; total Alpinistas existente | Alto: autorização, integridade ou privacidade | ADR/pacote de identidade; definir métricas |
| [Proposta] | Formação: palestrantes confirmados/total, sem palestrante, convites aguardando; tabela de palestras | Sessões existentes; estados de convite não comprovados | Alto: autorização, integridade ou privacidade | Definir semântica dos estados e métricas |
| [Backend] | MME: propostas de Violeiros e disponibilidade | PropostaVioleiros; aproveitamento oficial por Fichas | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | MME: números, cards, montar nova equipe e Indicar para retiro no Início | Propostas/convites; não equivale à escala oficial | Alto: autorização, integridade ou privacidade | Definir ação Indicar e fonte das contagens |
| [Proposta] | Comunicação: fotos aguardando revisão, álbuns Rascunho/Publicado | Galeria backend; revisão/álbum/publicação não comprovados | Alto: autorização, integridade ou privacidade | Definir fluxo, sem tornar fotos públicas |
| [Backend] | Secretaria: inventário geral (Material) e entrega individual (EntregaMaterial) | Endpoints existentes; sem tela | Médio: dados, navegação ou operação | Autorizar ligação/contrato e testes |
| [Proposta] | Secretaria: inventário Encontro, quantidade limite/separada, reservas, entrega por equipe e disponibilidade geral | Novo domínio/contrato; sem compras/financeiro | Alto: autorização, integridade ou privacidade | Homologar proposta e pacote próprio |
| [Proposta] | Liturgia: faixa e aviso Área em produção; bloco próprio não decidido | Sem regra de negócio nova | Baixo: apresentação | Definir conteúdo com humano |
| [Proposta] | Ação Social: próxima ação, ações/equipes, progresso e Montar equipe | Não comprovado domínio próprio | Alto: autorização, integridade ou privacidade | Homologar proposta e pacote próprio |
| [Proposta] | Eventos: próximo evento, eventos/equipes e Formar equipe | CRUD atual não prova gestão de equipes; evolução após migração | Alto: autorização, integridade ou privacidade | Adiar conforme roadmap; definir escopo |

## Estados
[Existe] Dashboard atual distingue carregamento/erro/negação conforme código; [Proposta] desenho dos estados, vazios dos blocos e acesso por pasta. Não inventar dados enquanto faltam agregados. Sem Precisa de você, tarefas ou pendências em nenhuma pasta.

## Celular
[Proposta] Início Fichas desenhado; barra inferior 4 módulos. Outras pastas com bloco próprio: não especificado.

## Perguntas em aberto
Quais agregados de cada pasta? Qual semântica de confirmação em Formação? Acesso e seletor? Liturgia? Celular das demais pastas? Definir busca global.

## Observações
### Fichas
Foco inscrições, não escala; fila geral por tipo. Fichas pendentes do Dashboard antigo conta cadastro pendente, não inscrição.

### Diretoria
Visão consolidada e Ver pasta são alvo, sem ampliar acesso.

### Suporte
Agir como pasta é [Proposta], não impersonação existente.

### Formação
Contagens e tabela de palestras, fontes a decidir.

### MME
Propostas não são escala oficial.

### Comunicação
Álbuns/revisão são alvo.

### Secretaria
Dois inventários, sem financeiro.

### Liturgia
Conteúdo não informado.

### Ação Social
Ações/equipes alvo.

### Eventos
Equipes alvo; módulo aprofundado depois da migração.
