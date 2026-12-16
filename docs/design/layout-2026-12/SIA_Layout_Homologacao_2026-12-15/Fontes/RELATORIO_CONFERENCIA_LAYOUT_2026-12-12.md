# SIA 2.0 — Relatório de conferência documental e visual

Data: 12/12/2026 · Fontes: pacote `SIA_Layout_2026-12-12.zip` (56 arquivos, SHA256 conferido), vault do Obsidian (somente leitura), colagem do briefing, canvases publicados.
Status: **nenhum canvas, documento, código ou vault foi alterado.** Aguardando sua aprovação para qualquer ajuste.

## 0. Escopo e limites da conferência

**Conferido direto:**
- Pacote completo, exceto `Historico/design/BACKLOG_LAYOUT.md` e os 14 `telas/*.md`.
- Vault: Central, Situação e próximos passos, Linha do tempo, Índice de decisões, DEC-004, DEC-005, Matriz de rastreabilidade, Inventário e lacunas.
- Canvases: Login, Início por pasta, Encontros, Alpinistas e Calendário. Li o texto de todas as telas (o conteúdo, não a renderização pixel a pixel).

**Não conferido (limites):**
- Canvas "Visual definitivo" (boards Inscricao, Icones, Navs): a ficha pública (ROD-DL-23) está sem verificação direta.
- Notas DEC-001 a DEC-003, GE-6 D23–D27, Q-P, AUT-LEDGER e módulos do vault.
- Calendário: li só o suficiente para ROD-DL-19 (sem divergência).
- A leitura dos canvases foi por texto. Afirmações sobre cor, posição e hierarquia visual não foram feitas.

## 1. Parecer sobre a integridade do pacote

O pacote é **coerente e confiável como base**.
- SHA256 bate em todos os 56 arquivos.
- As duas cópias do vault têm hash idêntico ao do ZIP.
- A distinção CAT-DL (catálogo original) × ROD-DL (rodada homologada) está tratada corretamente nos documentos.
- O pacote declara honestamente as próprias lacunas:
  - DOC-LAYOUT-02 está pendente: o ChatGPT nunca abriu os canvases, o AUT-LEDGER, o vault ou o banco.
  - Os textos literais das alternativas A/B/C de ROD-DL-01, 02 e 03 não foram recuperados. Só a opção escolhida está registrada.

**Pontos de atenção documentais:**
1. **Roadmap.** O DEC-005 (vault, homologado por você em 12/12) fixa a ordem: GE-8 → consolidação Obsidian → **layout** → refinamento → modelo canônico → opções legadas → estabilização → migração histórica → Gestão de Eventos. O `05-Roadmap` do pacote já está nessa ordem. Mas o **ADR-003 e o `docs/HANDOFF.md` do repositório** ainda colocam o layout como item 2. O ADR-003 que eu atualizei traz a ressalva "deve ser confirmada pelo humano", agora resolvida pelo DEC-005. A correção pertence à próxima atualização documental autorizada, **sem reescrever o histórico** (como diz o próprio DEC-005).
2. **Estado documental dos canvases.** O texto "Escopo" do `claude/IDENTIDADE_VISUAL.md` no Projeto ainda diz que SVGs e sincronização estão pendentes. Está desatualizado desde o commit `c99eaed`. Os SVGs existem em `frontend/public/brand/`.
3. **ROD-DL-01 inverte uma decisão aprovada nesta conversa** (ver seção 2).
4. O AUT-LEDGER ainda não tem a entrada do DEC-005 (o próprio DEC-005 registra isso como pendente).

## 2. Divergências entre os documentos e as decisões desta conversa

