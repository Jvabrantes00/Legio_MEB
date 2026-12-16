# SIA 2.0 — Finalização do layout · canvas Calendário

Data: 15/12/2026 · Canvas: https://claude.ai/artifact/6YnAVLp7DMeCrmXKdvbxKs
Base: bloco comum + Prompt 4 (Calendário) de `PROMPTS_FINALIZACAO_POR_ABA_2026-12-15.md`.
Status: **para conferência humana.** Nenhuma tela é declarada homologada.

Antes de desenhar, conferi arquivo a arquivo que o canvas no ar (`1797359904-284e`) era idêntico à minha última publicação (ajuste do chip de 12/12). Não havia edição manual a preservar. Reli também o relatório de 12/12 (`RELATORIO_AJUSTES_CALENDARIO_2026-12-12.md`) e o kit de celular criado hoje no canvas de Encontros (`CelEstrutura`, `CelQuadranteVersoes`), para usar a mesma linguagem. O trabalho foi só de UI/UX: nada em código, repositório, banco ou deploy.

## 1. Artboards novos e alterados

### Novos (9)

| Artboard | Seção do canvas | O que mostra |
|---|---|---|
| `ConsultaPasta` | Painel do Encontro: consulta por pasta e chegada | Mês no desktop visto por Helena Costa · Pasta Formação: sem seletor "Ver", sem Exportar, sem Novo compromisso e sem o "+" dos dias |
| `ChegadaEncontro` | idem | Chegada pelo "Ver no Calendário": mês do Encontro, dias dele destacados (borda navy), aviso "Mostrando março de 2027, mês do Escalada 2027.1", painel aberto com "Aberto pelo Ver no Calendário do Encontro · Voltar ao Encontro" |
| `CelPainel` | idem | 3 celulares: painel do Encontro em tela cheia (Diretoria); agenda provisória com "Oficializar agenda"; consulta da Formação só com "Abrir Encontro completo" |
| `EditorAgenda` | Editar calendário | Desktop: o editor abre no lugar da agenda, dentro do mesmo painel. Dados básicos, dias travados (Encontro em preparação), Pré-Encontro, preparatórias (uma com o selo "Alterado"), avaliação, situação do Encontro com Adiar e Cancelar travados, rodapé fixo com "1 alteração não salva" |
| `CelEditor` | idem | 3 celulares: início do formulário (Salvar desativado); alteração não salva com Adiar e Cancelar travados; diálogo destrutivo "Cancelar o Escalada 2027.1?" |
| `NovoAcampamento` | Novo compromisso: Acampamento e celular | Desktop: o painel de novo compromisso com o tipo Acampamento. Dias sem rótulos sugeridos, sem a parte de Pré-Encontro (no lugar, um aviso tracejado) e uma preparatória |
| `CelNovo` | idem | 3 celulares: dados e dias; Pré-Encontro e preparatórias; tipo Acampamento |
| `CelAno` | ao lado do Ano desktop | 1 celular: os 12 meses em uma coluna, com ponto nos dias ocupados e contagem por mês |
| `CelExportar` | Celular — Exportar e publicar PDF | 4 celulares: escolher escopo e modalidade; prévia pronta; confirmar publicação; publicado e publicações anteriores com download |

### Alterados (6 artboards + índice)

Só dados de exemplo; a composição não mudou.

- **ESPPA no padrão comum.** "ESPPA 2027.1", que estava em abril, virou **ESPPA 2027, de 11 a 13 de junho**:
  - Pré-Encontro em 6/06 e Avaliação em 26/06;
  - as preparatórias de 6/03 e 3/04 continuam e ganham uma 3ª em 22/05.
- **Para não chocar com a ESPPA em junho:**
  - o Acampamento 2027 foi para 8 a 10 de outubro (preparatória em 18/09, Avaliação em 23/10);
  - a "ESPPA 2027.2" de exemplo saiu.
- **Artboards afetados:**
  - `Main`, `Celular` e os fundos de `Drawer`, `Exportar` e `NovoCompromisso` (a ESPPA na grade de março);
  - `Ano` (contagens e pontos de abril, maio, junho, setembro e outubro).
- **`Exportar` (desktop):** a coluna "Por" das publicações passou a mostrar pessoa · pasta ("Ricardo Alves · Diretoria", "Paulo Henrique · Suporte") no lugar da pasta sozinha. Assim fica igual ao celular e à identificação individual (ROD-DL-01).
- **`canvas.json`:**
  - 9 boards novos e 4 títulos de seção;
  - 3 notas novas (mapa de capacidade laranja e 2 notas cinza);
  - o título "Calendário — ano" ficou mais largo para cobrir o celular ao lado.
  - Nenhum board ou nota existente foi removido ou movido.

