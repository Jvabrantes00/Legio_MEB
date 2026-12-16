# Alpinistas — ficha

**Estado do desenho:** Proposta; forma da exclusão aprovada.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Consultar dados e histórico de uma pessoa, preservando summary/full e distinção entre futuro e realizado.

## Quem vê
Papéis reconhecidos: summary; Fichas, Diretoria, Suporte e superuser: full e gestão. MME tem música/histórico violeiro; Formação histórico formativo; Comunicação gestão de foto. Usar contratos e permissões por operação; não mostrar full por design.

## Referências
- [[../IDENTIDADE_VISUAL]] — Alpinistas — Ficha e Painéis e estados.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/alpinistas/page.tsx`.
- `frontend/src/components/AlpinistaSummaryPanel.tsx`.
- `frontend/src/lib/sia-profile-contracts.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `backend/core/models.py (Alpinista.Status)`.
- `backend/core/permissions.py (AlpinistaQueryPolicy)`.
- `backend/core/serializers.py e views.py`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Proposta] | Página própria /alpinistas/[id] no lugar da janela | Rota/contratos e navegação | Médio: dados, navegação ou operação | Validar rota e retorno |
| [Existe] | Nome, dados pessoais autorizados, contato, filiação, sacramentos, edição e exclusão | Full e summary conforme papel | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Trocar foto/remover, editar música; histórico de Violeiro e Formação | APIs protegidas; gavetas [Proposta] | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | CPF mascarado com Mostrar; Cuidado escondido até Mostrar informações e registro de abertura | CPF full existente; controle/auditoria de leitura não comprovados | Alto: autorização, integridade ou privacidade | Definir permissão, auditoria e minimização |
| [Proposta] | Agora: convite/trabalho em andamento separado de histórico | Consulta contextual e fonte ainda não definida | Médio: dados, navegação ou operação | Homologar proposta e pacote próprio |
| [Existe] | Histórico de Encontros concluídos, trabalho TRABALHOU, Eventos | Histórico existente | Médio: dados, navegação ou operação | Nenhuma regra nova; validar visual |
| [Backend] | Palestras realizadas no histórico formativo | Contrato autorizado | Médio: dados, navegação ou operação | Autorizar ligação/contrato e testes |
| [Proposta] | Linha do tempo única por ano, contadores e filtros; cartão de preenchimento por campos reais | Agregação; definição de campos pela Fichas | Médio: dados, navegação ou operação | Definir quais campos contam e fontes |
| [Proposta] | Mais ações com atalhos e diálogo de exclusão (operação [Existe]) | DELETE, vínculos e estados | Alto: autorização, integridade ou privacidade | Conferir efeito em vínculos; manter decisão visual aprovada |

## Estados
[Existe] janela/edição/exclusão; [Proposta] estados do novo detalhe, cuidado fechado/aberto, carregando/erro/sem permissão, formulário e confirmação com Inativo como alternativa. Não afirmar auditoria de abertura existente.

## Celular
[Proposta] foto, chips, Ligar/Editar, Agora, caminho, acordeões e Ver caminho completo.

## Perguntas em aberto
Quais campos de preenchimento? Efeito de excluir sobre vínculos? Como auditar cuidado? Fontes do Agora e timeline?
