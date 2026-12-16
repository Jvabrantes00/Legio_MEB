# SIA 2.0 — Finalização do layout · canvas Alpinistas

Data: 15/12/2026 · Canvas: https://claude.ai/artifact/UyQZGuLnQMrgYMF2SGu23W
Base: bloco comum + Prompt 2 (Alpinistas) de `PROMPTS_FINALIZACAO_POR_ABA_2026-12-15.md`.
Status: **para conferência humana.** Nenhuma tela é declarada homologada. Trabalho só de UI/UX: nada em código, repositório, banco ou deploy.

Antes de desenhar, comparei os 23 arquivos publicados com a cópia de trabalho, hash a hash: eram idênticos à versão `1797127233-82c7` (fim dos ajustes de 12/12). Não havia edição manual para preservar.

## 1. Artboards novos e alterados

**Novos (10)**

| Artboard | Página | O que mostra |
|---|---|---|
| `PainelRapidoFormacao` | Lista | Desktop · lista da Formação com o filtro "Já palestrou" e a consulta rápida lateral com o histórico de palestras |
| `ListaResumoCelular` | Lista | Celular · lista do perfil resumido (MME) e a folha de filtros e ordem dessa pasta |
| `ConsultaRapidaCelular` | Lista | Celular · consulta rápida em folha que sobe de baixo, perfil completo (Fichas) e resumido (MME) |
| `FichaResumoFormacao` | Ficha do Alpinista | Desktop · perfil resumido da Formação com o histórico de palestras |
| `FichaResumoCelular` | Ficha do Alpinista | Celular · perfil resumido do MME (histórico de violeiro) e da Formação (histórico de palestras) |
| `CadastroCelular` | Cadastro | Celular · Editar cadastro com navegação por seções e CPF protegido; Novo Alpinista com validação no contexto; seção Cuidado e saúde protegida |
| `DuplicidadeCelular` | Cadastro | Celular · cadastro repetido com e sem autorização |
| `AcoesCelular` | Painéis e estados | Celular · Mais ações, trocar foto, editar música, exclusão definitiva com motivo, exclusão indisponível com inativar |
| `ProtegidoCelular` | Painéis e estados | Celular · CPF com auditoria; cuidado fechado, pedido de motivo, aberto com registro e sem autorização |
| `EstadosCelular` | Painéis e estados | Celular · lista carregando, sem resultado e com erro |

**Alterados (3)**

| Artboard | Mudança |
|---|---|
| `Cadastro` (desktop) | Cuidado e saúde passou a ficar escondido também na edição, com "Mostrar para editar" (pede o motivo). O CPF mostrado para edição ganhou o aviso "mostrado por Mariana Lopes · registrado na auditoria". Pedido do prompt: campos protegidos no formulário com a mesma linguagem do perfil |
| `Ficha` (desktop) | Dado fictício: a palestra "Amizade" virou "Valores e Contravalores", um tema do catálogo usado no Início da Formação |
| `PainelRapido` (desktop) | Mesmo ajuste de dado fictício |

**canvas.json:** 10 boards novos. Quatro títulos de seção: "Celular — Lista e consulta rápida", "Celular — Perfil resumido", "Celular — Cadastro" e "Celular — Ações, acesso protegido e estados". Cinco notas novas (`n-form`, `n-form-ficha`, `n-cel-cad`, `n-cel-est` e os títulos). As notas `n-painel` (o celular da consulta rápida deixou de ser pendente) e `m-cad` (edição protegida) foram completadas. Nenhum board ou nota existente foi removido.

## 2. Pranchas e componentes compartilhados

- **Prancha de celular:** fundo névoa, título, frase de contexto e telas de 390 px lado a lado, cada uma com rótulo, título e uma linha de explicação. Usada nas 8 pranchas de celular.
- **Folha inferior (padrão do celular):** véu navy a 32%, alça, título com botão Fechar de 44 px e botões em largura total. Substitui, no celular, o painel lateral (consulta rápida), as gavetas (foto, música), o menu "Mais ações", o diálogo de motivo e os diálogos de exclusão. Segue a folha de filtros que já existia.
- **Cabeçalho de volta:** seta de 44 px + título, usado no perfil, no cadastro e nas ações. A barra inferior com os 4 módulos fica em todas as telas.
- **Barra de seções do cadastro:** "Seção N de 7" + chips roláveis (a do Cuidado com cadeado), "Próxima: …" no fim de cada seção e barra fixa Cancelar / Salvar acima da navegação.
- **Aviso de proteção:** cadeado + texto curto em névoa, o mesmo do desktop ("Mostrar fica registrado na auditoria", "Perfil resumido: … ficam com a Fichas, a Diretoria e o Suporte").
- **Estados:** esqueleto de linhas; cartão central com ícone, título, texto e saídas; erro em âmbar porque o problema não é da pessoa.
- **Pessoa + pasta:** Mariana Lopes · Fichas (ML), Tiago Rocha · MME (TR) e Helena Costa · Formação (HC), os mesmos nomes do Início.

## 3. Versões desktop e mobile contempladas

