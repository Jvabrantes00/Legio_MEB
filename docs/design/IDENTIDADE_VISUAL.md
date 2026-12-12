# Identidade visual e layout definitivo — especificação

Decisão normativa: [[../decisions/ADR-003-identidade-visual|ADR-003]].

As decisões foram aprovadas pelo humano entre 10 e 12/12/2026, conforme
informado. O documento separa o que está **aprovado** do que é **proposta**
aguardando aprovação. As telas foram desenhadas em canvas externos ao
repositório (Claude, privados ao humano), citados apenas como referência. Os
nomes e números das telas são exemplos, não dados reais.

Este documento não autoriza implementação. Regras de interface sobre "quem
vê o quê" não alteram a autorização implementada; consulte
[[../AUTHORIZATION_MATRIX]].

## Personalidade

Jovem, moderna e institucional. Sem aparência corporativa rígida e sem "cara
de sistema antigo".

## Cores (aprovado)

| Papel | Hex | Uso |
|---|---|---|
| Tinta (navy) | `#001C38` | Estrutura, títulos, texto principal, faixa do próximo Encontro |
| Azul de ação | `#005EE9` | Tudo que é clicável, foco, item ativo, Encontro |
| Vermelho | `#FD1E2E` | Só erro, exclusão e alerta forte. Texto vermelho sobre branco: `#C8000F` |
| Branco | `#FFFFFF` | Cards e painéis |
| Névoa | `#F6FAFD` | Fundo da aplicação |
| Azul suave | `#EAF1F7` | Itens, seleção, hover, item ativo da navegação |
| Linha | `#DCE4EC` | Bordas e divisórias |
| Texto secundário | `#4A5B6E` | Rótulos, descrições |
| Sucesso | `#0E7A4D` (fundo `#E3F3EB`) | Confirmado, completo, ativo |
| Atenção | `#A85600` (texto `#8A4700`, fundo `#FDF0E1`) | Pendente, aguardando decisão |

Regras:

- Azul é ação, não decoração. Nada de blocos azuis só para enfeitar.
- Vermelho é raro.
- Cor de status vem acompanhada de texto ou forma, nunca sozinha.
- Cores de domínio (ex.: cores dos grupos do Quadrante) aparecem só no
  próprio dado, nunca como cor da interface.
- Os tokens escopados do Calendário (`.institutional-calendar`) já usam esta
  paleta e servem de base para os tokens globais.

## Tipografia (aprovado)

- Títulos e números: **Plus Jakarta Sans** (600–800). Display 32–40, seção
  18–20, números com `tabular-nums`.
- Texto: **Inter** (400–700). Corpo 15/24, apoio 13–14, rótulo 11–12 em caixa
  alta com espaçamento 0,12em.

## Forma e componentes (aprovado)

- Raios: 12px em botões e campos, 14–18px em cards, pílula (999px) em chips e
  filtros.
- Alvos de toque com no mínimo 44px. Nada pode depender só de hover.
- Botões:
  - Primário: azul cheio.
  - Secundário: branco com borda Linha.
  - Discreto: texto azul.
  - Destrutivo: borda vermelha.
- Chips de status: Confirmado (verde), Pendente (âmbar), Em preparação (azul
  suave), Recusado (vermelho claro), Uso interno (neutro).
- Mini-card do Calendário: fundo azul suave, borda esquerda `#005EE9`, sobe
  2px no hover; `*` indica data provisória.
- Cards: brancos com borda Linha e sombra só quando flutuam (drawer, ficha
  lateral).

## Navegação — Alternativa A, barra superior (aprovado)

- **Faixa navy fina** no topo mostrando só o **próximo Encontro** que vai
  acontecer: nome, datas e dias que faltam, vindos do Calendário. Sem link
  "Trocar Encontro".
- **Barra branca** abaixo da faixa:
  - à esquerda, símbolo + "SIA";
  - no centro, módulos com ícone + texto: Início, Alpinistas, Encontros,
    Calendário;
  - à direita, busca, seletor de pasta (só Diretoria e Suporte) e conta da
    pasta.
- Item ativo: fundo azul suave, texto navy e o detalhe do ícone aceso em
  azul.
- Conteúdo centralizado, com largura máxima de 1240–1360px.
- Dentro de um Encontro, as áreas viram abas: Visão geral, Encontristas,
  Pré-Encontro, Equipe e Formação, Quadrante e Fotos. Os Violeiros ficam
  dentro da Equipe e Formação, como uma das equipes de trabalho. Cada pasta vê
  só as abas dela (ver "Encontros").