## 2. Pranchas e componentes compartilhados

**Reaproveitados do canvas de Encontros (mesmo desenho):**

- prancha com celulares de 390 × 844 e legenda com selo;
- cabeçalho do celular (SIA, busca, círculo com as iniciais);
- faixa do próximo Encontro;
- navegação inferior Início · Alpinistas · Encontros · Calendário;
- diálogo destrutivo de borda vermelha;
- selos [Existe] / [Proposta] / Desenho-alvo.

**Criados aqui e usados em todas as pranchas do Calendário:**

- **Painel em tela cheia:** fechar com 44 px, título e subtítulo, conteúdo rolável e rodapé fixo com as ações. Serve para o painel do Encontro, o editor, o novo compromisso e a exportação. Segue a regra da D.6 ("painel de largura total no mobile").
- **Linha de data da agenda:** bloco com dia, dia da semana e mês, mais o título e o complemento. É a mesma linguagem do painel desktop.
- **Opção de toque:** rádio com borda, título e descrição, para escopo e modalidade. Segue o padrão das opções do `CelQuadranteVersoes`.
- **Diálogo de confirmação neutro:** resumo em lista (escopo, período, layout) e as ações Voltar / Publicar.
- **Selo "Alterado"** (âmbar) e borda âmbar para mostrar o campo mudado antes de salvar.
- **Aviso de ausência** (borda tracejada com cadeado): "O Acampamento não tem Pré-Encontro".

**Estados (carregar, vazio, erro, somente consulta, indisponível):**

- Não criei prancha nova. Valem os de `CelEstados` (canvas Encontros), com os textos do Calendário que já existem no código: "Carregando calendário…", "Nenhum compromisso neste período.", "Não foi possível carregar o Calendário. Tentar novamente".
- O aviso de conflito, "Existe outro compromisso em N data(s)…", segue o aviso âmbar.
- O estado de "somente consulta" está desenhado como variante própria (`ConsultaPasta` e o 3º celular do `CelPainel`).

## 3. Versões desktop e mobile contempladas

| Função | Desktop | Celular |
|---|---|---|
| Mês | já existia (`Main`) | já existia (`Celular`) |
| Ano | já existia (`Ano`) | **novo** `CelAno` |
| Consulta por pasta sem gestão | **novo** `ConsultaPasta` | **novo** em `CelPainel` (3º) |
| Painel do Encontro | já existia (`Drawer`) | **novo** `CelPainel` |
| Chegada pelo "Ver no Calendário" | **novo** `ChegadaEncontro` | mesma composição do `CelPainel` aberto (ver seção 5) |
| Editar calendário | **novo** `EditorAgenda` | **novo** `CelEditor` |
| Novo compromisso | já existia (`NovoCompromisso`) | **novo** `CelNovo` |
| Novo compromisso · Acampamento | **novo** `NovoAcampamento` | **novo** em `CelNovo` (3º) |
| Exportar e publicar PDF | já existia (`Exportar`) | **novo** `CelExportar` |

## 4. Telas existentes preservadas

- `Main`, `Celular`, `Drawer`, `Exportar`, `NovoCompromisso` e `Ano` mantêm a composição aprovada. Mudaram só os dados de exemplo (seção 1).
- Continuam valendo:
  - o chip pessoa + pasta de 12/12;
  - a navegação superior no desktop e a inferior no celular;
  - a paleta, a tipografia e os ícones.
- As notas antigas (`cap`, `chg`, `mob`, `dw`, `yr`, `nc`) ficaram como estavam, como registro. Nenhum board foi superado; por isso nenhum precisou ser marcado como histórico.
- O layout dos PDFs e as regras de publicação não foram tocados.

## 5. Telas que ficaram pendentes e o motivo

- **Chegada pelo "Ver no Calendário" no celular:** é o `CelPainel` aberto por cima do mês do Encontro. Não ganhou artboard porque a composição não muda. O aviso "Aberto pelo Ver no Calendário · Voltar ao Encontro" entra no topo do painel, como no desktop.
- **Variantes de tipo no novo compromisso (ESPPA e AVC):** usam o mesmo formulário do Escalada, só com os rótulos dos dias em branco (as sugestões existem só para o Escalada). Não repeti a tela.
- **Editor da agenda em agendamento** (com os dias editáveis e "Oficializar agenda"): os dias usam a mesma linha de data + rótulo + remover do Novo compromisso. O botão de oficializar aparece no lugar de Adiar, com o aviso no fim da seção "Situação do Encontro". Não ganhou artboard próprio.
- **Estados de carregar, vazio e erro:** valem os de `CelEstados` (seção 2).

