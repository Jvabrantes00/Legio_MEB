# SIA 2.0 — Finalização do layout · canvas Encontros

Data: 15/12/2026 · Canvas: https://claude.ai/artifact/1eUQ9h6RomPhTgat2pcYEb
Base: bloco comum + Prompt 1 (Encontros) de `PROMPTS_FINALIZACAO_POR_ABA_2026-12-15.md`.
Status: **para conferência humana.** Nenhuma tela é declarada homologada.

Antes de desenhar, conferi arquivo a arquivo que o canvas no ar (`1797127535-668f`) era idêntico à última versão publicada nos ajustes de 12/12. Não havia edição manual a preservar. O trabalho foi só de UI/UX: nada em código, repositório, banco ou deploy.

## 1. Artboards novos e alterados

### Novos (13)

| Artboard | Página · posição | O que mostra |
|---|---|---|
| `CelEncontristas` | Encontristas · abaixo do desktop | 4 celulares: resumo + busca + lista; filtros em folha inferior; dados da pessoa com o caminho no Encontro; seleção com barra "Convidar para participar" |
| `CelPreGrupos` | Pré-Encontro · ao lado de "grupos antes do dia" | 2 celulares: lista com seletor de grupo por pessoa (filtro "Sem grupo"); folha para escolher grupo 1–6 ou "Sem grupo" |
| `PreAutorizacao` | Pré-Encontro · seção própria | Desktop, 4 painéis: onde cada ação começa; registrar autorização excepcional (Diretoria); retirar autorização (destrutivo); completar dados do cadastro (painel lateral) |
| `CelPreAtendimento` | Pré-Encontro · abaixo do anterior | 4 celulares: atendimento com o selo da autorização e "Faltam no cadastro"; completar dados; registrar autorização; retirar autorização |
| `CelEquipes` | Equipe e Formação · seção "Celular" | 4 celulares: equipes com composição; equipe aberta (Vigília); alocar integrante com aviso; ações de uma pessoa |
| `CelConvites` | idem | 3 celulares: lista de convites; registrar resposta; convidar para trabalhar com avisos e bloqueios |
| `CelFormacao` | idem | 4 celulares: Formação (contato, sessão e realização separados); registrar contato; registrar realização; presença nas reuniões |
| `CelPropostas` | idem | 3 celulares: consultar e escolher pessoa a pessoa; revisar seleção com indicação, convite, confirmação e alocação; confirmar aproveitamento |
| `CelQuadranteGrupos` | Quadrante · seção "Celular" | 3 celulares: o que entra no Quadrante + grupos por cor; integrantes de um grupo; atribuir ou trocar de grupo |
| `CelQuadranteVersoes` | idem | 4 celulares: versões e PDFs; confirmar geração (retenção); gerando; justificativa para o PDF com saúde |
| `CelFotos` | Fotos · seção "Celular" | 4 celulares: galeria por etapa; enviar uma ou várias fotos com escolha da etapa; selecionar, substituir, mudar etapa e remover; classificar fotos sem etapa |
| `CelEstrutura` | Painéis e estados · seção "Celular" | 5 celulares: Suporte agindo como Fichas; Diretoria com o seletor "Ver"; escolha da pasta consultada; navegação entre as abas; diálogo destrutivo |
| `CelEstados` | idem | 5 celulares: carregando, vazio, erro (com variante de dados antigos), somente consulta, indisponível ou não se aplica |

### Alterados (2)

- `PreEncontro` (desktop): o botão "Completar dados" entrou na caixa "Faltam no cadastro" do atendimento. É o ponto de entrada da interação nova; nada mais mudou. A altura do board passou de 2300 para 2340.
- `canvas.json`:
  - 13 boards novos.
  - 7 títulos de seção ("Celular — …").
  - 1 nota azul de finalização na página Painéis e estados.
  - Nenhum board ou nota existente foi removido ou movido.

## 2. Pranchas e componentes compartilhados

**Pranchas compartilhadas**

- **`CelEstrutura`:**
  - faixa fixa do Suporte (versão compacta da faixa do Início);
  - seletor "Ver · Todas as pastas" da Diretoria e a folha de escolha;
  - navegação entre as seis abas do Encontro;
  - diálogo destrutivo único para remover, retirar e cancelar.
- **`CelEstados`:** os estados de todas as abas, com os textos do board de desktop "Estados das abas".

**Componentes usados em todas as pranchas** (kit único, mesma linguagem dos boards de celular que já existiam):