- No celular: barra inferior com os 4 módulos.
- A sidebar lateral está aposentada. As alternativas B (trilho flutuante) e C
  (sidebar clara) foram avaliadas e ficam só como registro.

## Pasta primeiro (aprovado como regra de interface)

Quem usa o SIA são as pastas: Fichas, Diretoria, Suporte, Formação, MME,
Comunicação, Secretaria, Liturgia, Ação Social e Eventos. O Início mostra
primeiro os números e as pendências da pasta.

- Cada pasta tem **um único acesso**, compartilhado pelos seus coordenadores,
  e vê só a própria área.
- A **Diretoria vê todas as pastas**.
- O **Suporte gerencia o sistema e pode ver e fazer a função de qualquer
  pasta**.
- O seletor de pasta da barra superior só aparece para a Diretoria ("Ver
  pasta") e para o Suporte ("Agir como pasta", com faixa de aviso enquanto age
  como outra pasta).

Divergências com o implementado, que exigem decisão de arquitetura e pacote
próprios antes da interface:

- o acesso único por pasta, porque hoje a autenticação é por usuário com
  papéis;
- o "agir como pasta" do Suporte, que não existe no backend;
- a visibilidade por pasta descrita aqui deve ser conferida, item a item,
  contra a [[../AUTHORIZATION_MATRIX]].

## Início por pasta (aprovado em 10/12/2026)

Referência visual: canvas "SIA 2.0 — Início por pasta", com telas desktop de
todas as pastas, a Fichas no celular e uma prancha-resumo "O que cada pasta
vê".

Estrutura comum a todas as pastas:

1. **Próximo Encontro:** dias que faltam (do Calendário) e a etapa atual.
2. **Precisa de você**, ao lado da contagem: pendências automáticas e tarefas
   manuais criadas pela pasta, com filtro Todas / Automáticas / Da pasta. Chips
   Atrasada (vermelho claro), Esta semana (âmbar) e Próxima (azul suave).
   Tarefa manual tem ação "Concluir".
3. **Números da pasta:** 3 ou 4 cartões que abrem a lista já filtrada.
4. **Próximas datas** da pasta (mini-cards do Calendário) e **Atalhos**.
5. **Nova tarefa:** título, prazo e "quem faz" em texto livre, já que o
   acesso é compartilhado. No celular vira botão flutuante.

Ordem da tela: cabeçalho ("Olá, [pasta]" + botão Nova tarefa) → contagem +
"Precisa de você" → números → **bloco da pasta** (largura total) → próximas
datas + atalhos.

O que muda por pasta:

- **Fichas:** inscrições, decisões, lista de espera e **todos os convites**.
  Números Inscrições, Aguardando decisão, Lista de espera e Convites
  (respondidos/enviados). Não tem bloco próprio.
- **Diretoria:** "Visão do Movimento". O seletor mostra "Ver: Todas as
  pastas". Tabela de pendências por pasta (atrasadas, da semana, abertas, link
  "Abrir"). O cartão da contagem traz um resumo de Inscrições, Palestrantes,
  Violeiros e Tarefas abertas. Datas do Movimento inteiro, cada uma com o nome
  da pasta.
- **Suporte:** gerencia tudo e pode agir como qualquer pasta. O seletor mostra
  "Agir como". O bloco "Agir como pasta" é uma grade com as 9 pastas e as
  pendências de cada uma. Pendências atrasadas de outras pastas aparecem com o
  botão "Agir como [pasta]". Enquanto age como outra pasta, aparece uma faixa
  navy fixa: "Você está agindo como Fichas · Voltar ao Suporte" (ainda não
  desenhada).
- **Formação:** só o controle dos palestrantes. Números Palestrantes
  (confirmados/total), Sem palestrante e Convites aguardando. O bloco é uma
  tabela de palestras com palestrante, situação (Confirmado, Convidado,
  Pendente) e ação.
- **MME:** indica violeiros para a equipe do retiro e tem um bloco próprio
  para montar equipes pré-definidas de violeiros. Números Violeiros, Equipes
  prontas e Indicados para o retiro. O bloco tem a barra de progresso da equipe
  do retiro e cards das equipes pré-definidas, com chips dos violeiros, status
  (Indicada, Pronta, Falta 1), "Indicar para o retiro" e um card tracejado
  "Montar nova equipe".
- **Comunicação:** só as fotos (galeria). Não cuida de convites. Números Fotos
  do último Encontro, Aguardando revisão e Álbuns publicados. O bloco mostra a
  grade de fotos aguardando revisão e a lista de álbuns (Rascunho / Publicado).
