# SIA 2.0 — Fundamentos visuais

Fonte: decisões aprovadas em `IDENTIDADE_VISUAL.md` (10 a 12/12/2026), relatório consolidado de 15/12/2026 e os canvases nas versões homologadas. Quando os desenhos e este texto divergirem, vale o desenho homologado; as divergências conhecidas estão na seção 4.

Legenda:
- **Homologado:** decidido e aprovado pelo responsável humano.
- **Observado:** valor que aparece de forma consistente nos desenhos, mas não foi aprovado como token. Serve de ponto de partida, não de regra.
- **Sugestão não aprovada:** refinamento registrado na conferência de 15/12, aguardando decisão.

## 1. Tokens homologados

### 1.1 Cores

| Papel | Hex | Uso |
|---|---|---|
| Tinta (navy) | `#001C38` | Estrutura, títulos, texto principal, faixa do próximo Encontro |
| Azul de ação | `#005EE9` | Tudo que é clicável, foco, item ativo |
| Vermelho | `#FD1E2E` | Só erro, exclusão e alerta forte (bordas, ícones) |
| Vermelho de texto | `#C8000F` | Texto vermelho sobre branco; botão destrutivo cheio nos diálogos |
| Branco | `#FFFFFF` | Cards e painéis |
| Névoa | `#F6FAFD` | Fundo da aplicação |
| Azul suave | `#EAF1F7` | Seleção, hover, item ativo da navegação, etiqueta "Em preparação" |
| Linha | `#DCE4EC` | Bordas e divisórias |
| Texto secundário | `#4A5B6E` | Rótulos e descrições |
| Sucesso | `#0E7A4D` sobre `#E3F3EB` | Confirmado, completo, ativo, selo [Existe] |
| Atenção | `#A85600`; texto `#8A4700` sobre `#FDF0E1` | Pendente, aviso, selos [Proposta] e Desenho-alvo |

Regras homologadas:
- Azul é ação, não decoração.
- Vermelho é raro: só para erro da própria pessoa e ação destrutiva.
- Âmbar quando o problema não é da pessoa (sistema indisponível, dados desatualizados, aviso).
- Cor de status sempre acompanhada de texto ou forma.
- Cores de domínio (grupos por cor do Quadrante) só aparecem no próprio dado, sempre com o nome por extenso.

### 1.2 Tipografia

- **Plus Jakarta Sans** (600 a 800): títulos e números. Display 32 a 40 px, seção 18 a 20 px, números com `tabular-nums`.
- **Inter** (400 a 700): texto. Corpo 15/24, apoio 13 a 14 px, rótulo 11 a 12 px em caixa alta com espaçamento de 0,12em.
- Campos de formulário no celular com 16 px, para o iOS não aproximar a tela.

### 1.3 Forma

- **Raios:**
  - 12 px em botões e campos;
  - 14 a 18 px em cards;
  - 20 px no topo das folhas inferiores e nos diálogos do celular;
  - pílula (999 px) em chips, filtros e etiquetas.
- **Alvos de toque:** 44 px no mínimo. Nada pode depender só de hover.
- **Cards:** brancos, borda Linha, sombra só quando flutuam (drawer, painel lateral, folha).

### 1.4 Componentes

- **Botões:**
  - primário: azul cheio;
  - secundário: branco com borda Linha;
  - discreto: texto azul;
  - destrutivo: ver a divergência 4.1.
- **Chips de status:**
  - Confirmado: verde;
  - Pendente: âmbar;
  - Em preparação: azul suave;
  - Recusado: vermelho claro;
  - Uso interno: neutro.
- **Selos de capacidade:**
  - [Existe]: verde;
  - [Proposta]: âmbar;
  - Desenho-alvo: âmbar;
  - Referência de design: âmbar.
- **Mini-card do Calendário:** fundo azul suave, borda esquerda `#005EE9`; `*` indica data provisória.
- **Campos:** 48 px no desktop e 50 px no celular, raio 12, rótulo acima e erro embaixo do campo, ligado por `aria-describedby`.

### 1.5 Navegação e cabeçalho

**Desktop (Navegação A, homologada):**
- faixa navy fina com o próximo Encontro (nome, datas, dias que faltam);
- barra branca com símbolo + "SIA", os módulos Início, Alpinistas, Encontros e Calendário (ícone + texto), busca, seletor de pasta (só Diretoria e Suporte) e a conta;
- item ativo com fundo azul suave e o detalhe do ícone em azul;
- conteúdo centralizado, com largura máxima de 1240 a 1360 px;
- dentro do Encontro, as áreas viram abas.

**Celular:**
- cabeçalho branco com SIA, busca e o círculo com as iniciais;
- barra inferior com os 4 módulos, igual em todos os canvases;
- dentro de uma ficha ou de um Encontro, cabeçalho de volta (seta de 44 px + título).

**Identificação:** sempre pessoa + pasta, no formato "Conta de [Nome], Pasta [X]". A conta é individual (ROD-DL-01); a pasta é o ambiente de trabalho.

**Faixas de contexto:**
- "Modo Suporte · Agindo como [pasta]": navy com filete âmbar.
- "Diretoria consultando [pasta]": azul suave, continua como Diretoria e não herda as permissões da pasta.

### 1.6 Sobreposições e mensagens

- **Folha inferior (celular):**
  - véu navy a 32%;
  - cantos de 20 px;
  - alça de 40 × 4 px;
  - título, Fechar de 44 px e botões em largura total.