- Cabeçalho com voltar (44 px) e menu ⋯.
- Navegação inferior Início · Alpinistas · Encontros · Calendário, a mesma de `EncontroCelular`.
- Bloco de título com sobretítulo.
- Atalhos horizontais para filtros e subseções.
- Folha inferior: alça, título, fechar com 44 px e ações no rodapé. Tem variante quase em tela cheia para conteúdo longo.
- Diálogo centralizado, com variante destrutiva de borda vermelha.
- Barra de ação de seleção, acima da navegação.
- Linhas de lista com avatar, etiquetas de situação com texto e seta.
- Seletor segmentado.
- Opções em lista (rádio com borda).
- Caixas de seleção, inclusive a desativada.
- Campos e textarea.
- Notas informativas e de alerta.
- Selos [Existe], [Proposta] e Desenho-alvo.

**Regras aplicadas em todas as telas**

- 390 px de largura.
- Alvos de toque de 44 px ou mais.
- Situações sempre com texto (cor é reforço).
- Cores dos grupos sempre com o nome por extenso.
- Nada depende de hover.
- Nenhum "Precisa de você", tarefa ou pontuação.

## 3. Versões desktop e mobile contempladas

| Função | Desktop | Celular |
|---|---|---|
| Lista e Visão geral | já existiam (Main, ListaFichas, Encontro, EncontroSuporte) | já existiam (ListaCelular, EncontroCelular); Suporte e Diretoria em `CelEstrutura` |
| Encontristas | já existia | **novo** `CelEncontristas` |
| Pré-Encontro · atendimento, presença, busca, fotos do perfil | já existiam | já existiam (PreEncontroCelular, PreEncontroFotos) |
| Pré-Encontro · grupos antes do dia | já existia | **novo** `CelPreGrupos` |
| Pré-Encontro · autorização excepcional (estado) | já existia (PaineisPre) | **novo** em `CelPreAtendimento` |
| Pré-Encontro · registrar e retirar autorização | **novo** `PreAutorizacao` | **novo** `CelPreAtendimento` |
| Pré-Encontro · completar dados do cadastro | **novo** `PreAutorizacao` + botão no atendimento | **novo** `CelPreAtendimento` |
| Equipes, composição e alocação | já existiam (Equipe, PaineisEquipe) | **novo** `CelEquipes` |
| Convites de trabalho | já existiam | **novo** `CelConvites` |
| Formação: contato, realização e presença | já existiam (EquipeFormacao, PaineisOutros, EquipePresenca) | **novo** `CelFormacao` |
| Propostas de Violeiros do MME | já existia (EquipePropostas) | **novo** `CelPropostas` |
| Quadrante: composição e grupos | já existia | **novo** `CelQuadranteGrupos` |
| Quadrante: versões, gerar, baixar e justificativa | já existiam (Quadrante, PaineisOutros) | **novo** `CelQuadranteVersoes` |
| Fotos | já existia | **novo** `CelFotos` |
| Estados | já existia (Estados) | **novo** `CelEstados` |

## 4. Telas existentes preservadas

Sem nenhuma alteração: Main, ListaCelular, ListaFichas, Encontro, EncontroCelular, EncontroSuporte, Pastas, Encontristas, PreEncontroCelular, PreEncontroFotos, PreEncontroGrupos, Equipe, EquipeConvites, EquipeFormacao, EquipePresenca, EquipePropostas, Quadrante, Fotos, PaineisPre, PaineisEquipe, PaineisOutros, Estados.

`PreEncontro` mudou só pelo botão citado acima. O layout dos PDFs do Quadrante não foi tocado.

Nenhum board antigo foi superado nesta rodada, então nenhum precisou ser marcado como histórico.

## 5. Telas que ficaram pendentes e o motivo

- **Editar nome e cor de um grupo por cor (celular):** o botão "Editar" está no grupo aberto. O formulário não foi desenhado porque a escolha de cor depende da lista de cores, que não está definida (ver ARCH 9).
- **Configuração das inscrições no celular:** o desktop tem o diálogo em PaineisOutros. No celular, o formulário seria o mesmo em folha inferior. Ficou de fora para não repetir uma tela que segue o padrão sem nada próprio.
- **Cancelar sessão formativa e retirar do trabalho no celular:** usam o diálogo destrutivo de `CelEstrutura`, com o texto do desktop. Não ganharam artboard próprio.
- **Ver versão anterior do Quadrante no celular:** é a mesma composição da versão atual, aberta pelo atalho "Anterior".

## 6. Pendências para o ARCH