| # | Tema | Nesta conversa (canvas / docs que escrevi) | Pacote / ROD | Observação |
|---|---|---|---|---|
| D1 | **Acesso** | "Cada pasta entra com um acesso só dela, usado por todos os coordenadores" (Início, Login, Suporte "10 acessos, um por pasta") | **ROD-DL-01:** contas individuais; a pasta é um espaço de trabalho compartilhado, sem credencial compartilhada | A homologação mais recente prevalece **se você confirmar**. Como o texto literal das alternativas não foi recuperado, confirme que "conta individual" foi mesmo a intenção. O repo (`docs/design/IDENTIDADE_VISUAL.md`, commit `c99eaed`) ainda carrega o texto antigo. |
| D2 | **"Precisa de você"** | Removido do Início por pasta (12/12). **Mantido na Visão geral do Encontro** (desktop e celular), com itens "tarefa da pasta" e faixas Atrasada/Esta semana/Próxima | ROD-DL-21 (sem pendências no Início): alinhado. **ROD-DL-22:** "Pendências operacionais" derivadas dos registros, sem tarefa manual, responsável ou ranking | Eu tinha deixado "confirmar se fica ou sai". O ROD resolve parcialmente: fica, com outro nome e outra natureza. |
| D3 | **Ambientes das outras pastas** | Início de Secretaria, Ação Social, Eventos, MME, Comunicação com números de exemplo e botões ("Montar equipe", "Formar equipe", "Registrar entrega") como **desenho-alvo** | **ROD-DL-20:** sem números fictícios e sem ação que não funciona | Conflito de princípio. O desenho-alvo foi decisão sua em 12/12 (tags [Proposta]). Precisa de decisão (seção 8). |
| D4 | **Revisão/álbuns de fotos** | Início da Comunicação: "Aguardando revisão 58", álbuns Rascunho/Publicado, "Revise as fotos antes de publicar" | ROD-DL-14.3 (galeria interna, sem link público). **CAT-DL-14** (revisão/álbum) não foi homologado | O canvas foi aprovado visualmente, mas o fluxo de revisão e publicação não tem decisão de produto. |
| D5 | **Numeração** | — | CAT-15 × ROD-15, CAT-19 × ROD-19, CAT-23 × ROD-23, CAT-24 × ROD-24 (colisão); DL-18, 20 e 26 coincidem parcialmente | O pacote trata isso corretamente. O risco é humano: sempre citar o prefixo CAT- ou ROD-. |

**Sem divergência:**
- ROD-DL-04: sem "Confirmado" automático.
- ROD-DL-13: grupos por cor no Quadrante.
- ROD-DL-17: histórico unificado só com atividades efetivas.
- ROD-DL-19: Calendário.
- ROD-DL-21: Início sem pendências.
- ROD-DL-25 e 26: metodologia e roadmap.

## 3. Decisões plenamente alinhadas com os desenhos (JÁ CONTEMPLADO)

| ROD-DL | Evidência no canvas |
|---|---|
| 04 | Encontristas: situação Inscrito/Convidado/Confirmado/Recusado separada. Texto "Inscrição não é convite, convite não é confirmação e confirmação não é participação". |
| 07 (parcial) | A matriz "O que cada pasta vê no Encontro" diz que só Diretoria e Suporte gerenciam tudo. **Verificar** o botão "Novo Encontro" na lista da pasta Fichas (aparece no texto da lista com o avatar FI). |
| 08 | Matriz de abas: Fichas sem Fotos, Comunicação só fotos do perfil e galeria, Diretoria consulta e baixa o Quadrante sem gerar. Quadrante: PDF com saúde "só para quem tem autorização · pede o motivo". |
| 12.1 | Busca "Quem chegou?" no Pré-Encontro (inscritos, cadastrados, avulso). |
| 13 | Grupos por cor no Quadrante, "não têm relação com os grupos de 1 a 6 do Pré-Encontro". |
| 14.2 | Galeria com Selecionar, Remover, Substituir e arrastar para enviar. |
| 17 | Ficha: "Só o que aconteceu", contadores e linha do tempo por ano, sem ranking. |
| 18.1 | Cadastro por seções (Identificação, Contato, Filiação, Vida sacramental, Movimento, Música, Cuidado). |
| 18.3 | Cartão de preenchimento: "Faltam 3 dados" com lista objetiva (CPF, Endereço, Primeira comunhão). **Confirmar que a barra segmentada "9 de 12" não lê como percentual.** |
| 19 | Calendário: sem divergência com a regra preservada. |
| 21 | Início por pasta sem tarefas, pendências ou pontuação (texto explícito na prancha-resumo). |
| 24 | Login: os 8 estados já estão desenhados (vazios, 401, entrando, 502, sessão terminou, saiu, muitas tentativas, sem pasta/403). Só há ajuste de texto (ver ROD-01). |