- **Secretaria:** materiais. Não faz o check-in do Pré-Encontro. Números Itens
  prontos, Faltando e Compras pendentes. O bloco tem a barra de progresso da
  lista e uma tabela com item, quantidade, situação (Pronto, Em separação,
  Falta comprar) e quem cuida.
- **Liturgia:** aviso "Em produção". Contagem e "Tarefas da pasta" (só
  tarefas manuais, sem filtro), mais um painel tracejado "A área da Liturgia
  está em produção". Não tem números.
- **Ação Social:** cria as próprias ações e monta as equipes delas. O cartão
  da contagem mostra também a **próxima ação social**. O bloco "Ações e
  equipes" lista cada ação com a data, o progresso da equipe, o status e o
  botão "Montar equipe". Botão "Nova ação".
- **Eventos:** forma as equipes dos eventos propostos pelo Movimento. O cartão
  da contagem mostra também o **próximo evento**. O bloco "Eventos e equipes"
  segue o mesmo formato, com o botão "Formar equipe".

Em aberto:

- Confirmar se Ação Social e Eventos mantêm a segunda contagem (próxima ação /
  próximo evento).
- Versões de celular das pastas com bloco próprio.
- Desenhar a faixa "agindo como" do Suporte.
- Tarefas manuais, materiais da Secretaria, ações da Ação Social e equipes de
  Eventos dependem de domínios ainda não implementados.

## Encontros — lista e Visão geral (proposta de 12/12/2026, aguardando aprovação)

Referência visual: canvas "SIA 2.0 — Encontros", com a lista e a Visão geral
no desktop e no celular e a prancha "O que cada pasta vê no Encontro".

Regras do domínio que moldam as telas:

- Há 4 tipos: Escalada e ESPPA (inscrição pública, 9 palestras, equipe com
  Dirigentes), AVC (convite direto, 11 bate-papos dados por quem trabalha no
  AVC, sem Dirigentes) e Acampamento (convite direto, sem Formação, equipes
  próprias e sem Violeiros).
- 7 status: Em agendamento e Adiado (âmbar), Agendado e Em preparação (azul
  suave), Em andamento (verde), Cancelado (vermelho claro), Finalizado
  (neutro).
- A inscrição fica numa fila geral por tipo, não no Encontro. As vagas são
  definidas por Encontro antes de abrir as inscrições.

Decisões de produto informadas pelo humano em 12/12/2026:

- O **Pré-Encontro** é o primeiro contato dos encontristas com a equipe e é
  diferente das reuniões preparatórias da equipe. Nele a Fichas confere os
  dados da inscrição e a Comunicação tira as fotos que vão para o perfil da
  pessoa. A Secretaria não faz o check-in.
- Escalada, ESPPA e AVC têm Pré-Encontro; o Acampamento não tem (a aba some).
- O **Quadrante** é o quadro com os encontristas por grupos de cor, as equipes
  e os palestrantes, que também é impresso.
- Quem entra no Encontro: Fichas, Diretoria e Suporte veem tudo; Formação só
  as palestras; MME só as propostas de violeiros (dentro da Equipe);
  Comunicação as fotos do Encontro e as fotos do perfil no Pré-Encontro.
  Secretaria, Liturgia, Ação Social e Eventos não entram no Encontro.
- A Fichas não vê a aba Fotos por enquanto, como na matriz. Pode mudar depois.
- Os **Violeiros ficam dentro da equipe de trabalho**, sem aba própria. As
  propostas do MME aparecem na aba Equipe e Formação; para o MME essa aba se
  chama só "Violeiros".

Lista de Encontros:

- Cards de **Em andamento e próximos** com tipo, nome, datas (com `*` se
  provisória), status, dias que faltam e 3 linhas de progresso
  (confirmados/vagas, equipe, palestras). Sem vagas definidas, o card mostra
  "Definir antes das inscrições" em âmbar.
- **Histórico** em tabela, uma por ano (Encontro, tipo, datas, concluíram,
  status, Abrir), com "Mostrar 2025".
- Filtros em chips por tipo, busca e status. "Novo Encontro" só para
  Diretoria e Suporte.
- No celular: chips roláveis, cards compactos e histórico em lista.

Encontro › Visão geral:

- Cabeçalho: caminho, tipo e forma de entrada, status, nome, datas, local e
  vagas; botões "Ver no Calendário" e "Mais ações"; linha de etapas
  Agendamento → Agendado → Em preparação → Em andamento → Finalizado, com os
  dias que faltam.