Pendências técnicas e de regra. Elas não bloquearam o desenho e não foram decididas aqui.

1. **Autorização excepcional:**
   - Não há registro no backend para a autorização de idade; há a decisão excepcional de vaga.
   - Falta definir onde fica e quem pode ver o motivo.
   - Falta definir se o motivo é obrigatório ao registrar e ao retirar (o desenho mostra os dois campos).
   - O código atual compara a idade mínima com o último dia do Encontro e a máxima com o primeiro; o rótulo homologado é "idade no início do Encontro".
2. **Completar dados do cadastro:**
   - Falta definir quais campos entram na lista de "faltam" (o desenho usa CPF, Endereço e Data da primeira comunhão).
   - Falta definir se o endereço é um campo ou vários (CEP, logradouro…) e se a Fichas pode gravar no cadastro do Alpinista a partir do Pré-Encontro.
   - Máscaras e validação seguem o que for decidido para o cadastro.
3. **Origem dos encontristas:** os valores do filtro "Origem" vieram do sistema. O desenho usa "Formulário público" e "Cadastro do SIA" como exemplo.
4. **Grupos antes do dia:** é preciso guardar o grupo sem presença registrada (hoje o grupo é gravado no atendimento) e garantir um grupo por pessoa na edição.
5. **Contato com o palestrante:** é preciso guardar resposta e data do contato separados do status da sessão e da realização.
6. **Propostas do MME:** é preciso guardar a situação "indicação aproveitada" por pessoa, sem criar convite. Falta definir se a análise tem estado próprio (aberta ou encerrada).
7. **Fotos por etapa:** `FotoEncontro` guarda só a imagem. Falta:
   - a etapa da agenda;
   - "sem classificação";
   - a substituição mantendo a etapa;
   - o limite de tamanho e de quantidade no envio múltiplo;
   - o comportamento quando a conexão cai no meio do envio.
8. **Permissões por pasta no celular:** quem vê "Registrar autorização", "Gerar Quadrante", "Baixar PDF com saúde" e a galeria segue as permissões do desktop. A lista de pastas do seletor "Ver" da Diretoria continua em aberto (divergência registrada no Início).
9. **Cores dos grupos:** a lista de cores permitidas e a regra de não repetir nome e cor no Encontro.
10. **Paginação no celular:** o desenho usa "Carregar mais" no lugar de "Anterior / Próxima". Falta confirmar se o contrato da lista permite isso.
11. **Sessão longa no celular** (Pré-Encontro no dia): comportamento quando a sessão expira no meio de um atendimento.

## 7. Versão final do canvas

`1797339679-889a`, publicada em 15/12/2026, por cima de `1797127535-668f`.

## 8. Roteiro de conferência visual para o humano

Abrir o canvas e seguir página a página, de cima para baixo.

1. **Encontristas:** comparar o desktop com `CelEncontristas`.
   - Os números do resumo batem (86 · 57 · 48/60)?
   - A folha de dados da pessoa tem as mesmas ações do painel do desktop?
2. **Pré-Encontro:**
   - Ver o botão "Completar dados" no atendimento do desktop.
   - Ao lado de "grupos antes do dia", conferir `CelPreGrupos`.
   - Na seção "autorização excepcional e dados do cadastro", conferir `PreAutorizacao` e `CelPreAtendimento`:
     - O selo da autorização está claramente separado da aptidão?
     - Retirar está com cara de ação destrutiva?
3. **Equipe e Formação:** conferir na seção "Celular" as quatro pranchas, na ordem Equipes → Convites → Formação e presença → Propostas.
   - A organização segue a do desktop?
   - Nas propostas, dá para usar todos, alguns ou nenhum e combinar propostas?
   - Indicação, convite, confirmação e alocação aparecem separados?
4. **Quadrante:** grupos por cor com nome por extenso; versões, confirmação da retenção, "Gerando" e justificativa sem motivo pré-marcado.
5. **Fotos:**
   - etapas como atalhos;
   - envio múltiplo com etapa;
   - seleção com Substituir, Mudar etapa e Remover;
   - classificação das sem etapa;
   - o selo Desenho-alvo para revisão e álbuns.
6. **Painéis e estados:** `CelEstrutura` (Suporte, Diretoria, abas, diálogo destrutivo) e `CelEstados`. Os textos devem ser iguais aos do desktop.
7. Em todas as telas:
   - alvos de toque confortáveis;
   - situação legível sem depender da cor;
   - navegação inferior igual;
   - nenhum "Precisa de você".