## 6. Pendências para o ARCH

Não bloquearam o desenho e não foram decididas aqui.

1. **Deep link do "Ver no Calendário":**
   - hoje `/calendario` sempre abre no mês atual e não lê parâmetro;
   - é preciso receber o Encontro, abrir o mês do primeiro dia dele, destacar os dias e abrir o painel;
   - falta definir o que acontece se o Encontro não estiver visível para quem chegou.
2. **Ordem das seções da agenda:** o desenho usa Preparação → Pré-Encontro → Dias → Pós-Encontro; o código usa Pré-Encontro → Dias → Preparação → Pós-Encontro. Divergência já registrada em 12/12, ainda em aberto.
3. **Esconder o Pré-Encontro no Acampamento:** hoje o formulário mostra o campo para todos os tipos. Falta também conferir se o backend recusa Pré-Encontro em Acampamento.
4. **Confirmação antes de cancelar o Encontro:** hoje "Cancelar Encontro" chama o comando direto. Falta definir se a confirmação pede motivo e se Adiar também confirma.
5. **Dias travados no editor:** o código só mostra os dias em agendamento, agendado ou adiado. O desenho mostra os dias em modo de leitura, com o aviso. Falta confirmar que o contrato devolve os dias mesmo quando não são editáveis.
6. **Indicador "N alterações não salvas" e o selo "Alterado":** dependem de o editor comparar o rascunho com o estado salvo. O código já sabe se há alteração (`dirty`), mas não conta quantas.
7. **Autoria das publicações:** mostrar pessoa · pasta exige que a listagem devolva o nome e a pasta de quem publicou (hoje registra o usuário).
8. **Filtros Eventos e Outros:** continuam visíveis e desativados, com "em breve" (D.6). Pela ROD-DL-20 a aplicação real não terá botão inoperante. Falta decidir na implementação se eles somem até os módulos existirem.
9. **Abrir a prévia no celular:** é preciso definir como o PDF abre (nova aba, visualizador ou download), com a sessão e a mídia protegida.
10. **Permissões no celular:** seguem as do desktop. Só Diretoria e Suporte veem editar, oficializar, novo compromisso e exportar; publicações internas só para Diretoria e Suporte.

## 7. Versão final do canvas

`1797360332-7fcc`, publicada em 15/12/2026, por cima de `1797359904-284e`.

## 8. Roteiro de conferência visual para o humano

Abrir o canvas e seguir de cima para baixo.

1. **Mês e celular (topo):**
   - a grade de março mostra "ESPPA 2027" no dia 6;
   - a visão do ano tem a ESPPA em junho (11 a 13) e o Acampamento em outubro.
2. **Drawer, exportação e novo compromisso:**
   - na exportação desktop, a coluna "Por" mostra pessoa · pasta.
3. **Calendário — ano:**
   - comparar o `Ano` desktop com o `CelAno` ao lado: pontos, contagens e "Livre" em janeiro.
4. **Painel do Encontro:**
   - `ConsultaPasta`: chip "Helena Costa · Pasta Formação", sem botões de gestão nem "+";
   - `ChegadaEncontro`: dias do Escalada 2027.1 destacados, aviso de mês e "Voltar ao Encontro" no painel;
   - `CelPainel`: rodapé fixo; "Oficializar agenda" só na agenda provisória; a Formação só abre o Encontro.
5. **Editar calendário:**
   - `EditorAgenda` e `CelEditor`: dias travados com aviso;
   - preparatória "Alterado";
   - Adiar e Cancelar travados enquanto há alteração;
   - diálogo de cancelar com cara de ação destrutiva.
6. **Novo compromisso:**
   - `NovoAcampamento` e o 3º celular do `CelNovo`: sem Pré-Encontro e sem rótulos sugeridos.
7. **Exportar no celular:**
   - Publicar desativado antes da prévia;
   - confirmação com escopo, período e layout;
   - publicações com download de 44 px.
8. **Em todas as telas novas:**
   - alvos de toque de 44 px ou mais;
   - situação legível sem depender da cor;
   - navegação inferior igual à dos outros canvases;
   - nenhum "Precisa de você".