## 4. Decisões que exigem ajuste visual pontual (AJUSTE PONTUAL)

| ROD-DL | Canvas · componente | O que muda (mínimo) |
|---|---|---|
| **01** Contas individuais | Login · textos "Use o acesso da sua pasta", "Peça ao Suporte para redefinir o acesso da sua pasta", placeholder "ex.: fichas". Início · cabeçalho/chip "Pasta Fichas". Início Suporte · "Acessos das pastas — um por pasta". Início · prancha "O que cada pasta vê". | Trocar para linguagem de conta pessoal. O cabeçalho mostra **pessoa + pasta**. Reescrever o texto da prancha (hoje afirma acesso único por pasta). **Depende da confirmação em D1.** |
| **05** Aptidão × exceção | Pré-Encontro · indicador "Aptos 29 / 2 fora da faixa etária" e campo "Aptidão". Encontristas · "Não apto fora da faixa". | Mostrar a **autorização excepcional (Diretoria) como estado separado** da aptidão por idade. Rotular a idade como "idade no início do Encontro" (o canvas mostra "13 anos" para quem faz 14 em 2/mar, antes do Encontro). Hoje não há representação da exceção. |
| **12.3** Dados a conferir | Pré-Encontro · faixa de indicadores (hoje 5: Presentes, Aptos, Pagamento pendente, Sem foto, Cuidados a conferir). | Falta o **indicador "Dados a conferir"**. A tag "Dados conferidos" do drawer deve mostrar **quem conferiu e quando**. |
| **14.1** Galeria por etapa | Encontros · Fotos · filtros Todas/Pré-Encontro/Sexta/Sábado/Domingo; blocos por dia. | Classificar por **etapa da agenda**, com "sem classificação". O canvas agrupa por dia, não por etapa. |
| **16** Dados protegidos | Alpinistas · Ficha · "Mostrar" do CPF e "Mostrar informações" do cuidado. | Falta a **etapa de justificativa** quando exigida. O cuidado já diz "fica registrado quem abriu e quando", mas não pede o motivo. O CPF não menciona auditoria. (O PDF com saúde do Quadrante já pede o motivo e serve de padrão.) |
| **18.2** Duplicidade | Alpinistas · Novo Alpinista · "Este e-mail já está no cadastro de Carla Mendes… Abrir o cadastro de Carla". Editar cadastro · "Este CPF já está cadastrado". | O nome e o link só aparecem a **quem tem autorização**. Para os demais, mensagem genérica (risco de enumeração, descrito em DIVERGENCIAS DL-18). |
| **22** Pendências operacionais | Encontros · Visão geral (desktop e celular) · bloco "Precisa de você". | Renomear para "Pendências operacionais", com itens **derivados dos registros**. Retirar "tarefa da pasta · até 26 fev" (tarefa manual). Revisar os grupos Atrasada/Esta semana/Próxima (se contam como ranking: **decisão humana**). |
| **11** Pré-Encontro antecipado | Pré-Encontro · coluna "Grupo" e controle "Grupo do Pré-Encontro 1–6 / sem grupo". | A atribuição já existe no atendimento. Falta o **estado "antes do dia"** (organizar sem presença registrada) e, se desejado, atribuição em lote. Ver 7 (tela pendente). |

## 5. Decisões que pedem nova interação ou estado (NOVA INTERAÇÃO)

