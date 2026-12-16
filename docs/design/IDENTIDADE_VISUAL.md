# Identidade visual e layout definitivo — especificação

Decisão normativa: [[../decisions/ADR-003-identidade-visual|ADR-003]].

As decisões foram aprovadas pelo humano entre 10 e 12/12/2026, conforme
informado. O documento separa o que está **aprovado** do que é **proposta**
aguardando ajustes. As telas foram desenhadas em canvas externos ao
repositório (Claude, privados ao humano), citados apenas como referência. Os
nomes e números das telas são exemplos, não dados reais. O funcionamento atual
do sistema está no relatório funcional do GE-8 e nos documentos de domínio.

Este documento não autoriza implementação. Regras de interface sobre "quem
vê o quê" não alteram a autorização implementada; consulte
[[../AUTHORIZATION_MATRIX]].

## Escopo e relação com o repositório

- A linguagem aprovada no Calendário (D.6D) passa a valer para o **sistema
  inteiro**. Isso substitui a restrição "sem aplicação antecipada de nova
  paleta" de `docs/workplans/PHASE_1B_D6.md`.
- O tema antigo (`escalada.azul #0071BC`, `escalada.vermelho #ED1C24`, sidebar
  azul sólida "SIA.MEB") está **aposentado** para telas novas.
- Pendente no código: tokens globais no `tailwind.config.ts`, ícones como
  componentes e as demais telas. Os SVGs do símbolo estão em
  `frontend/public/brand/`.

## Princípio: desenho-alvo e capacidade atual (decisão de 12/12/2026)

O layout desenha o **SIA que queremos ter**, não só o que a tela atual mostra.
Pode incluir dados e ações que ainda não existem no backend ou que existem no
backend sem estar ligados ao frontend, desde que façam sentido para o
Movimento. Exemplos aprovados: o preenchimento da equipe por função, os grupos
do Quadrante com a quantidade de pessoas, a aba Fotos, o Início por pasta.

O que o relatório funcional pede, e continua valendo:

- Nada **mirabolante**: sem finanças, rankings, pontuação de pessoas,
  distribuição automática, sugestões por IA ou métricas sem fonte possível.
- As regras do domínio continuam valendo: os tipos de Encontro, o lifecycle, a
  diferença entre convite, confirmação, alocação e resultado, a privacidade do
  summary e do full, a saúde protegida, e os grupos (Pré-Encontro numerado,
  cores dos três dias e pós-Encontro) separados.
- Cada elemento de cada tela é marcado com o seu estado, para nenhum agente
  achar que uma ideia de tela já existe:
  - **[Existe]**: funciona hoje na interface.
  - **[Backend]**: existe no backend, sem tela ou sem ligação com o frontend.
  - **[Proposta]**: ainda não existe; desenho-alvo que depende de
    implementação.
- Cada conversa de aba começa com um mapa rápido no código (componentes,
  contratos, BFF, backend) para fazer essa marcação, e registra no documento
  quais partes são proposta.
- A Visão geral e os cards podem mostrar barras e contagens, desde que cada
  número venha de uma contagem real ou planejada (ex.: vagas preenchidas /
  vagas da equipe), nunca um percentual de "prontidão" inventado.
