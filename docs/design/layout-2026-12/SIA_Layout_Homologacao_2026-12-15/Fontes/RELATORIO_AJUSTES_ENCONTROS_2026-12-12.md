# Relatório de ajustes · Encontros (sessão do Prompt 3)

Canvas: **SIA 2.0 — Encontros** · versão publicada `1797127535-668f` (base `1797102632-9af9`).
Escopo: só os ajustes autorizados na homologação de 12/12/2026 (itens 2, 3, 4, 5, 6, 7, 8, 9, 15 e 16).
Antes de editar, conferi arquivo a arquivo que o canvas no ar era idêntico à cópia lida, então não havia edição manual recente para preservar.
Nada foi feito em código, repositório, banco ou deploy. O repositório foi só consultado, sem alterações. Nenhuma tela é declarada homologada.

## 1. Canvases e componentes alterados

**Artboards editados (15):** Main (lista · Diretoria), ListaCelular, Encontro (Visão geral), EncontroCelular, Encontristas, PreEncontro, PreEncontroCelular, PaineisPre, Equipe, EquipeConvites, EquipeFormacao, EquipePresenca, PaineisOutros, Fotos, Quadrante.
Em EquipeConvites, EquipePresenca, Quadrante e ListaCelular mudou só o cabeçalho.

**Artboards novos (4):**
- `ListaFichas` (página Lista e Visão geral): a lista como a Fichas vê, sem "Novo Encontro", com o filtro de status aberto.
- `EncontroSuporte` (página Lista e Visão geral): a Visão geral com o Suporte agindo como Fichas.
- `PreEncontroGrupos` (página Pré-Encontro): grupos 1–6 organizados antes do dia.
- `EquipePropostas` (página Equipe e Formação): análise das propostas do MME pela Fichas.

**Componentes reaproveitados do Início:**
- Chip pessoa + pasta: Mariana Lopes · Pasta Fichas, Ricardo Alves · Diretoria, Larissa Moura · Pasta Comunicação.
- Seletor "Ver · Todas as pastas" da Diretoria.
- Faixa fixa "Modo Suporte".

**Componentes novos:**
- Selo "Autorização excepcional": contorno navy com escudo, separado do selo de aptidão.
- Etiqueta "Dados conferidos" com autor e hora.
- Caixa "Faltam no cadastro".
- Coluna de contato do palestrante.
- Filtro por etapa da agenda.
- Selo "Referência futura · fora da primeira entrega".

**canvas.json:**
- 4 boards novos.
- Alturas ajustadas em 11 boards.
- Estados desceu para y = 2520, para não sobrepor os Painéis do Pré-Encontro.
- Títulos de Fotos e Presença ganharam o cenário em que se passam.
- As notas n1, n2, m-pre, m-eq e m-f receberam um bloco "Atualização da homologação de 12/12". O texto anterior foi mantido.

## 2. Antes / depois