| Função | Desktop | Celular |
|---|---|---|
| Lista · perfil completo | Main | ListaCelular |
| Lista · perfil resumido | ListaResumo (MME), PainelRapidoFormacao (Formação) | ListaResumoCelular |
| Filtros e ordem | chips na lista | FiltrosCelular (completo), ListaResumoCelular (resumido) |
| Consulta rápida | PainelRapido, PainelRapidoResumo, PainelRapidoFormacao | ConsultaRapidaCelular |
| Estados da lista | EstadosLista | EstadosCelular |
| Perfil completo | Ficha | FichaCelular |
| Perfil resumido | FichaResumo (MME), FichaResumoFormacao | FichaResumoCelular (MME e Formação) |
| Acesso protegido | Ficha, CuidadoMotivo, CuidadoAberto | ProtegidoCelular |
| Editar cadastro | Cadastro | CadastroCelular |
| Novo Alpinista | NovoAlpinista | CadastroCelular |
| Cadastro repetido | Duplicidade | DuplicidadeCelular (e-mail; o CPF segue o mesmo padrão) |
| Mais ações, foto, música | MenuAcoes, DrawerFoto, DrawerMusica | AcoesCelular |
| Exclusão (com e sem vínculos) | Excluir, ExcluirVinculos | AcoesCelular |
| Dados que faltam | Preenchimento | — (cartão simples; empilha igual no celular) |
| O que cada pasta vê | Pastas | — (prancha de referência) |

## 4. Telas existentes preservadas

Main, ListaCelular, ListaResumo, FiltrosCelular, PainelRapidoResumo, FichaCelular, FichaResumo, Excluir, ExcluirVinculos, NovoAlpinista, Duplicidade, DrawerMusica, DrawerFoto, MenuAcoes, CuidadoAberto, CuidadoMotivo, Preenchimento, EstadosLista e Pastas: sem mudança. Ficha e PainelRapido mudaram só o nome de uma palestra fictícia. Nenhum board foi superado, então nenhum precisou ser marcado como histórico. Nenhuma tela tem "Precisa de você", tarefas ou pendências. "Agora" continua só no perfil individual (Ficha e FichaCelular).

## 5. Telas pendentes e o motivo

Nenhuma tela pedida pelo Prompt 2 ficou sem desenho. Duas observações:

- O **cadastro repetido por CPF no celular** não tem tela própria: segue o mesmo padrão do e-mail, na seção Identificação. Está dito na prancha.
- A **consulta rápida da Formação no celular** não tem tela própria: usa a folha do perfil resumido (MME) com o histórico de palestras no lugar do de violeiro, como no perfil resumido do celular.

## 6. Pendências para o ARCH

Registradas para ARCH, DEV e QA, sem abrir nova rodada de decisões:

1. **Autorização específica de saúde em Alpinistas:** quem tem, e se é o mesmo grupo complementar do Quadrante. Hoje o perfil completo recebe restrição e medicação direto. O desenho tem o estado "sem autorização".
2. **Quando o motivo é exigido** e se a lista de motivos do Quadrante (Cuidado no Encontro, Preparação do Encontro, Emergência, Suporte técnico) vale para a ficha.
3. **Auditoria do "Mostrar" do CPF:** não há endpoint que registre a revelação. Hoje o CPF vem inteiro no contrato completo.
4. **Revelação na edição:** como o formulário recebe CPF e saúde depois do "Mostrar para editar" sem expor tudo no contrato de edição.
5. **Critério de autorização do cadastro repetido** (quem vê o nome e o link). Hoje só quem tem o perfil completo cria e edita.
6. **Exclusão definitiva controlada:** quem pode, o que conta como vínculo, cascata, retenção e privacidade. O motivo obrigatório ainda não existe no backend.
7. **Inativar pede motivo?** O desenho não pede.
8. **Filtros, ordenação e paginação** no servidor para todos os registros que a pasta pode ver (hoje rodam só na página carregada). No celular o desenho usa "Carregar mais 20"; definir se é paginação ou carga contínua.
9. **Ordenação do perfil resumido:** a política só permite nome e grupo. O desenho segue isso.
10. **Histórico formativo** responde 404 quando o Alpinista não tem `pessoa`/PerfilAlpinista. Falta um estado vazio para isso.
11. **Campos que contam em "Dados que faltam".**
12. **"Confirmado"** ainda aceito em `Alpinista.Status` e no filtro: falta o destino dos cadastros com esse status.
13. **Consulta rápida:** a lista já devolve o contrato completo por linha; definir se o painel usa esse dado ou busca a ficha.
14. **Foto pela câmera no celular** (já existe no Pré-Encontro): confirmar o reuso para a foto do perfil.

## 7. Versão final do canvas

`1797339538-3980` (base desta sessão: `1797337247-1355`). 33 arquivos de conteúdo: 32 artboards e o `canvas.json`.

## 8. Roteiro de conferência visual

1. **Página Lista**, de cima para baixo: lista da Fichas → lista do MME → consultas rápidas (completo e resumido) → Formação no desktop → seção "Celular — Lista e consulta rápida" (lista do resumido, filtros, folha da consulta rápida).
2. **Página Ficha do Alpinista:** ficha completa e celular → ficha resumida do MME → exclusões → perfil resumido da Formação → seção "Celular — Perfil resumido".
3. **Página Cadastro:** Editar cadastro desktop (conferir o Cuidado e saúde escondido e o aviso do CPF) → Novo Alpinista → Cadastro repetido → seção "Celular — Cadastro" (seções, validação, seção protegida, cadastro repetido).
4. **Página Painéis e estados:** gavetas, menu, cuidado, dados que faltam, filtros e estados no desktop → seção "Celular — Ações, acesso protegido e estados".
5. Em cada tela de celular, conferir: alvos de 44 px, nada só por cor (os chips têm texto e os erros têm ícone), cabeçalho com pessoa + pasta ou cabeçalho de volta, e a barra inferior com os 4 módulos.