- Abas com contagem (azul suave) ou alerta (âmbar). No AVC e no Acampamento,
  "Encontristas" vira "Convidados"; no Acampamento a aba vira só "Equipe", não
  há equipe de Violeiros e o Pré-Encontro some. Para a pasta Formação a aba
  Equipe e Formação se chama "Formação"; para o MME, "Violeiros".
- "Como está cada frente": 6 cartões (Encontristas, Pré-Encontro, Equipe de
  trabalho, Formação, Quadrante, Reuniões preparatórias), cada um com ícone,
  pasta responsável, número, barra e chips. O de Pré-Encontro mostra dados
  conferidos e fotos do perfil; o de Equipe inclui os Violeiros. Cada cartão
  abre a aba.
- Lateral: "Precisa de você" deste Encontro, "Datas do Encontro" (mini-cards
  do Calendário) e dados (vagas, local, entrada, faixa etária).
- No celular: etapa atual em barra de 5 segmentos, abas roláveis, frentes em
  lista com barra.

## Símbolo (aprovado)

- **Oficial:** símbolo do pé nas cores originais (azul `#1D79BC`, pé branco,
  corações `#D3231E`), com fundo transparente fora do círculo. O arquivo atual
  `backend/core/static/core/branding/logo-escalada.svg` tem fundo branco nos
  cantos; a versão limpa ainda não está no repositório.
- **Negativo** (branco sobre navy): reservado para o futuro tema escuro.
- **Monocromático:** para PDFs, carimbos e tamanhos pequenos.
- A versão recolorida com a paleta nova foi avaliada e descartada.
- O SVG original parece vetorização automática. Para impressão grande, vale
  redesenhar com geometria limpa.

## Ícones próprios (v1 aprovada)

Regras da família:

- Grade de 24px com 2px de respiro.
- Traço de 1,75 com pontas e junções arredondadas.
- Cada ícone tem um único **detalhe de destaque**: contorno no estado normal e
  preenchido em `#005EE9` quando a área está ativa (em fundo navy,
  `#5B9BFF`).
- O coração do símbolo reaparece em Convites e Ação Social.
- Não há cor por categoria: a cor vem do estado, não do ícone.
- Substituem `lucide-react` na navegação e nas áreas. O
  `EncounterCategoryIcon` da D.6 deve ser reconciliado com o ícone
  `encontros` quando houver pacote.

Geometria (viewBox `0 0 24 24`, `fill="none"`, `stroke="currentColor"`,
`stroke-width="1.75"`, `stroke-linecap="round"`, `stroke-linejoin="round"`).
`rect` = `x y largura altura rx`; `circle` = `cx cy r`.

- **inicio** — Início
  - path `M4 10.2 12 4l8 6.2V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19z`
  - path `M10 20.5v-5a2 2 0 0 1 4 0v5` [destaque]
- **alpinistas** — Alpinistas
  - circle `12 8 3.5` [destaque]
  - path `M5 20c.9-3.7 3.6-5.8 7-5.8s6.1 2.1 7 5.8`
- **encontros** — Encontros
  - path `M2.5 20 9.5 8.5l3.6 5.6 2.4-3.6L21.5 20z`
  - path `M15.5 10.5V3.5`
  - path `M15.5 3.5h4l-1.2 1.6 1.2 1.6h-4z` [destaque]
- **calendario** — Calendário
  - rect `3.5 5 17 15.5 3`
  - path `M3.5 10h17M8.5 3v4M15.5 3v4`
  - circle `15.5 15 1.8` [destaque]
- **equipes** — Equipes
  - circle `12 7.5 2.8` [destaque]
  - path `M7.2 18.5c.6-2.9 2.5-4.6 4.8-4.6s4.2 1.7 4.8 4.6`
  - circle `5.5 10 2`
  - circle `18.5 10 2`
  - path `M2.5 18c.3-1.7 1.2-3 2.6-3.5M21.5 18c-.3-1.7-1.2-3-2.6-3.5`
- **formacao** — Formação
  - path `M12 6.5C10.2 5 7.6 4.5 4 4.8v13.4c3.6-.3 6.2.2 8 1.8 1.8-1.6 4.4-2.1 8-1.8V4.8c-3.6-.3-6.2.2-8 1.7z`
  - path `M12 6.5V20`
  - path `M15 4.4v5l1.5-1.1L18 9.4v-5` [destaque]
- **quadrante** — Quadrante
  - rect `4 4 7 7 2`
  - rect `13 4 7 7 2`
  - rect `4 13 7 7 2`
  - rect `13 13 7 7 2` [destaque]
- **preencontro** — Pré-Encontro
  - rect `5 4.5 14 16 2.5`
  - path `M9 3h6v3H9z`
  - circle `12 13.2 3.6` [destaque]
  - path `M10.4 13.3l1.1 1.1 2.2-2.3` [check branco no ativo]