| Onde | Antes | Depois |
|---|---|---|
| Cabeçalho (11 telas) | "Pasta Fichas" / avatar "DI" / "Ver: Todas as pastas" | Pessoa + pasta. Seletor "Ver · Todas as pastas" igual ao do Início |
| Suporte agindo | Não existia no Encontros | `EncontroSuporte`: faixa fixa "Você está agindo como Fichas · Voltar ao Suporte", com "Paulo Henrique · Suporte" e aviso de auditoria |
| Visão geral desktop | Bloco "Precisa de você" (Atrasada / Esta semana / Próxima, "tarefa da pasta", "Ver todas as 7") | Bloco removido, sem substituto. A coluna lateral fica com Datas e Dados do Encontro. "Como está cada frente" ficou igual, menos o chip "tarefa até 26 de fevereiro" do Quadrante, que era tarefa manual |
| Visão geral celular | Bloco "Precisa de você" com "1 atrasada" | Removido. A tela começa em "Como está cada frente" |
| Lista | "Novo Encontro" só na visão da Diretoria (nota n1) | Nova tela da Fichas sem o botão. Filtro "Status" aberto com os 7 status, inclusive Adiado e Cancelado. Texto do Histórico: "Adiados e cancelados não entram no Histórico: continuam na lista, pelo filtro Status." |
| Pré-Encontro, indicadores | 5 cartões | 6 cartões, com "Dados a conferir · 14". Em Aptos: "2 fora da faixa · 1 com autorização excepcional" |
| Atendimento | Botão "Dados conferidos" | Etiqueta "Dados conferidos · por Mariana Lopes · hoje, 8h54". Lista "Faltam no cadastro: CPF, Endereço, Data da primeira comunhão", sem percentual. O mesmo vale no atendimento do celular (PaineisPre) |
| Aptidão | "13 anos · faixa do Encontro 13 a 17" | "14 anos · idade no início do Encontro (12 mar)". Gabriela nasceu em 2/3/2013, então tem 14 anos no início. "A aptidão considera só a faixa etária" |
| Autorização excepcional | Não existia | Na lista: Larissa Mendes, 12 anos, com "Fora da faixa" + selo "Autorização excepcional". Em PaineisPre: seção com os dois estados (sem e com autorização), mostrando quem registrou, quando e o motivo |
| Grupos 1–6 | Só no dia, junto com a presença | `PreEncontroGrupos`: "Antes do dia · daqui a 85 dias", escolha pessoa a pessoa (1–6 ou Sem grupo), "Presença: registrada no dia". Avisos: um grupo por edição, fora do Quadrante. Sem seleção em lote |
| Formação | "Planejada" + "Gerenciar"; resumo "7/9 palestras com palestrante" | Cada palestra mostra três informações independentes: contato e resposta (Aceitou / Sem resposta / Recusou, com data), sessão e realização. Resumo: "7/9 palestras com palestrante" e "6/9 palestrantes aceitaram", "3 palestrantes sem resposta", "0 realizadas". Novo painel "Registrar contato com o palestrante": "o SIA só registra; não envia mensagem" |
| Equipe | "3 propostas do MME · Ver propostas" sem destino | `EquipePropostas`: 3 propostas lado a lado, com escolha pessoa a pessoa e situações (Já nos Violeiros, Em outra equipe, Retirado pelo MME). A tabela "Violeiros" separa Indicação, Convite, Confirmação e Alocação. Aviso: "Aproveitar não gera convite, confirmação nem alocação" |
| Fotos | Filtro por dia (Pré-Encontro / Sexta / Sábado / Domingo); 34/30/18 | Filtro por etapa da agenda: Reuniões preparatórias 0, Pré-Encontro 6, Sexta 30, Sábado 28, Domingo 14, Sem classificação 4 (total 82). Novo bloco "Sem classificação · Escolher etapa". Envio de uma ou várias fotos. "Acesso interno autorizado". Selo de referência futura para revisão e álbuns |
| Encontristas | "Convidados 54"; "13 anos · faz 14 em 2 de março" | "Convidados 57" (48 + 6 + 3); "13 anos hoje · 14 no início do Encontro" |

## 3. Rastreabilidade

| Alteração | Decisão |
|---|---|
| Chip pessoa + pasta | ROD-DL-01 (retificada) |
| Faixa do Suporte agindo como Fichas | ROD-DL-02 |
| Seletor "Ver · Todas as pastas" | ROD-DL-03.1 (Opção B) |
| Remoção de "Precisa de você" e do chip de tarefa do Quadrante | ROD-DL-22 (retificada) |
| Dados a conferir; quem conferiu e quando | ROD-DL-12.3 |
| Aptidão por idade no início; autorização excepcional separada | ROD-DL-05 |
| Campos faltantes sem percentual | ROD-DL-18.3 |
| Grupos 1–6 antes do dia, sem lote | ROD-DL-11 |
| Contato / sessão / realização; palestras × palestrantes | ROD-DL-10 |
| Análise das propostas do MME | ROD-DL-06 |
| Galeria por etapa, sem álbuns | ROD-DL-14.1 e CAT-DL-14 (Opção A) |
| "Novo Encontro" oculto para a Fichas | ROD-DL-07 |
| Adiados e cancelados pelo filtro de status | CAT-DL-15 (Opção B) |
| Convidados 57, idade de Gabriela, títulos de cenário | Item 9 (dados padronizados) |

