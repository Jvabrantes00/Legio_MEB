# SIA 2.0 — Relatório de ajustes · canvas Visual definitivo

Data: 15/12/2026 · Sessão: Visual definitivo (prompt 6) · Base: homologação de 12/12/2026
Status: **para homologação humana.** Nenhuma tela é declarada homologada por ter sido ajustada.

## 1. Canvases e componentes alterados

Só uma alteração foi publicada: versão `1797337103-d150`, arquivo `project/Inscricao.dc.html` (ficha pública, celular, etapa 4 de 5).

Foram lidos e **não alterados**: Main, Dashboard, Workspace, Alpinistas, Mobile e `canvas.json`. Icones, NavA, NavB e NavC não foram abertos, como pedido.

## 2. Comparativo antes/depois

| Componente | Antes | Depois |
|---|---|---|
| Cabeçalho da ficha | "Escalada 2027.1 · 14 a 16 de março" | "Escalada 2027.1 · 12 a 14 de março" (mesma data do canvas Encontros) |
| "Você tem alguma alergia?" | Não / Sim | Não / Sim / **Prefiro não informar** |
| "Tem intolerância ou restrição alimentar?" | Não / Sim | Não / Sim / **Prefiro não informar** |
| "Vai usar algum medicamento…?" | Não / Sim | Não / Sim / **Prefiro não informar** |
| Neurodivergência / condição / apoio | Não / Sim / Prefiro não informar | Sem alteração |

O estilo da nova opção é o mesmo da opção que já existia na pergunta de neurodivergência. Nada mais foi tocado.

## 3. Rastreabilidade

| Alteração | Decisão |
|---|---|
| "Prefiro não informar" nas 3 perguntas de cuidado | ROD-DL-23, pendência "Preservar tri-state e Prefiro não informar conforme R3C". DIVERGENCIAS_LAYOUT DL-25: a ficha preserva "Prefiro não informar para cuidado" e usa binário só em campo binário. |
| Data padronizada | Homologação 12/12, verificação "padronizar dados fictícios da mesma edição". |

Observação: tomei DL-25 como cobrindo as quatro perguntas de cuidado. O texto de R3C não está no pacote. Se o R3C restringir a opção a algumas perguntas, é só retirar nas demais.

## 4. Conferência da inscrição pública (ROD-DL-23)

| Item | Resultado |
|---|---|
| Só Escalada e ESPPA | Conforme: o cabeçalho é "Escalada 2027.1". A variante ESPPA (18 anos ou mais) não está desenhada. |
| Sem login | Conforme: não há conta, entrada nem menção a login. |
| Sem portal, foto ou criação automática de Alpinista | Conforme nesta etapa. |
| Tri-estado dos sacramentos | **Não verificável:** a etapa dos sacramentos não está desenhada neste board. |
| "Prefiro não informar" no cuidado | Corrigido (acima). |
| Sim/Não só em campos binários | Conforme nesta etapa. Alergia, intolerância e medicamento continuam binários com uma terceira saída. |
| Aviso "Nenhuma resposta aqui impede sua participação" | Presente. Coerente com a decisão de aptidão só por faixa etária. |

## 5. Chip / cabeçalho de usuário (ROD-DL-01)

Dashboard, Workspace, Alpinistas e Mobile já mostram **pessoa + pasta**: o seletor "Pasta: Fichas ▾", o avatar "VP" e a saudação "Bom dia, Vinicius". Nenhum dos boards fala em "acesso compartilhado por pasta". O texto "Pasta primeiro: cada pasta abre o sistema e vê o trabalho dela" (Main) continua válido com contas individuais. **Nenhuma alteração foi necessária.**

## 6. Divergências para decisão humana

1. **Boards antigos × retificação da ROD-DL-22.** O Dashboard tem o bloco "Pendências da pasta {{pastaNome}}" com itens e ação, e o Mobile tem "Pendências da pasta". A retificação proíbe pendências e blocos equivalentes. Não removi: são composição de telas aprovadas e a retificação nomeia "Precisa de você". Esses boards são a base de 10/12 e foram superados pelos canvases Início e Encontros, que já não têm o bloco. Opções: (a) remover o bloco dos dois boards; (b) rotular os boards como base histórica, superada pelos canvases Início e Encontros. Sugiro (b), que preserva o histórico.
2. **Workspace × decisões posteriores.** Mostra "22 inscrições aguardam decisão", "Pendentes · aguardando decisão" e o status "Confirmado" do modelo anterior. Isso contradiz a decisão de 12/12 de remover "aguardando decisão" da aptidão. Mesma pergunta do item 1.
3. **Dados de exemplo defasados.** Dashboard, Workspace e Mobile usam "14 a 16 de março", "Chácara Recanto da Paz", "faltam 94 dias", "10 de dezembro", 140 vagas e 128 inscrições. Os canvases atuais usam 12 a 14 de março, Nova Betânia, 90 dias, 60 vagas e 48 confirmados. A agenda do Workspace (14, 15 e 16 de março; Pré-Escalada em 8 de março) também precisaria mudar. Não padronizei esses boards: são muitas trocas em telas aprovadas e alguns valores vêm de código dos artboards. Aprovando, faço em uma única passada.
4. **Padrão de resposta pré-marcada.** A ficha mostra "Não" pré-selecionado em intolerância e medicamento e "Prefiro não informar" pré-selecionado em neurodivergência. É estado de exemplo, mas na aplicação real uma resposta de saúde não deve vir marcada por padrão. Fica registrado para o ARCH.
5. **Etapa 4 de 5 sem as demais.** Ver seção 7.

## 7. Telas ainda não especificadas (sem inventar requisitos)

Ficha pública: etapas 1, 2, 3 e 5 (revisão) e a tela de confirmação final. O tri-estado dos sacramentos e o contato (pelo menos um, regra distinta do cadastro interno) ainda não têm tela. Também faltam os estados de validação e erro, a variante ESPPA e a versão desktop.
Área logada: não há versões mobile de Alpinistas (lista e ficha) nem de Workspace neste canvas. O Mobile cobre só o Início.

## 8. Limites desta sessão

Não houve código, repositório, banco, commit, push ou nota no Obsidian. O registro no Obsidian, com as retificações, é feito à parte. A leitura foi por texto e pelo HTML dos artboards; não conferi a aparência renderizada da etapa alterada. Uma verificação visual da quebra de linha de "Prefiro não informar" em três colunas, em 390 px, fica para a homologação humana.