- **ficha** — Ficha de inscrição
  - path `M6.5 3.5h7l4.5 4.5v11a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 5 19V5a1.5 1.5 0 0 1 1.5-1.5z`
  - path `M13.5 3.5V8H18z` [destaque]
  - path `M8.5 12.5h7M8.5 16h5`
- **convites** — Convites
  - rect `3 6 18 13 2.5`
  - path `m3.5 7.5 8.5 6 8.5-6`
  - path `M12 16.6c-1.3-.9-2.2-1.6-2.2-2.5 0-.6.5-1.1 1.1-1.1.5 0 .9.3 1.1.6.2-.3.6-.6 1.1-.6.6 0 1.1.5 1.1 1.1 0 .9-.9 1.6-2.2 2.5z` [destaque]
- **musica** — MME · Música
  - path `M9.5 17.5V5.5l10-2v12`
  - circle `7 17.5 2.5` [destaque]
  - circle `17 15.5 2.5` [destaque]
- **galeria** — Comunicação · Galeria
  - rect `3 4.5 18 15 2.5`
  - path `m3.5 17 5-5 4 4 2.5-2.5 5.5 5`
  - circle `15.5 9 1.8` [destaque]
- **materiais** — Secretaria · Materiais
  - path `M3.5 8 12 3.5 20.5 8v8.5L12 21l-8.5-4.5z`
  - path `M3.5 8 12 12.5 20.5 8M12 12.5V21`
  - path `M7.4 5.8 9.6 4.6l8.4 4.5-2.2 1.2z` [destaque]
  - path `M15.8 10.3v3.2`
- **liturgia** — Liturgia
  - path `M12 3v18M7 8.5h10`
  - circle `12 8.5 1.6` [destaque]
  - path `M5 21h14`
- **acaosocial** — Ação Social
  - path `M12 11.2c-2-1.4-3.4-2.6-3.4-4.1 0-1.1.9-2 2-2 .6 0 1.1.3 1.4.8.3-.5.8-.8 1.4-.8 1.1 0 2 .9 2 2 0 1.5-1.4 2.7-3.4 4.1z` [destaque]
  - path `M3 14.5h2.5l3 2.5h4.5a1.5 1.5 0 0 0 0-3H10`
  - path `M13 14h3.5l3.5-2.5 1 1.3-4.5 4.2H12M3 20h3`
- **eventos** — Eventos
  - path `M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.2a2.8 2.8 0 0 0 0 5.6V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.2a2.8 2.8 0 0 0 0-5.6z`
  - path `m12 8.6 1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z` [destaque]
- **ajustes** — Configurações
  - path `M4 7h9M17 7h3M4 17h3M11 17h9`
  - circle `15 7 2` [destaque]
  - circle `9 17 2`
- **sair** — Sair
  - path `M14 4h3.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H14`
  - path `M10 8l-4 4 4 4M6 12h9`

## Superfície pública — ficha de inscrição (aprovado)

- Isolada da área logada: sem menu.
- Topo navy com o símbolo centralizado e cartões brancos sobrepostos.
- Etapas com barra de progresso.
- Escolhas Sim/Não em controle segmentado.
- Tom acolhedor, por exemplo: "Nenhuma resposta aqui impede sua
  participação."
- Aviso de privacidade discreto com cadeado.

## Estado das telas

| Tela | Estado |
|---|---|
| Fundamentos, navegação, símbolo, ícones, ficha pública | Aprovado |
| Início / Dashboard por pasta | Aprovado no desktop; itens em aberto acima |
| Encontros — lista | Proposta, aguardando aprovação |
| Encontro › Visão geral | Proposta, aguardando aprovação |
| Alpinistas — lista e ficha completa | Não especificada |
| Encontro › Encontristas (inscrições, decisões, convites, lista de espera) | Não especificada |
| Encontro › Pré-Encontro (dados com a Fichas, fotos do perfil com a Comunicação; não existe no Acampamento) | Não especificada |
| Encontro › Equipe e Formação (Violeiros e propostas do MME, reuniões preparatórias, presença) | Não especificada |
| Encontro › Quadrante (grupos por cores, equipes e palestrantes; também impresso) | Não especificada |
| Encontro › Fotos (galeria da Comunicação) | Não especificada |
| Calendário | Aprovado na D.6; só alinhar à navegação nova |
| Ficha pública — demais etapas, revisão e confirmação | Não especificada |
| Login | Não especificada |

Telas não especificadas não devem ser redesenhadas por inferência.