## 4. Telas pendentes (listadas, sem requisitos inventados)

- Celular de Encontristas, Equipe/Formação (inclusive propostas do MME e contato do palestrante), Quadrante e Fotos.
- Celular: faixa do Suporte, seletor "Ver" da Diretoria e grupos antes do dia.
- Registro e retirada da autorização excepcional pela Diretoria. Só o estado está desenhado; a tela da ação não.
- "Escolher etapa" das fotos sem classificação, e a escolha da etapa no envio.
- Completar o cadastro a partir da lista de campos que faltam.

## 5. Divergências para decisão humana (não decididas)

1. **Idade para a aptidão.** O código (`elegibilidade_encontristas.py`) compara a idade mínima com o **último** dia do Encontro e a máxima com o **primeiro** dia. O rótulo pedido é "idade no início do Encontro". O canvas segue o rótulo; a regra do código é outra.
2. **Autorização excepcional no backend.** Não encontrei esse registro. Existem a decisão excepcional de **vaga** e a situação AGUARDANDO_DECISAO. Falta decidir se a autorização de idade é um registro novo.
3. **Etapas das fotos.** `FotoEncontro` guarda só a imagem. Usei as etapas da agenda que o código já tem (reunião preparatória, Pré-Encontro, dia do Encontro, avaliação). Falta confirmar se "Avaliação" entra e se cada dia é uma etapa.
4. **Momento do cenário.** Todas as telas dizem "Em preparação · faltam 90 dias" (12/12/2026), mas Pré-Encontro mostra o dia 7 de março, Fotos mostra fotos de 12 a 14 de março, Presença mostra a 1ª reunião de 18 de janeiro como feita, e o Quadrante é a semana do Encontro. Rotulei o cenário no título dos boards de Fotos e Presença. Falta decidir se o cabeçalho de cada tela acompanha o momento do cenário.
5. **Violeiros.** Aqui são 2 de 5 (1 coordenador + 4 integrantes, como no backend). No Início: MME "6/8 indicados" e Diretoria "Violeiros 6/8". Não mexi no Início nesta sessão.
6. **Rótulo do filtro.** O prompt fala em "filtros de situação"; a tela e a prancha usam "Status". Mantive "Status".
7. **Pessoas da Formação.** "Júlio e Ana Oliveira" aparecem num único chip, mas contam como 2 palestrantes (9 no total). Confirmar se casais contam como uma ou duas pessoas.
8. **Matriz da Diretoria.** A prancha diz que a Diretoria "Gerencia" todas as abas do Encontro. Isso vem da matriz original e não conflita com a ROD-DL-03.1, que trata da consulta às pastas no Início, mas vale confirmar.

## 6. Para homologação humana

Conferir, nesta ordem:
1. Lista e Visão geral: ListaFichas, Encontro (sem o bloco), EncontroCelular, EncontroSuporte.
2. Pré-Encontro: indicadores, atendimento de Gabriela, linha de Larissa Mendes, PreEncontroGrupos e a seção nova de PaineisPre.
3. Equipe e Formação: EquipeFormacao, o painel "Registrar contato" em PaineisOutros e EquipePropostas.
4. Fotos.
5. Notas amarelas e azuis atualizadas.

Verificações do item 9:
- Acampamento continua sem Pré-Encontro (prancha "Some").
- A confirmação de convites dos Encontros foi mantida (Encontristas e Convites de trabalho), independente da retirada do "Confirmado" do cadastro de Alpinistas.
- Mesma edição com as mesmas datas em todas as telas.

O registro no Obsidian deve ser feito à parte, em nota separada que preserve as decisões anteriores e identifique as retificações (ROD-DL-01 e ROD-DL-22).