| ROD-DL | Interação / estado | Onde entraria |
|---|---|---|
| **02** Suporte agindo como outra pasta | **Faixa fixa** "Você está agindo como Fichas · Voltar ao Suporte" (identidade real preservada, auditada). Hoje existe só como legenda de texto no Início Suporte; não está desenhada. | Cabeçalho global (todas as telas) |
| **03** Seletor de pasta | Seletor no cabeçalho para quem tem **mais de um vínculo**, listando só vínculos autorizados. O seletor da Diretoria ("Ver Todas as pastas") lista tudo e promete "vê o Início dela como a pasta vê". A visão consolidada da Diretoria é **proposta**, não permissão irrestrita. | Cabeçalho · `SeletorDiretoria` |
| **10** Resposta do palestrante | Registro **manual** do contato com o palestrante, com resposta, status da sessão e realização efetiva **independentes**. Hoje a Formação mostra só "Planejada" e "Gerenciar". O Início da Formação mistura "Confirmado/Convidado/Pendente" (9 de 12 palestrantes) com "7 de 9 palestras" no Encontro. Reaproveitar o padrão do "Resposta ao convite" de trabalho ("O SIA só registra; não envia mensagem"). | Encontros · Formação |
| **15** Painel rápido + página completa | Painel lateral de consulta rápida (sem documentos e saúde completos) mantendo a ficha completa. A lista só tem "Abrir ficha". | Alpinistas · lista |
| **06** MME indica, Fichas analisa | Existe "3 propostas do MME · Ver propostas" e a matriz diz que a Fichas "aproveita as propostas". **Falta a tela de análise** (aceitar/recusar). Verificar `PaineisOutros`. | Encontros · Equipe |

## 6. Decisões puramente técnicas ou de regra, sem impacto visual

ROD-DL-07 (criação de Encontros só por Diretoria/Suporte, desde que o botão da Fichas seja ocultado: ver 3), 08 (matriz, já refletida), 09 e demais regras de backend/autorização/metodologia, ROD-DL-25 e ROD-DL-26. SEM IMPACTO, **exceto** o item citado em ROD-DL-07.

## 7. Telas ainda não especificadas (TELA PENDENTE)

1. Faixa "agindo como" (global).
2. Seletor para múltiplos vínculos (global).
3. Painel lateral rápido do Alpinista (celular incluído).
4. Autorização excepcional de idade (Diretoria).
5. Análise de propostas do MME.
6. Registro manual da resposta do palestrante.
7. Pré-Encontro antes do dia (estado e atribuição em lote).
8. Justificativa para revelar dados protegidos.
9. Ambientes ainda não implementados das pastas (conteúdo da Liturgia, estado "preparado" das demais).
10. Mobile das abas de Encontro (Encontristas, Equipe/Formação, Quadrante, Fotos) e etapas finais da ficha pública (já pendentes antes desta rodada).

## 8. Decisões humanas necessárias

1. **D1 / ROD-DL-01:** confirmar contas individuais com espaço de trabalho compartilhado, e como o cabeçalho mostra pessoa + pasta.
2. **D3 / ROD-DL-20:** as pastas ainda não implementadas ficam (a) como desenho-alvo claramente rotulado (sem passar por tela real), (b) com estado "ambiente preparado", sem números, ou (c) removidas do canvas?
3. **CAT-DL-14:** revisão e álbuns de fotos (Rascunho/Publicado). Entra no escopo ou fica fora, já que ROD-DL-14.3 define galeria interna?
4. **CAT-DL-15:** consultar Encontros adiados/cancelados. O canvas do Histórico mostra "só Encontros finalizados" (aprovado visualmente nesta conversa), mas não há decisão de produto.
5. **CAT-DL-17:** filtros, ordenação, paginação, colunas e bloco "Agora" de Alpinistas. A lista tem filtros por Situação/Violeiro/Canta/Já palestrou, "Ordenar: Nome A–Z" e paginação "1–20 de 1.284". O bloco "Agora" existe na Ficha, não na lista. Confirmar se isso basta.
6. **CAT-DL-19:** excluir Alpinista e **preservar vínculos históricos**. O diálogo diz "não dá para desfazer; se só se afastou, mude para Inativo", sem dizer o que acontece com Encontros e trabalhos já registrados.
7. **ROD-DL-22:** os grupos Atrasada/Esta semana/Próxima contam como "ranking"? E o item "tarefa da pasta" sai?
8. **ROD-DL-03:** a Diretoria consolidada continua como proposta e como fica no canvas.
9. **CAT-DL-23 / CAT-DL-24 (saneamento documental):** CAT-23 está resolvido por evidência (SVGs no commit `c99eaed`; **ainda não integrados no frontend**). CAT-24 tem a tabela de estado em `docs/design/IDENTIDADE_VISUAL.md` (Início, Lista e Visão geral de Encontros e Login A aprovados; abas, Alpinistas e Calendário como proposta). Falta só registrar isso nos documentos do pacote.