- A geração do Quadrante não ganha barra de progresso, porque não há fonte
  real de progresso. O layout dos PDFs não muda com o novo visual.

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
  - Destrutivo: borda vermelha. (Estados e confirmação: ver o [Adendo de tokens de 16/12/2026](#adendo-de-tokens-homologados-16122026).)
- Chips de status: Confirmado (verde), Pendente (âmbar), Em preparação (azul
  suave), Recusado (vermelho claro), Uso interno (neutro).
- Mini-card do Calendário: fundo azul suave, borda esquerda `#005EE9`, sobe
  2px no hover; `*` indica data provisória.
- Cards: brancos com borda Linha e sombra só quando flutuam (drawer, ficha
  lateral).

## Navegação — Alternativa A, barra superior (aprovado)

- **Faixa navy fina** no topo mostrando só o **próximo Encontro** que vai
  acontecer: nome, datas e dias que faltam, vindos do Calendário. Sem link
  "Trocar Encontro" (decisão de 10/12/2026).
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
  Pré-Encontro, Equipe e Formação, Quadrante e Fotos (Fotos acrescentada em
  12/12/2026). Os Violeiros ficam dentro da Equipe e Formação, como uma das
  equipes de trabalho. Cada pasta vê só as abas dela (ver "Encontros").
- No celular: barra inferior com os 4 módulos.
- A sidebar lateral está aposentada. As alternativas B (trilho flutuante) e C
  (sidebar clara) foram avaliadas e ficam só como registro.

## Pasta primeiro

Quem usa o SIA são as pastas: Fichas, Diretoria, Suporte, Formação, MME,
Comunicação, Secretaria, Liturgia, Ação Social e Eventos. O Início mostra
primeiro o próximo Encontro e os números da pasta.

- Cada pasta tem **um único acesso**, compartilhado pelos seus coordenadores,
  e vê só a própria área. **[Proposta]**: hoje o acesso é por usuário com
  papéis, e um usuário pode ter mais de um papel; exige decisão de
  arquitetura.
- A **Diretoria vê todas as pastas**.
- O **Suporte gerencia o sistema e pode ver e fazer a função de qualquer
  pasta**.
- O seletor de pasta da barra superior só aparece para a Diretoria ("Ver
  pasta") e para o Suporte ("Agir como pasta", com faixa de aviso enquanto age
  como outra pasta). **[Proposta]**: o "agir como" não existe no backend.

Divergências com o implementado, que exigem decisão de arquitetura e pacote
próprios antes da interface:

- o acesso único por pasta, porque hoje a autenticação é por usuário com
  papéis;
- o "agir como pasta" do Suporte, que não existe no backend;
- a visibilidade por pasta descrita aqui deve ser conferida, item a item,
  contra a [[../AUTHORIZATION_MATRIX]].

> **[Superado em 15/12/2026]** O acesso único por pasta e o "agir como pasta" do Suporte, tratados acima como divergências em aberto, estão superados pelas decisões ROD-DL-01 (contas individuais), ROD-DL-02 e ROD-DL-03/03.1; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico. Nada aqui autoriza implementação.

## Início por pasta (aprovado em 12/12/2026, todas as pastas)

Referência visual: canvas "SIA 2.0 — Início por pasta", com uma página por
setor, telas desktop de todas as pastas, a Fichas no celular, o seletor da
Diretoria aberto e a prancha-resumo "O que cada pasta vê". Os nomes e números
das telas são só exemplos.

Capacidade atual (12/12/2026): o Dashboard **[Existe]** só para Diretoria,
Fichas e Suporte, com total de Alpinistas, ativos/pendentes/inativos, fichas
pendentes e próximos Encontros. O Início das outras pastas e os blocos
próprios são **[Proposta]**, salvo o que cada item abaixo marca.

### Regra geral (decisão de 12/12/2026)

- **Sem "Precisa de você", sem pendências e sem tarefas manuais** em nenhuma
  pasta: cada pasta sabe o que precisa fazer. Saem também os chips Atrasada /
  Esta semana / Próxima, a tabela de pendências por pasta e o botão "Nova
  tarefa".
- Ordem da tela: cabeçalho ("Olá, [pasta]") → **faixa do próximo Encontro**
  (dias que faltam, nome, datas, etapa atual em 5 segmentos e "Ver no
  Calendário", em largura total) → **números da pasta** (3 ou 4 cartões que
  abrem a lista filtrada) → **bloco da pasta** (largura total) → **próximas
  datas** (mini-cards do Calendário) + **atalhos**.
- A Fichas é a exceção: a contagem fica em cartão, ao lado do Quadro das
  fichas.

### Início da Fichas

- **Foco**: inscrições e gestão das inscrições do Encontro, não a equipe de
  trabalho.
- **Próximo Encontro** com os dias que faltam e a etapa atual (a etapa será
  ajustada nos testes do sistema). [Existe] nome e data do próximo Encontro;
  [Backend] status/etapa pelo lifecycle.
- **Quadro das fichas**: só contagens, quatro cartões (2×2), cada um com uma
  data ou referência:
  - Inscrições recebidas, com "N nesta semana" e a data da última. [Backend]
    total no resumo do Workspace; [Proposta] o "nesta semana".
  - Fichas incompletas (cadastro a conferir), com a data da mais antiga.
    [Proposta]: inscrições com conferência cadastral pendente.
  - Fora da faixa etária, com quantas completam a idade até o Encontro e a
    faixa do Encontro. [Proposta]: idade na data do Encontro comparada à
    faixa configurada; é aviso, não bloqueio.
  - Canceladas, com "N nesta semana" e a data da última. [Backend] total;
    [Proposta] o "nesta semana".
- **Inscrições por semana de entrada**: uma linha por semana com barra e
  contagem. [Proposta].
- **Cartões**: Inscrições (de vagas), Lista de espera e Convites
  (respondidos/enviados). [Backend] por Encontro; a lista de espera é a fila
  geral por tipo.
- **Próximas datas**: Encontro e reuniões da pasta, mais Atalhos. [Existe]
  agenda do Encontro; [Proposta] reuniões da pasta.
- Saíram o **"Aguardando decisão"** (a aptidão não depende de decisão; ver
  pendências) e o número **"Fichas pendentes"** do Dashboard atual
  ([Existe]): apesar do nome, ele conta Alpinistas com status "pendente" no
  cadastro antigo, não inscrições. O aviso que importa dele já aparece **na
  montagem da equipe** ([Existe]): ao convidar ou alocar alguém, o sistema
  avisa "Alpinista inativo" ou "atividade não determinada".

### Demais pastas

- **Diretoria**: "Visão do Movimento" com a faixa do Encontro, números
  consolidados (Inscrições/vagas, Palestrantes confirmados/total, Violeiros
  indicados/vagas) e as datas do Movimento inteiro, cada uma com o nome da
  pasta. O **seletor "Ver: Todas as pastas"** no topo abre o Início de
  qualquer pasta, como a pasta vê. [Proposta]: o seletor por pasta.
- **Suporte**: números Acessos das pastas, Alpinistas e Em produção. Bloco
  **"Agir como pasta"** só com o redirecionamento para a área de cada pasta,
  sem contagem de pendências. Enquanto age como outra pasta, uma faixa navy
  avisa "Você está agindo como Fichas · Voltar ao Suporte" (ainda não
  desenhada). [Proposta]: o "agir como".
- **Formação**: números Palestrantes (confirmados/total), Sem palestrante e
  Convites aguardando; bloco com a tabela das palestras (palestrante,
  situação Confirmado/Convidado/Pendente, ação). O humano gostou dos
  lembretes de quantas palestras há, quantas confirmadas e quantas faltam.
- **MME**: números Violeiros, Equipes prontas e Indicados; bloco com a barra
  da equipe do retiro e os cards das equipes pré-definidas (Indicada para
  março, Pronta, Falta 1) e "Montar nova equipe". Pelo repositório, quem
  aproveita as propostas para a equipe oficial é a Fichas; rever o botão
  "Indicar para o retiro" na conversa da aba.
- **Comunicação**: galeria com fotos aguardando revisão e álbuns (Rascunho /
  Publicado).

> **[Superado em 15/12/2026]** CAT-DL-14, opção A: revisão editorial formal, estados Rascunho/Publicado e álbuns personalizados ficam fora da entrega inicial; permanece a galeria interna simples por etapas. O desenho-alvo é preservado; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.

- **Secretaria**: **dois inventários**, porque a Secretaria guarda todos os
  materiais do Movimento:
  - **Inventário do Encontro**: o que vai para aquele Encontro, com a
    quantidade do Encontro como limite (ex.: 95 crachás, 70 textos), quanto
    já foi separado, para qual equipe entregar e a situação (Separado, Em
    separação, Falta no estoque).
  - **Inventário geral do Movimento**: tudo o que a Secretaria guarda (ex.:
    240 crachás, 500 textos impressos), quanto está reservado para o
    Encontro e quanto fica disponível.
  - Números: Separados para o Encontro, Faltam no estoque e Itens no
    inventário geral. Atalhos: Inventário do Encontro, Inventário geral,
    Registrar entrega. Sem compras, fornecedores ou financeiro.
  - Capacidade: [Backend] `Material` (nome e quantidade disponível, base do
    inventário geral) e `EntregaMaterial` (entrega de uma quantidade de
    material a um Alpinista, com data), sem tela. [Proposta] o inventário por
    Encontro com limite, a reserva e a entrega por equipe.
- **Liturgia**: ainda não decidido o que entra. Só a faixa do Encontro e o
  painel "A área da Liturgia está em produção".
- **Ação Social**: a faixa do Encontro mostra também a **próxima ação
  social**; bloco "Ações e equipes" com data, progresso da equipe, status e
  "Montar equipe".
- **Eventos**: a faixa mostra também o **próximo evento**; bloco "Eventos e
  equipes" com "Formar equipe". A Gestão de Eventos só evolui depois da
  migração.

### Pendências para a próxima implementação (registradas em 12/12/2026)

- **Backend somar as inscrições por semana de entrada** (e o "nesta semana"
  de recebidas e canceladas), a partir da data de envio que cada inscrição já
  tem, para alimentar o quadro da Fichas.
- **Rever e tirar o "aguardando decisão da Diretoria" da aptidão do
  Pré-Encontro.** Para o humano, aptidão é só estar na faixa etária do
  Encontro (ex.: Encontro de 15 a 17 anos, quem tem entre 15 e 17 está
  apto). Casos de borda, como fazer 15 anos entre o Pré-Encontro e o
  Encontro, serão refinados com o tempo. Hoje o backend tem a situação
  `AGUARDANDO_DECISAO_DIRETORIA` na aptidão e conta "aguardando decisão" no
  resumo do Workspace.

### Em aberto

- Versões de celular das pastas com bloco próprio.
- Desenhar a faixa "agindo como" do Suporte.
- Decidir o conteúdo da Liturgia.

## Encontros — lista e Visão geral (o humano gostou em 12/12/2026; ajustes pontuais a seguir)

Referência visual: canvas "SIA 2.0 — Encontros", com uma página por área:
"Lista e Visão geral" (lista e Visão geral no desktop e no celular, mais a
prancha "O que cada pasta vê no Encontro"), "Encontristas", "Pré-Encontro",
"Equipe e Formação", "Quadrante" e "Fotos". Cada página tem uma nota amarela
com o mapa de capacidade ([Existe] / [Backend] / [Proposta]).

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
  pessoa. Pelo relatório, a aba também tem check-in, regularização de
  cadastro, pagamento, cuidado, decisão de vagas, PDFs e grupos numerados de 1
  a 6 (diferentes dos grupos por cor).
- Escalada, ESPPA e AVC têm Pré-Encontro; o Acampamento não tem (a aba some).
- O **Quadrante** é o quadro com os encontristas por grupos de cor, as
  equipes e os palestrantes, que também é impresso.
- Quem entra no Encontro: Fichas, Diretoria e Suporte veem tudo; Formação só
  as palestras; MME só as propostas de violeiros (dentro da Equipe);
  Comunicação as fotos do Encontro e as fotos do perfil no Pré-Encontro.
  Secretaria, Liturgia, Ação Social e Eventos não entram no Encontro.
- A Fichas não vê a aba Fotos por enquanto, como na matriz. Pode mudar
  depois.
- Os **Violeiros ficam dentro da equipe de trabalho**, sem aba própria. As
  propostas do MME aparecem na aba Equipe e Formação; para o MME essa aba se
  chama só "Violeiros".
- Mostrar na Visão geral o preenchimento da equipe (completa ou não) e os
  grupos do Quadrante com a quantidade de pessoas foi destacado pelo humano
  como algo a manter.
- A aba **Fotos** é [Proposta]: a galeria existe no backend, sem tela. Vale
  pensar em algo bom para ela.

Lista de Encontros:

- Cards de **Em andamento e próximos** com tipo, nome, datas (com `*` se
  provisória), status, dias que faltam e 3 linhas de progresso
  (confirmados/vagas, equipe, palestras). Sem vagas definidas, o card mostra
  "Definir antes das inscrições" em âmbar.
- **Histórico só com Encontros finalizados**, filtrado por ano (chips 2026,
  2025, 2024 e "Anos anteriores"); cancelados e adiados não entram (decisão
  do humano, 12/12/2026). Tabela com Encontro, tipo, datas, concluíram e
  Abrir. A coluna "concluíram" depende do resultado de participação, hoje
  [Backend].
- Filtros em chips por tipo, busca e status. "Novo Encontro" só para
  Diretoria e Suporte.
- No celular: chips roláveis, cards compactos e histórico em lista com os
  chips de ano.

Encontro › Visão geral (o humano gostou do acompanhamento como está):

- Cabeçalho: caminho, tipo e forma de entrada, status, nome, datas, local e
  vagas; botões "Ver no Calendário" e "Mais ações"; linha de etapas
  Agendamento → Agendado → Em preparação → Em andamento → Finalizado, com os
  dias que faltam. O status vem do lifecycle real, nunca deduzido da data.
- Abas com contagem (azul suave) ou alerta (âmbar). No AVC e no Acampamento,
  "Encontristas" vira "Convidados"; no Acampamento a aba vira só "Equipe", não
  há equipe de Violeiros e o Pré-Encontro some. Para a pasta Formação a aba
  Equipe e Formação se chama "Formação"; para o MME, "Violeiros".
- "Como está cada frente": 6 cartões (Encontristas, Pré-Encontro, Equipe de
  trabalho, Formação, Quadrante, Reuniões preparatórias), cada um com ícone,
  pasta responsável, número, barra e chips. O de Pré-Encontro mostra dados
  conferidos e fotos do perfil; o de Equipe inclui os Violeiros. Cada cartão
  abre a aba. O resumo atual do Workspace já traz capacidade, inscrições,
  pendentes, confirmados, check-ins e aptos do Pré-Encontro, equipes,
  funções, vagas estruturais e preenchidas, e agenda.
- Lateral: "Precisa de você" deste Encontro, "Datas do Encontro" (mini-cards
  do Calendário) e dados (vagas, local, entrada, faixa etária). A regra geral
  do Início tirou o "Precisa de você" das pastas; confirmar se ele fica ou
  sai da Visão geral do Encontro.

> **[Superado em 15/12/2026]** ROD-DL-22 retificada: o "Precisa de você" é removido de todas as telas, sem bloco equivalente; os indicadores próprios das funcionalidades permanecem e não há módulo de tarefas; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.

- No celular: etapa atual em barra de 5 segmentos, abas roláveis, frentes em
  lista com barra.

## Encontros — abas internas (proposta de 12/12/2026, aguardando ajustes)

Feitas com liberdade de desenho a pedido do humano, a partir do branch
`sia/gestao-encontros` (commit `9f375c6`). Componentes de referência:
`EncounterCandidatesPanel`, `EncounterRegistrationConfigCard`,
`PreEncounterCheckin`, `encounter-team/*`, `encounter-formation/*`,
`encounter-color-groups/*`, `encounter-quadrante/*`,
`lib/encounter-workspace-contract.ts`.

### Encontristas (desktop, Fichas)

- Faixa de configuração das inscrições: situação (Abertas), período, vagas,
  faixa etária, "Copiar link da inscrição" e "Editar configuração". [Existe]
- "Caminho dos encontristas": Inscrições → Convidados → Confirmados/vagas →
  Pré-Encontro → Concluíram, com a frase "inscrição não é convite…" e o link
  para a fila do tipo. [Existe] recebidas, pendentes e confirmados; [Backend]
  convidados e concluíram.
- Lista com busca por nome ou telefone, filtros de situação e origem, colunas
  Encontrista (com idade), Situação, Convite, Pré-Encontro, Aptidão (só faixa
  etária; "Não apto · fora da faixa") e Telefone, com paginação. [Existe]
  tudo, exceto a coluna Convite [Backend].
- Seleção em lote com "Convidar para participar" e ficha lateral com dados,
  responsável, paróquia e o caminho da pessoa no Encontro. [Proposta]
  (convite, confirmação e resultado são [Backend]).

### Pré-Encontro (desktop e celular, Fichas; celular da Comunicação)

- Cabeçalho com data, horário, local, "Editar configuração" e PDFs da lista
  operacional e dos dados de cuidado. [Existe]
- **Busca "Quem chegou?" no lugar do botão "Novo atendimento"** (decisão do
  humano, 12/12/2026, para ser mais rápido): campo grande no topo que procura
  entre os inscritos do Encontro e as pessoas cadastradas, por nome, CPF,
  telefone ou nº da inscrição. O resultado já traz a ação: "Registrar
  presença" para quem ainda não chegou, "Abrir atendimento" para quem já está
  presente e "Atender" para pessoa cadastrada sem inscrição. O atendimento
  avulso fica no link "Não achou? Registrar atendimento avulso". A busca da
  tabela sai, porque esta passa a ser a única. [Proposta] a busca unificada;
  as buscas de atendimentos, inscrições e pessoas e as três origens de
  atendimento [Existe].
- Números: Presentes/esperados e Aptos [Existe no resumo]; Pagamento
  pendente, Sem foto e Cuidados a conferir [Proposta].
- Grupos do Pré-Encontro numerados de 1 a 6, com "Sem grupo". [Proposta]: não
  existem no backend.
- Tabela de atendimentos: presença em um toque, pessoa e origem, grupo,
  pagamento, aptidão, foto e cuidados. [Existe], exceto grupo [Proposta].
- Painel do atendimento: dados da inscrição ("Dados conferidos" [Proposta];
  "Regularizar cadastro" [Existe]), aptidão com o aviso de que pagamento,
  foto e cuidados não impedem, pagamento (Pendente/Pago/Isento, forma,
  valor), foto do perfil (capturar), cuidados (ver, marcar como conferido,
  "não representa aprovação médica") e grupo 1–6 [Proposta].
- Celular da Fichas: a mesma busca "Quem chegou?" grande no topo, com o link
  do atendimento avulso logo abaixo (sem botão flutuante); depois a contagem
  de presentes, o filtro "Ainda não chegaram" e a presença em um toque.
- Celular da Comunicação: fotos do perfil com busca, filtro Sem foto/Com
  foto, cards com foto ou câmera e folha inferior com "Capturar foto",
  "Escolher arquivo" e "Usar no perfil". [Existe]. A Comunicação não vê
  saúde, pagamento nem vaga.

### Equipe e Formação (desktop, Fichas)

- A aba ganha quatro seções: Equipes, Convites de trabalho, Formação e
  Presença nas reuniões. [Proposta] a divisão.
- **Equipes**: vagas preenchidas/estruturais [Existe no resumo]; cards por
  equipe com barra, chip Completa / Abaixo da referência, pessoas com função
  e marca de coordenação (`eh_coordenacao`), vagas livres com "Alocar" no
  card [Proposta no card; alocar Existe]; Violeiros com o atalho "3 propostas
  do MME" [Backend]; painel "Aguardando alocação" com os avisos de
  elegibilidade em chip ("Alpinista inativo", "Atividade não determinada").
  [Existe]
- **Convites de trabalho**: tabela de convites com resposta e situação do
  trabalho; painel "Convidar para trabalhar" com o resultado da busca
  mostrando **avisos e bloqueios em destaque** (verde sem avisos, âmbar
  aviso, vermelho bloqueio estrutural como "precisa ter concluído o AVC"),
  função opcional, "Confirmo os avisos" e "Registrar convite com
  confirmação". [Existe]. O SIA só registra o convite; não envia.
- **Formação**: palestras agrupadas por bloco do catálogo (Pré-Escalada,
  Sábado, Domingo), palestrantes Alpinista ou externo, situação
  Planejada/Realizada/Cancelada, "Adicionar palestrante" quando falta.
  [Existe]; o agrupamento por bloco é [Proposta] de apresentação.
- **Presença nas reuniões**: cartões das reuniões e tabela com Presente /
  Justificado / Sem justificativa e justificativa; aviso de que a decisão é
  humana. [Backend].

### Quadrante (desktop)

- "O que entra no Quadrante": contagens de encontristas, grupos por cor,
  equipes e palestras, cada uma vinda do módulo de origem, sem barra de
  progresso. [Proposta] os cartões.
- **Grupos por cor mudam da aba Equipe para o Quadrante** (só de lugar; a
  função [Existe]): colunas por grupo com a cor do dado, contagem e nomes,
  coluna "Sem grupo" com "Atribuir", "Criar grupo". Escalada e ESPPA.
- Versões e PDFs: versão atual e anterior, PDF resumido, detalhado
  (confidencial) e com saúde (cadeado, auditoria); diálogo de motivo sem
  pré-seleção; "Gerar Quadrante" com o aviso de que a versão mais antiga será
  removida. [Existe]. Diretoria só consulta e baixa; Suporte gera em caráter
  excepcional.

### Fotos (desktop, Comunicação)

- Atalho para as fotos do perfil no Pré-Encontro [Existe]; galeria do
  Encontro com "Adicionar fotos", seleção e remoção em lote, substituir e
  área de arrastar [Backend: adicionar, substituir, remover, listar];
  agrupamento por dia [Proposta: precisa guardar o dia de cada foto]; aviso
  de que as fotos ficam protegidas e sem link público.

> **[Superado em 15/12/2026]** O agrupamento por dia, descrito acima, está superado por ROD-DL-14.1: a galeria é organizada por etapa da agenda, com classificação e reclassificação das fotos, fotos ainda sem classificação, envio individual e múltiplo, substituição, remoção e acesso exclusivamente interno e autorizado; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.


### Painéis e estados (12/12/2026)

Página "Painéis e estados" do canvas, com quatro pranchas e a nota de
capacidade. Feita depois de conferir que as abas tinham diálogos e estados no
código que ainda não estavam desenhados.

- **Pré-Encontro**: painel do atendimento em tela cheia no celular, com
  "Voltar à lista" [Existe]; atendimento avulso (nome, nascimento, telefone,
  CPF opcional), aberto pelo link "Não achou?" [Existe o formulário; Proposta
  o link]; regularizar atendimento por inscrição ou pessoa [Existe];
  Pré-Encontro não configurado com o formulário no lugar (horário, local,
  observações) [Existe]; "Não aprovar vaga" em diálogo com botão destrutivo
  [Proposta o diálogo; hoje é um confirm do navegador].
- **Equipe**: alocar com aviso e "Confirmo os avisos"; função sem vagas
  (bloqueio, nada alterado); retirar, definitivo e diferente de desalocar,
  com "Desalocar" ao lado; registrar resultado Trabalhou/Faltou com a nota de
  correção auditada; resposta ao convite com "Esta operação não envia
  mensagem", "Confirmar registro definitivo" e o passo "Iniciar trabalho";
  preparar equipes com prontidão dos modelos e aviso de vínculos legados.
  [Existe] todos.
- **Inscrições, Formação e Quadrante**: configuração das inscrições (vagas,
  idades, abertura, encerramento); cancelar sessão; registrar realização com
  Ministrou/Não ministrou por palestrante; remover versão ao gerar
  (retenção) com "Remover e gerar"; estado "Gerando o Quadrante…" sem barra
  de progresso, com o botão travado. [Existe] todos.
- **Estados das abas**: carregando (esqueleto [Proposta]; "Atualizando…"
  mantendo os dados), vazio (encontristas, inscrições não configuradas,
  atendimentos, convites, sessões, grupos, versões e galeria [Proposta]),
  erro com "Tentar novamente" e "Os dados podem estar desatualizados", sem
  permissão ou só consulta (nenhuma área para o papel, grupos só consulta,
  sem gerar Quadrante, sem PDF com saúde), não se aplica ao tipo ou à etapa e
  modelo legado. [Existe] os estados em texto simples; [Proposta] o desenho.
- Regra de cor: vermelho só para erro e ação destrutiva (Retirar, Não
  aprovar, Cancelar sessão, Remover e gerar); âmbar quando o problema não é
  da pessoa (dados desatualizados, legado, aviso de elegibilidade); azul
  suave para consulta e informação.

## Alpinistas — lista e ficha (proposta de 12/12/2026, aguardando ajustes)

Referência visual: canvas "SIA 2.0 — Alpinistas", com as páginas "Lista"
(lista da Fichas no desktop e no celular, e a lista do MME com o perfil
resumido), "Ficha do Alpinista" (ficha completa no desktop e no celular,
ficha resumida como o MME vê e a confirmação de exclusão), "Cadastro" (editar
cadastro com o erro de CPF, e Novo Alpinista com e-mail já cadastrado),
"Painéis e estados" (gavetas, menu, cuidado aberto, cartão de preenchimento,
estados da lista e filtros no celular) e "O que cada pasta vê". Cada página
tem uma nota amarela com o mapa de capacidade.

Referência no código (branch `sia/gestao-encontros`, commit `9f375c6`):
`frontend/src/app/(painel)/alpinistas/page.tsx` (lista, janelas de cadastro,
ficha, histórico e exclusão), `components/AlpinistaSummaryPanel.tsx`,
`lib/sia-profile-contracts.ts`, `lib/sia-capabilities.ts`,
`backend/core/views.py` (`AlpinistaViewSet`), `backend/core/serializers.py`
(`AlpinistaCompletoSerializer`, `AlpinistaResumoSerializer` e os históricos),
`backend/core/permissions.py` (`AlpinistaQueryPolicy`) e
`docs/AUTHORIZATION_MATRIX.md`.

### Permissões que moldam a aba

- Todas as pastas leem a lista com o **perfil resumido**: nome, foto, idade,
  grupo, WhatsApp, sacramentos, música e responsáveis. Fichas, Diretoria e
  Suporte recebem o **perfil completo** e criam, editam e excluem.
- Foto: Fichas, Diretoria, Suporte e Comunicação. Música (Violeiro e Canta) e
  histórico de violeiro: Fichas, Diretoria, Suporte e MME. Histórico de
  palestras e formativo: Fichas, Diretoria, Suporte e Formação.
- Busca e filtros dependem da pasta. O perfil completo busca por nome,
  e-mail, telefone e grupo e filtra por situação, violeiro, canta e palestrou.
  O MME filtra violeiro e canta; a Formação, palestrou; as demais só buscam
  por nome, telefone e grupo.

### Lista

- Cabeçalho com o total e "Novo Alpinista" (só Fichas, Diretoria e Suporte).
  [Existe]
- Busca no servidor. [Existe]
- Filtros em chips: Situação (Todos, Ativos, Pendentes, Inativos), Música
  (Violeiro, Canta) e Formação (Já palestrou); ordenar por nome, idade ou
  situação. [Backend]: hoje o filtro de situação e a ordenação rodam só nos
  20 nomes da página carregada. Na implementação, usar os filtros do servidor
  que já existem.
- Tabela: Alpinista (foto ou iniciais, nome e e-mail), Idade, Grupo,
  Telefone, Caminho no Movimento ("Fez a Escalada 2021 · 5 trabalhos"),
  Música, Situação e "Mais ações". Os dados já vêm no contrato completo; as
  colunas novas são [Proposta]. A linha inteira abre a ficha.
- Paginação com "Mostrando 1–20 de 1.284". [Existe] anterior, próxima e
  total; [Proposta] os números das páginas.
- Perfil resumido (ex.: MME): sem e-mail, situação e ações; colunas
  Alpinista, Idade, Grupo, WhatsApp e Música, e o aviso "para mudar dados do
  cadastro, fale com a Fichas".
- Celular: busca, chips roláveis, lista com idade, grupo, primeiro Encontro e
  situação, "Carregar mais 20" e o botão flutuante "Novo".

### Ficha do Alpinista

- Vira página própria (`/alpinistas/[id]`) no lugar da janela. [Proposta]
- Cabeçalho: foto com "Trocar foto" [Backend], nome, idade, grupo, primeiro
  Encontro, chips de situação e música, "Editar cadastro" e "Mais ações"
  (Excluir). [Existe], exceto a foto.
- Coluna de dados: Dados pessoais (nascimento e idade, CPF mascarado com
  "Mostrar", grupo, como conheceu), Contato, Filiação e responsáveis, Vida
  sacramental, Música com "Editar" [Backend] e Cuidado e saúde. [Existe] os
  dados; o CPF existe no contrato, mas a ficha atual não mostra.
- **Cuidado e saúde protegido**: fica escondido até "Mostrar informações" e
  diz só quantas informações existem. [Proposta]: hoje aparece direto, com a
  restrição em vermelho. Registrar quem abriu também é proposta.
- **Agora**: convite ou trabalho em andamento num Encontro (ex.: "Confirmou
  que vai trabalhar no Escalada 2027.1 · aguardando alocação"), separado do
  histórico. [Proposta]
- **Caminho no Movimento**: contadores (Encontros feitos, Trabalhos,
  Palestras, Eventos), filtros e uma linha do tempo única, por ano. [Existe]
  Encontros como encontrista, trabalhos com resultado TRABALHOU e Eventos;
  [Backend] palestras realizadas (histórico formativo); [Proposta] juntar
  tudo numa linha do tempo. Só entra o que aconteceu: convite, alocação e
  palestra planejada ficam fora.
- Ficha resumida (MME): aviso de perfil resumido, Contato (idade, grupo e
  WhatsApp), Vida sacramental, Música com "Editar" e o histórico de violeiro
  [Backend]. Na Formação, esse bloco vira o histórico de palestras.
- Exclusão (forma aprovada pelo humano em 12/12/2026): fica em "Mais ações",
  nunca na lista; diálogo "Excluir o cadastro de …?", que sugere Inativo para
  quem só se afastou, com o botão de borda vermelha. [Existe] a exclusão.
  Conferir o que o backend faz com os vínculos antes de implementar.
- Celular: topo com foto, nome, chips e os botões Ligar e Editar; Agora;
  Caminho com os contadores e "Ver o caminho completo"; seções que abrem e
  fecham.

### Cadastro

- Página com índice das seções à esquerda e barra fixa embaixo (Cancelar /
  Salvar alterações). [Proposta]; hoje é uma janela.
- Seções: Identificação (foto, nome, nascimento e CPF, com o erro de
  duplicado [Existe]), Contato (e-mail e telefone obrigatórios, endereço),
  Filiação e responsáveis, Vida sacramental em controle segmentado Sim / Não
  / Não informado, Movimento (grupo em texto livre, como conheceu e situação
  só na edição), Música (Violeiro e Canta: [Backend], aceitos pelo contrato e
  fora do formulário atual) e Cuidado e saúde protegido.
- Erro embaixo do campo e aviso no topo. [Proposta]; hoje é um `alert`.
- Novo Alpinista usa a mesma tela, sem Situação (o cadastro novo começa como
  Pendente). Se o e-mail já existe, o erro diz de quem é o cadastro e oferece
  "Abrir o cadastro de …", para não cadastrar a mesma pessoa duas vezes.
  [Existe] a recusa de e-mail e CPF repetidos; [Proposta] mostrar de quem é.

### Painéis e estados (12/12/2026)

- **Gaveta de música** (MME, Fichas, Diretoria e Suporte): duas chaves,
  Violeiro e Canta, com o aviso de que o histórico de violeiro vem dos
  Encontros. [Backend] a edição; [Proposta] a gaveta.
- **Gaveta de foto** (Fichas, Diretoria, Suporte e Comunicação): prévia
  redonda, arrastar, "Tirar foto", "Escolher arquivo", limite de 5 MB, aviso
  de foto protegida e "Remover foto atual" em vermelho. [Backend] enviar e
  remover; [Proposta] a gaveta.
- **Mais ações aberto**: Trocar foto, Editar música, Mudar situação e,
  separado, Excluir cadastro em vermelho. [Existe] Editar e Excluir;
  [Proposta] os atalhos.
- **Cuidado aberto**: depois de "Mostrar", aparecem os dados, o aviso "aberto
  agora pela pasta Fichas; fica registrado" e "Esconder". [Proposta] o
  esconder e o registro.
- **Cartão de preenchimento do cadastro**: "Faltam 3 dados", barra em
  segmentos (um por campo), "9 de 12 dados preenchidos", a lista do que falta
  com a seção e "Completar cadastro". Fica no topo da coluna direita da ficha
  e só aparece quando falta algo. Conta campos reais, sem percentual.
  [Proposta]; definir com a Fichas quais campos contam.
- **Estados da lista**: carregando (esqueleto), busca sem resultado ("Ver
  todas as situações" e "Limpar busca") e erro ("Tentar de novo", mantendo os
  filtros). [Existe] os três estados em texto simples; [Proposta] o desenho.
- **Filtros e ordem no celular**: folha inferior com ordem (Nome A–Z, Z–A,
  mais novos, situação), situação, música e formação, e "Aplicar". [Backend]
  os filtros.

### Em aberto

- Situação do cadastro: **Confirmado sai da aba** (decisão do humano,
  12/12/2026), porque no cadastro do Alpinista não indica nada; confirmação é
  do convite de um Encontro. Ficam Ativo, Pendente e Inativo. O backend ainda
  aceita `confirmado` em `Alpinista.Status` e no filtro: antes de tirar a
  opção, decidir para onde vão os cadastros que hoje estão como Confirmado.
- O grupo segue como texto livre até a migração dos grupos pós-Encontro.
- Confirmar o comportamento da exclusão no backend.

> **[Superado em 15/12/2026]** ROD-DL-04, opção C: "Confirmado" é retirado do cadastro definitivo (Ativo, Inativo, Pendente); o destino dos registros antigos não foi decidido. CAT-DL-19, opção B: inativação como regra e exclusão definitiva controlada, justificada e auditada; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.


## Calendário — alinhado à navegação nova (proposta de 12/12/2026)

Referência visual: canvas "SIA 2.0 — Calendário", com o mês no desktop
(Diretoria, com o + de um dia em destaque), o mês no celular com um dia
escolhido, o drawer do Encontro, a janela de exportar e publicar PDF, o painel
de novo compromisso e a visão do ano. Notas com o mapa de capacidade e o que
sai da tela atual.

Referência no código (branch `sia/gestao-encontros`, commit `9f375c6`):
`app/(painel)/calendario/page.tsx`,
`components/InstitutionalCalendarHeader.tsx`,
`InstitutionalCalendarViews.tsx`, `CalendarEncounterDrawer.tsx`,
`EncounterAgendaSection.tsx`, `CalendarEncounterForm.tsx`,
`CalendarEncounterEditor.tsx`, `CalendarExportDialog.tsx` e
`lib/institutional-calendar.ts`; decisões em `docs/workplans/PHASE_1B_D6.md`
(UX/UI aprovado, D.6F e D.6G.3).

Regra: as decisões de produto da D.6 continuam valendo. A tela só troca a
aparência para a linguagem do sistema inteiro.

- **[Existe], sem mudança de função**: entrada no mês atual; setas, Hoje e
  Mês | Ano; grade de segunda a domingo com 42 dias e os vizinhos esmaecidos;
  número do dia de hoje no círculo azul; até 2 mini-cards por dia e `+N`; `*`
  com a legenda "Data ainda sujeita a confirmação."; filtros Todos e
  Encontros ativos, Eventos e Outros desabilitados; ano em 12 meses com ponto
  nos dias ocupados e contagem; drawer com a Agenda agrupada, "Abrir Encontro
  completo" para todos, "Editar calendário" e "Oficializar agenda" (só quando
  provisória e em agendamento) para gestores; "Novo compromisso" e o + por
  dia só para Diretoria e Suporte; no celular, pontos na grade e a lista do
  dia escolhido, com o + depois da escolha; exportar com Público/Interno, as
  3 modalidades, prévia, publicar e histórico com download.
- **Muda só a aparência**:
  - barra superior com Calendário ativo e a faixa do próximo Encontro;
  - o cartão grande do topo ("Calendário do Movimento / Agenda do ano") vira
    o cabeçalho das outras telas, com Exportar (secundário) e Novo
    compromisso (primário) à direita;
  - setas, período, Hoje, Mês | Ano e filtros ficam numa barra só;
  - Eventos e Outros ganham "em breve";
  - os ícones de biblioteca (lucide) saem e entram os ícones próprios: o de
    Encontros no mini-card e no drawer;
  - os tokens só do Calendário (`.institutional-calendar`) viram os tokens
    globais;
  - drawer com largura de 640px e as seções da Agenda em cartões 2×2;
  - no celular, barra inferior com os 4 módulos e Exportar no ícone ao lado
    do título.
- **[Proposta]**:
  - abrir pelo "Ver no Calendário" (Início e Encontro) já no mês do Encontro
    e com o drawer aberto. Hoje a página sempre abre no mês atual e não lê
    parâmetro;
  - seções da Agenda na ordem das datas: Preparação → Pré-Encontro → Dias do
    Encontro → Pós-Encontro. Hoje o código começa pelo Pré-Encontro.
- Observação do código: o filtro Todos / Encontros guarda o estado, mas ainda
  não filtra nada, porque hoje só existem Encontros no Calendário.
- **Novo compromisso** (painel lateral de 680px, só Diretoria e Suporte):
  Dados do Encontro (nome, tipo em chips no lugar da lista suspensa, local),
  Dias do Encontro numerados com data, rótulo e remover, Pré-Encontro
  opcional, Preparatórias em cartões (data, horário, local e complemento
  opcional), Avaliação opcional e rodapé fixo com o aviso de que conflito não
  bloqueia, Cancelar e Criar Encontro. [Existe] todos os campos e o envio;
  muda só a aparência. [Proposta] esconder o Pré-Encontro quando o tipo for
  Acampamento (hoje o campo aparece para todos os tipos).
- O editor da Agenda ("Editar calendário") não foi redesenhado: mantém o
  conteúdo da D.6 e só recebe os tokens, botões e campos do sistema.

## Símbolo (aprovado)

- **Oficial:** símbolo do pé nas cores originais (azul `#1D79BC`, pé branco,
  corações `#D3231E`), com fundo transparente fora do círculo. O arquivo
  anterior `backend/core/static/core/branding/logo-escalada.svg` tem fundo
  branco nos cantos; a versão limpa está em `frontend/public/brand/`.
- **Negativo** (branco sobre navy): reservado para o futuro tema escuro.
- **Monocromático:** para PDFs, carimbos e tamanhos pequenos.
- A versão recolorida com a paleta nova foi avaliada e descartada.
- O SVG original parece vetorização automática. Para impressão grande, vale
  redesenhar com geometria limpa.

Arquivos em `frontend/public/brand/`: `sia-simbolo-cor.svg`,
`sia-simbolo-mono-navy.svg` e `sia-simbolo-negativo.svg`.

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

## Login (painel A aprovado pelo humano em 12/12/2026)

Referência visual: canvas "SIA 2.0 — Login", com a tela A (aprovada), a B (não
escolhida, só registro), o celular, o celular com "Sua sessão terminou", a
recriação do login atual para comparar, a prancha com 8 estados do formulário
e a nota do mapa de capacidade. Referência no código:
`frontend/src/app/login/page.tsx`, `app/api/auth/login/route.ts`, `proxy.ts` e
`components/SiaSessionProvider.tsx`.

> **[Superado em 15/12/2026]** Os textos "Use o acesso da sua pasta", "ex.: fichas", "o acesso é da pasta" e "Acesso sem pasta (403)", desta seção, estão superados por ROD-DL-01 e ROD-DL-24 (conta pessoal; a pasta é o ambiente de trabalho); ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.

Tela A, desktop:

- **Painel navy à esquerda** (até 640px): símbolo oficial + "SIA" no topo; no
  meio, o rótulo "Movimento Escalada de Brasília", o título "Sistema
  Integrado do Alpinista" e "Encontros, alpinistas e o trabalho de cada
  pasta, num só lugar."; embaixo, "Uso restrito às pastas do Movimento.".
- **Ilustração da montanha no painel: provisória**, a trocar depois (pedido
  do humano, 12/12/2026). Hoje é um traço de montanha com bandeira em tons de
  navy, sem azul de ação.
- **À direita**, fundo névoa e cartão branco (raio 18, borda Linha, sem
  sombra): "Entrar no SIA", "Use o acesso da sua pasta.", campos Usuário
  (placeholder "ex.: fichas") e Senha com "Mostrar/Ocultar", botão primário
  azul "Entrar" e, abaixo de uma linha, "Esqueceu a senha? Peça ao Suporte
  para redefinir o acesso da sua pasta.". Rodapé "SIA 2.0 · Movimento
  Escalada de Brasília".
- Campos com 48px, raio 12, ícones da família (pessoa e cadeado),
  `autocomplete="username"` e `current-password`, foco com borda azul e anel.
- No celular: topo navy com o símbolo centralizado e o cartão por cima, como
  na ficha pública. Campos com 50px e fonte de 16px.
- Sem dados do sistema na tela (nada de próximo Encontro), porque ela é
  pública.

Estados do formulário (vermelho só para erro da pessoa; âmbar quando o
problema não é dela):

- Campos vazios: erro embaixo de cada campo. [Existe] a validação, com uma
  mensagem só; [Proposta] o erro por campo.
- Usuário ou senha incorretos (401): aviso vermelho claro; o usuário fica, a
  senha é limpa. [Existe]
- Entrando: campos e botão travados, "Entrando…". [Existe]
- SIA indisponível (502): aviso âmbar "Não foi possível conectar ao SIA
  agora." e "Tentar de novo". [Existe], com texto novo.
- Sessão terminou: aviso azul suave e volta à tela de origem. [Proposta]:
  hoje o SIA volta ao login sem avisar; o redirecionamento precisa levar o
  motivo e a tela de origem.
- Você saiu: aviso verde. [Proposta]; o token já é invalidado ao sair
  [Backend].
- Muitas tentativas: aviso âmbar e botão travado. [Proposta]: hoje o
  `/token/` não tem limite de tentativas; limitar por usuário e por IP.
- Acesso sem pasta (403): aviso âmbar "Este acesso ainda não está ligado a
  uma pasta. Fale com o Suporte.". [Proposta]; separa falta de login de falta
  de permissão.

Fora do login: recuperação de senha por e-mail (o acesso é da pasta e não há
fluxo), "Lembrar de mim" (a sessão já dura 7 dias com renovação [Backend]),
entrar com Google e criar conta.

## Estado das telas

> **[Superado em 15/12/2026]** O quadro abaixo registra o estado de 12/12/2026. O estado vigente (homologação visual dos oito itens em 15/12/2026) está no Adendo de homologação; ver o Adendo de homologação, ao final deste documento. O texto anterior é preservado como registro histórico.

| Tela | Estado |
|---|---|
| Fundamentos, navegação, símbolo, ícones, ficha pública | Aprovado |
| Início / Dashboard por pasta | Aprovado (todas as pastas); faltam celular das pastas com bloco, faixa "agindo como" e Liturgia |
| Encontros — lista | Aprovado; histórico só com finalizados, por ano |
| Encontro › Visão geral | Aprovado; confirmar o "Precisa de você" |
| Encontro › Encontristas | Proposta, aguardando ajustes |
| Encontro › Pré-Encontro | Proposta (desktop, celular da Fichas, celular de fotos da Comunicação) |
| Encontro › Equipe e Formação | Proposta |
| Encontro › Quadrante | Proposta |
| Encontro › Fotos | Proposta ([Proposta] quase inteira) |
| Encontro › Painéis e estados | Proposta |
| Celular das abas Encontristas, Equipe, Quadrante e Fotos | Não especificado |
| Alpinistas — lista, ficha e cadastro | Proposta, aguardando ajustes; Confirmado sai da situação |
| Calendário | Proposta de alinhamento à navegação nova; função da D.6 intacta |
| Ficha pública — demais etapas, revisão e confirmação | Não especificado |
| Login | Aprovado (painel A); falta trocar a ilustração da montanha, que é provisória |

Telas não especificadas não devem ser redesenhadas por inferência. Cada
conversa de aba começa com o mapa de capacidade da aba ([Existe] / [Backend]
/ [Proposta]) e registra aqui o resultado.

## Adendo de homologação (15/12/2026)

Este adendo acrescenta, sem alterar o texto anterior, o resultado da homologação visual humana de 15/12/2026. Registro completo: [Layout — homologação e decisões](LAYOUT_HOMOLOGACAO_2026-12-15.md). Proveniência: [layout-2026-12](layout-2026-12/README.md).

### Homologação

> Homologo visualmente os oito itens do checklist de finalização do layout do SIA 2.0, nas versões indicadas no relatório consolidado de 15/12/2026. Vamos prosseguir para a consolidação documental, sem iniciar a implementação.

A aprovação se limita à aparência, composição, navegação, interações representadas e responsividade. Não implica homologação funcional, de segurança, jurídica, de banco nem execução de código. **A implementação do layout não está autorizada.**

### Estado das telas em 15/12/2026

| Item do checklist | Estado |
|---|---|
| Fundamentos e identidade visual | Homologado visualmente |
| Login | Homologado visualmente (painel A; ilustração provisória) |
| Início por pasta | Homologado visualmente |
| Encontros | Homologado visualmente |
| Alpinistas | Homologado visualmente |
| Calendário | Homologado visualmente |
| Inscrição pública | Homologada visualmente |
| Consistência geral | Homologada visualmente |

### Versões de canvas homologadas (informadas por relatório; os canvases não foram acessados pelo ARCH)

| Canvas | Versão |
|---|---|
| Login | `1797360011-d128` |
| Início por pasta | `1797360263-98e5` |
| Encontros | `1797360763-c1a3` |
| Alpinistas | `1797343750-55c3` |
| Calendário | `1797360765-fc20` |
| Visual definitivo / inscrição pública | `1797360766-3ccb` |

### Retificações e esclarecimentos em vigor

- ROD-DL-01: contas individuais; a pasta é o espaço de trabalho compartilhado.
- ROD-DL-22: sem "Precisa de você" e sem bloco equivalente, em nenhuma tela vigente.
- ROD-DL-20: desenhos de funcionalidades futuras são preservados como desenho-alvo, sem autorizar implementação.
- Galeria de fotos: organização por etapas da agenda, classificação e reclassificação, fotos sem classificação, envio individual e múltiplo, substituição, remoção e acesso interno autorizado; revisão editorial, Rascunho/Publicado e álbuns ficam fora da entrega inicial (CAT-DL-14, opção A).
- Boards antigos do canvas Visual definitivo são históricos e não servem como especificação vigente.

Ressalvas visuais não bloqueantes, pendências técnicas e divergências documentais estão no registro. Nenhuma foi declarada resolvida pela homologação visual.

## Adendo de tokens homologados (16/12/2026)

Valores homologados pelo humano em 16/12/2026 (IMP-L08, opção B, e IMP-L13, opção A). Complementam as seções de cores, tipografia e componentes; onde houver diferença com os desenhos dos canvases, valem estes. Os canvases não foram alterados. Este adendo não autoriza implementação; o código ainda não foi ajustado.

| Item | Uso | Valor |
|---|---|---|
| RF-01 | Texto secundário informativo | `#4A5B6E` (6,97:1 sobre branco) |
| RF-01 | Somente controle efetivamente desativado | `#8496A9` (3,04:1); nunca para informação relevante |
| RF-02 | Azul de ação: normal | `#005EE9` |
| RF-02 | Azul de ação: hover e pressionado | `#0047B3` |
| RF-03 | Sucesso, texto e elementos semânticos, inclusive no Login | `#0E7A4D` sobre `#E3F3EB` (4,68:1) |
| RF-04 | Chip neutro | fundo `#EEF2F6`, texto `#4A5B6E` (6,20:1) |
| RF-05 | Título de folha inferior (bottom sheet) | Plus Jakarta Sans, 18px, 600, `#001C38` |
| RF-06 | Selo de proposta nas referências de design | texto `#8A4700`, fundo `#FDF0E1` (6,28:1) |

- RF-02: manter a indicação de foco por teclado e um retorno perceptível da interação. Como hover e pressionado têm a mesma cor, o retorno do pressionado não pode depender só dela.
- RF-06: o selo é anotação de design. Não justifica disponibilizar na aplicação uma funcionalidade inexistente.
- RF-07: a situação do AVC segue como pendência funcional dos Encontros; nenhum valor é homologado aqui.

### Botões destrutivos

| Momento | Fundo | Borda | Texto |
|---|---|---|---|
| Solicitar a ação | `#FFFFFF` | 1px `#FD1E2E` | `#C8000F` (6,06:1) |
| Confirmação final | `#C8000F` | sem borda própria | `#FFFFFF` (6,06:1) |
| Confirmação em hover e pressionado | `#A3000C` | sem borda própria | `#FFFFFF` (8,19:1) |

- `#FD1E2E` permanece nos usos de marca e semânticos já estabelecidos, respeitado o contraste: com 3,89:1 sobre branco, não serve para texto de tamanho normal.
- Toda confirmação explica as consequências da ação e oferece retorno seguro.