- **Diálogo centralizado:** para confirmações simples. A variante destrutiva tem filete vermelho no topo.
- **Formulário de confirmação:** quando a confirmação exige um campo (motivo, justificativa), ela vira folha inferior.
- **Painel em tela cheia (celular):** com rodapé fixo, para editores e formulários longos.
- **Painel lateral (desktop):** para consulta rápida, atendimento e edição.
- **Avisos:** caixa com borda e fundo claros, título em negrito e uma frase. Usam `role="alert"` no erro e `role="status"` nos demais.
- **Estados:** carregando (esqueleto), vazio (ícone, título, texto e saída), erro ("Tentar novamente", mantendo os dados), somente consulta, indisponível ou não se aplica. As pranchas de referência são `04-encontros/CelEstados` e `03-alpinistas/EstadosCelular`.

### 1.7 Responsividade

- Celular desenhado a 390 px. Desktop a 1440 px, com conteúdo de até 1240 a 1360 px.
- Tabelas viram listas de linhas com chip de situação e seta.
- Filtros viram atalhos roláveis + folha inferior de filtros e ordem.
- Painel lateral vira folha inferior (consulta curta) ou tela cheia (edição longa).
- "Mais ações" vira folha inferior com a ação destrutiva separada no fim.
- Paginação no celular aparece como "Carregar mais" (pendente de confirmação técnica).

### 1.8 Símbolo e ícones

| Arquivo | Uso | Situação |
|---|---|---|
| `simbolo/simbolo-oficial-cores.svg` | Símbolo oficial nas cores originais (#1D79BC, #D3231E) | Homologado |
| `simbolo/simbolo-negativo-branco.svg` | Negativo branco | Homologado, reservado para o futuro tema escuro |
| `simbolo/simbolo-monocromatico-navy.svg` | PDFs, carimbos, tamanhos pequenos | Homologado |
| `simbolo/simbolo-variante-paleta-sia.svg` | Recolorido com a paleta nova | **Avaliado e descartado.** Mantido só como registro, aparece no board de ícones |

O SVG original parece vetorização automática. Para impressão grande, vale redesenhar com geometria limpa.

`icones/` traz os 18 ícones próprios (v1 aprovada), extraídos do board `canvas-visual-definitivo/html/Icones.dc.html`.

Regras da família:
- grade de 24 px;
- traço de 1,75 com pontas e junções arredondadas;
- um único detalhe de destaque por ícone, que fica azul `#005EE9` quando a área está ativa (`#5B9BFF` em fundo navy).

Os arquivos extraídos têm o traço em `#001C38`, como no board. Na implementação, use `currentColor`, como define `IDENTIDADE_VISUAL.md`. A coordenada de cada traço também está lá.

## 2. Valores observados (não homologados como tokens)

Levantados nos 135 artboards dos seis canvases, sem os 4 do histórico superado. Use como referência de consistência, não como regra.

| Aspecto | O que mais aparece |
|---|---|
| Espaçamentos (`gap`) | 8, 6, 4, 12, 10, 2, 14, 16, 24, 20 px |
| Raios | 999 (pílula), 12, 16, 10, 14, 18 px |
| Tamanhos de fonte | 11, 13, 14, 12, 15 px no texto; 17 a 20 px em títulos de seção; 24 a 32 px em títulos e números |
| Alturas de controle | 44 px (o mais comum), 48 e 50 px em campos, 52 e 56 px em botões principais do celular |
| Sombras | `0 10px 30px rgba(0,28,56,.10)` em cards flutuantes; `0 -10px 30px rgba(0,28,56,.16)` em folhas |

## 3. Sugestões de refinamento não aprovadas (registradas em 15/12/2026)

1. Um só tom de cinza para texto de apoio ou desativado que passe no contraste 4.5:1. Hoje há #8A9AAD, #9AAABB, #8496A9 e #8A9AAB.
2. Fixar `#0047B3` como azul de hover/pressionado (hoje há também #00449F no Calendário e #004BC0 no Login).
3. Verde do texto de sucesso no Login: #0E6B44, contra #0E7A4D nos demais.
4. Etiqueta neutra: #EEF2F6 com texto #4A5B6E na maioria; o Início usa névoa e o Calendário tem um caso em #EEF1F4.
5. Título das folhas: 18 px (Alpinistas, Início) ou 19 px (Encontros).
6. Selo [Proposta] no Calendário (`CelEditor`, `CelNovo`) em azul suave; nos demais canvases é âmbar.
7. Situação de exemplo do AVC: "Agendado" em Encontros e data provisória no Calendário.

## 4. Divergências entre os desenhos e o texto das decisões

1. **Botão destrutivo:** `IDENTIDADE_VISUAL.md` diz "Destrutivo: borda vermelha". Nos diálogos de confirmação do celular de Encontros e Calendário, a ação final é **vermelha cheia** (`#C8000F`). Nos menus e cards, e em Alpinistas, ela é contornada. Na conferência de 15/12, o diálogo do Calendário foi alinhado ao de Encontros (vermelho cheio). Precisa de decisão humana: confirmar se o vermelho cheio vale só para a confirmação final ou se tudo volta à borda vermelha.
2. **`IDENTIDADE_VISUAL.md` desatualizado em três pontos:**
   - descreve "um único acesso" por pasta (retificado pela ROD-DL-01: conta individual);
   - cita textos antigos do login ("Use o acesso da sua pasta.");
   - pergunta se o "Precisa de você" fica na Visão geral do Encontro (retificado pela ROD-DL-22: sai de todas as telas).
3. **Conteúdo mais alto que o quadro:** `03-alpinistas/Pastas` e `04-encontros/Estados` têm conteúdo mais alto que a altura do artboard no canvas. A captura mostra a página inteira.