## 9. Lista objetiva de mudanças visuais recomendadas (aguardam sua aprovação)

| # | Canvas | Componente | Mudança | Classe | Depende de |
|---|---|---|---|---|---|
| 1 | Login (Main, Celular, Sessão, DesktopB, Estados) | Subtítulo, "Esqueceu a senha", placeholder, estado 6 | Texto de conta pessoal | AJUSTE PONTUAL | D1 |
| 2 | Início (todas as pastas) + prancha "O que cada pasta vê" | Chip/cabeçalho, texto "acesso só dela" | Pessoa + pasta; reescrever texto | AJUSTE PONTUAL | D1 |
| 3 | Início Suporte / Seletor Diretoria | "Agir como", Seletor | Faixa "agindo como"; lista só de vínculos autorizados | NOVA INTERAÇÃO | ROD-02/03 |
| 4 | Encontros · Visão geral (desktop + celular) | "Precisa de você" | Renomear, tirar tarefa manual, rever grupos | AJUSTE PONTUAL | decisão 7 |
| 5 | Encontros · Pré-Encontro | Indicadores, drawer, aptidão | 6º indicador "Dados a conferir"; autor/data da conferência; "idade no início do Encontro"; estado de autorização excepcional | AJUSTE PONTUAL | ROD-05, 12.3 |
| 6 | Encontros · Pré-Encontro | Grupo 1–6 | Estado "antes do dia" | AJUSTE PONTUAL | ROD-11 |
| 7 | Encontros · Formação | Linha da palestra | Registro de resposta do palestrante separado do status e da realização | NOVA INTERAÇÃO | ROD-10 |
| 8 | Encontros · Equipe | "Ver propostas" | Tela de análise das propostas do MME | TELA PENDENTE | ROD-06 |
| 9 | Encontros · Fotos | Filtros e blocos | Classificação por etapa da agenda | AJUSTE PONTUAL | ROD-14.1 |
| 10 | Alpinistas · Lista | Linha | Painel lateral rápido | NOVA INTERAÇÃO | ROD-15 |
| 11 | Alpinistas · Ficha / Cuidado aberto | "Mostrar" CPF e cuidado | Justificativa quando exigida | AJUSTE PONTUAL | ROD-16 |
| 12 | Alpinistas · Novo/Editar | Aviso de duplicidade | Dados do outro cadastro só para autorizados; mensagem genérica | AJUSTE PONTUAL | ROD-18.2 |
| 13 | Alpinistas · Excluir | Diálogo | Texto sobre vínculos históricos | DECISÃO HUMANA | CAT-19 |
| 14 | Início (Secretaria, Ação Social, Eventos, MME, Comunicação) | Números e botões de exemplo | Rotular como desenho-alvo ou trocar por "ambiente preparado" | DECISÃO HUMANA | ROD-20 |
| 15 | Início Comunicação | Revisão e álbuns | Manter, ajustar ou retirar | DECISÃO HUMANA | CAT-14 |
| 16 | Encontros · Lista | "Novo Encontro" | Conferir se aparece para a Fichas e ocultar | AJUSTE PONTUAL | ROD-07 |

**Incoerências menores de dados de exemplo (sem impacto de produto, para o mesmo passe de ajuste):**
- O Início usa "Encontro de Março 2027 · 7 a 9 de março · faltam 87 dias".
- Encontros usa "Escalada 2027.1 · 12 a 14 de março · faltam 90 dias".
- MME mostra "6 / 8 indicados", mas Equipe · Violeiros mostra "2 / 5".
- Formação mostra "9 / 12 palestrantes", mas o Encontro tem 9 palestras.

## Próximo passo

Você aprova (ou corta) os itens da seção 9 e responde às decisões da seção 8 (principalmente D1, ROD-20 e CAT-14/15/19). Só então eu ajusto os canvases, começando pelos itens de **AJUSTE PONTUAL**, que não dependem de nenhuma decisão aberta. Não vou redesenhar nada já aprovado.
