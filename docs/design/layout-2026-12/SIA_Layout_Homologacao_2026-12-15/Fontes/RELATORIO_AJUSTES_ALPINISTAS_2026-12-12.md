# Relatório de ajustes · Alpinistas (sessão do Prompt 4)

Canvas: **SIA 2.0 — Alpinistas** (https://claude.ai/artifact/UyQZGuLnQMrgYMF2SGu23W) · versão publicada `1797127233-82c7` (base `1797102120-682b`).
Escopo: só os 8 ajustes autorizados na homologação de 12/12/2026. Antes de editar, comparei os arquivos publicados com a cópia de trabalho, hash a hash: eram idênticos, então não havia edição manual recente para preservar.
Nada foi feito em código, repositório, banco ou deploy. Nenhuma tela é declarada homologada: a homologação visual é do responsável humano.

## 1. Canvases e componentes alterados

**Artboards existentes editados (17):** Main, ListaResumo, ListaCelular, Ficha, FichaResumo, FichaCelular, Cadastro, NovoAlpinista, Preenchimento, CuidadoAberto, Excluir, MenuAcoes, DrawerFoto, DrawerMusica, EstadosLista, FiltrosCelular (sem mudança visível; só regerado), Pastas.

**Artboards novos (5):**
- `PainelRapido` (página Lista): consulta rápida lateral, perfil completo (Fichas).
- `PainelRapidoResumo` (página Lista): consulta rápida lateral, perfil resumido (MME).
- `CuidadoMotivo` (página Painéis e estados): diálogo que pede o motivo antes de mostrar cuidado e saúde.
- `Duplicidade` (página Cadastro): cadastro repetido, com e sem autorização, para e-mail (Novo Alpinista) e CPF (Editar cadastro).
- `ExcluirVinculos` (página Ficha): exclusão de cadastro com vínculos, que oferece inativar.

**Componentes:**
- Chip de conta: o mesmo do Início (iniciais, nome, pasta e seta). Mariana Lopes · Pasta Fichas e Tiago Rocha · Pasta MME. No celular, círculo com as iniciais "ML".
- Painel de consulta rápida: painel branco ao lado da tabela, com a linha escolhida marcada em azul suave e filete azul; rodapé com "Abrir ficha".
- Diálogo de motivo: quatro opções sem nenhuma marcada e botão travado até escolher.

**canvas.json:** 5 boards novos; Excluir passou para 640 × 580; títulos de Preenchimento e MenuAcoes atualizados. Notas novas: `n-painel` (consulta rápida) e `n-retif` (retificações em vigor). Notas reescritas ou completadas: `m-lista`, `m-ficha`, `m-estados`, `n-ficha-b`, `n-cad-novo`, `n-pastas`. Páginas, boards e notas existentes foram preservados.

## 2. Antes / depois

| Onde | Antes | Depois |
|---|---|---|
| Cabeçalho (todas as telas com barra) | Chip "Pasta Fichas" / "Pasta MME" | Chip "Mariana Lopes · Pasta Fichas" / "Tiago Rocha · Pasta MME", mesmo componente do Início |
| Lista (Main) | Clicar no nome abria a ficha | Clicar no nome abre a consulta rápida; "Abrir ficha" na linha continua levando à página completa |
| Consulta rápida | Não existia | Painel lateral com contato, situação, música e 3 últimos itens do caminho; sem CPF, endereço, filiação e saúde. Versão do perfil resumido com WhatsApp, música e histórico de violeiro |
| Ficha · CPF | "Mostrar" | "Mostrar" + "Mostrar fica registrado na auditoria" |
| Ficha · Cuidado e saúde | "Abra só quando precisar; fica registrado quem abriu" | "Só quem tem autorização para cuidado e saúde pode abrir: o SIA pede o motivo e registra na auditoria quem abriu e quando"; o botão leva ao diálogo de motivo |
| Cuidado aberto | "Aberto agora pela pasta Fichas" | "Aberto agora por Mariana Lopes · Pasta Fichas · motivo: Cuidado no Encontro. Registrado na auditoria" |
| Novo Alpinista / Editar cadastro | Só o estado com nome e link do outro cadastro | Prancha com os dois estados: com autorização (nome + "Abrir o cadastro de …") e sem autorização (mensagem genérica) |
| Preenchimento | Barra em 12 segmentos, "9 de 12 dados preenchidos", chip "Faltam 3 dados" | Só a lista objetiva dos campos vazios: "Dados que faltam no cadastro" |
| Excluir | Um diálogo: "O cadastro sai do SIA e não dá para desfazer" | (a) sem vínculos: exclusão definitiva com motivo obrigatório, "Inativar em vez disso"; (b) com vínculos: não exclui por aqui e oferece "Inativar cadastro". Nenhum texto diz o que acontece com os históricos |
| Mais ações | Mudar situação · Excluir cadastro | Inativar cadastro · Excluir definitivamente |
| Prancha "O que cada pasta vê" | Fichas/Diretoria/Suporte: "Criar, editar, excluir, foto, música"; "Cuidado e saúde, escondido até abrir" | "Criar, editar, inativar, foto, música · exclusão definitiva controlada"; "CPF (mostrar com auditoria)"; "Cuidado e saúde só com autorização específica, com motivo" |
| Estados da lista · erro | "Seus filtros continuam salvos" | "Os filtros escolhidos continuam aplicados" (não há filtros salvos) |
| Lista no celular | Gabriela Nunes com chip "Confirmado" (sobra da rodada anterior) | Chip "Ativo" |

## 3. Rastreabilidade

| Alteração | Decisão |
|---|---|
| Chip pessoa + pasta; nota de retificação; nota da prancha | ROD-DL-01 (retificada) |
| Consulta rápida lateral e "Abrir ficha" | ROD-DL-15, CAT-DL-17 B |
| Perfil completo × resumido no painel; "Agora" só na ficha; histórico só com o realizado; sem colunas personalizáveis nem filtros salvos | CAT-DL-17 B, ROD-DL-17 |
| Auditoria no "Mostrar" do CPF; diálogo de motivo no cuidado; cuidado aberto com pessoa e motivo | ROD-DL-16 |
| Dois estados do cadastro repetido | ROD-DL-18.2 |
| Preenchimento sem barra, sem "9 de 12", sem percentual | ROD-DL-18.3 |
| Exclusão em dois estados; Inativar no menu; texto da prancha | CAT-DL-19 B |
| Conferência do "Confirmado" e correção na lista do celular | Item 8 do Prompt 4 |
| Conferência de que não há "Precisa de você", tarefas ou pendências | ROD-DL-22 (retificada) |
| [Proposta] tratado como desenho-alvo (nota de retificação) | ROD-DL-20 |
| Diretoria consulta sem herdar permissões; só o Suporte age como outra pasta (nota da prancha) | ROD-DL-03.1, ROD-DL-02 |

## 4. Telas pendentes (listadas, sem requisitos inventados)

- **Celular · consulta rápida.** Não dá para especificar sem decidir o comportamento (painel por cima da lista, folha que sobe ou ir direto à ficha).
- Celular: lista e ficha do perfil resumido (MME, Formação e demais).
- Celular: Novo Alpinista e Editar cadastro, incluindo o cadastro repetido nos dois estados.
- Celular: gavetas de foto e de música, menu "Mais ações", diálogo de motivo do cuidado e os dois diálogos de exclusão.
- Celular: estados da lista (carregando, sem resultado, erro).
- Desktop: ficha resumida e consulta rápida da Formação (só descrita em texto: o bloco vira o histórico de palestras).

## 5. Divergências para decisão humana (não decididas)

1. **Quem tem a "autorização específica" de saúde em Alpinistas.** Hoje o perfil completo (Fichas, Diretoria e Suporte) recebe restrição de saúde e medicação direto. No Quadrante existe um grupo complementar de saúde. Falta definir se Alpinistas usa o mesmo grupo.
2. **Quando o motivo é exigido.** O desenho pede o motivo sempre. A decisão fala em justificativa "quando exigida". Falta definir em que casos.
3. **Lista de motivos.** Reaproveitei os quatro do PDF com saúde do Quadrante (Cuidado no Encontro, Preparação do Encontro, Emergência, Suporte técnico). Confirmar se valem para a ficha.
4. **Quem vê o nome no cadastro repetido.** Hoje só Fichas, Diretoria e Suporte criam e editam, e todas têm o perfil completo. Assim, ninguém cairia no estado genérico. Falta definir o critério de "autorização" para esse aviso.
5. **Editar cadastro mostra CPF completo e os campos de saúde abertos**, sem etapa de revelação nem motivo. O item 4 do prompt cobre a ficha e o "cuidado aberto", não o formulário. Decidir se a edição também precisa de revelação e motivo.
6. **Exclusão definitiva controlada: por quem?** Hoje Fichas, Diretoria e Suporte excluem. Falta decidir se continua assim ou se fica restrita (ex.: só Suporte). O que conta como vínculo é do ARCH.
7. **Inativar pede motivo?** Desenhado sem motivo. Não há decisão.
8. **"Mudar situação" saiu do menu** e deu lugar a "Inativar cadastro". Pendente → Ativo continua pelo Editar cadastro. Confirmar.
9. **E-mail na consulta rápida do perfil completo.** Tratei e-mail como contato, não como documento. Confirmar.
10. **Campos que contam no "Dados que faltam".** Continua por definir.
11. **"Confirmado" no backend.** `Alpinista.Status` e o filtro ainda aceitam o valor. Falta decidir o destino dos cadastros com esse status (já registrado antes).
12. **Documento `IDENTIDADE_VISUAL.md` desatualizado** neste Project: ainda fala em "acesso único por pasta", no diálogo de exclusão antigo e no "9 de 12". Não editei, porque o registro documental é feito à parte (nota separada com as retificações).

## 6. Para homologação humana

Conferir no canvas, nesta ordem:
1. Página Lista: chip no cabeçalho, a nota laranja de retificações e as duas consultas rápidas (completo e resumido).
2. Página Ficha do Alpinista: CPF com auditoria, cartão de cuidado, e os dois diálogos de exclusão lado a lado.
3. Página Cadastro: Novo Alpinista e a prancha "Cadastro repetido" com os quatro casos.
4. Página Painéis e estados: diálogo de motivo, cuidado aberto, "Dados que faltam", "Mais ações" e o texto do erro da lista.
5. Prancha "O que cada pasta vê": textos de exclusão, CPF e saúde.

O registro no Obsidian deve ser feito à parte, em nota separada que preserve as decisões anteriores e identifique as retificações (ROD-DL-01, ROD-DL-20, ROD-DL-22 e ROD-DL-03.1).
