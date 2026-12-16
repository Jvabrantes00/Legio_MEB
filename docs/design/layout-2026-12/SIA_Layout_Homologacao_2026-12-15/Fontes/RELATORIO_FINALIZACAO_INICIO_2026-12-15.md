# SIA 2.0 — Relatório de finalização · canvas "Início por pasta"

Data: 15/12/2026 · Sessão: Início por pasta (Prompt 3 de `PROMPTS_FINALIZACAO_POR_ABA_2026-12-15.md`)
Canvas: https://claude.ai/artifact/3vHeEhRp5JXZHoC8stsZ1p · base `1797359884-b5b5` → **versão final `1797360263-98e5`**
Status: **para homologação humana.** Nenhuma tela é declarada homologada.
Escopo: só UI/UX. Nada foi feito em código, repositório, banco ou deploy. Nenhuma regra de negócio foi redefinida.

Antes de desenhar: reli `RELATORIO_MUDANCAS_INICIO_2026-12-15.md` e conferi o canvas no ar. Os 17 arquivos de conteúdo tinham o mesmo hash da versão `1797122118-c745` (fim dos ajustes do Prompt 2). As versões posteriores (`97e1`, `b5b5`) vieram só da atualização do editor. Por isso não havia edição manual a preservar, e nenhum arquivo existente foi alterado nesta sessão.

## 1. Artboards novos e alterados

**Novos (15):**

| Artboard | Página | O que é |
|---|---|---|
| `CelDiretoria` | Diretoria | Início da Diretoria no celular (Visão do Movimento) |
| `CelSeletorDiretoria` | Diretoria | Seletor "Ver" aberto em folha inferior |
| `CelDiretoriaConsulta` | Diretoria | Diretoria consultando o Início da Fichas, identificada como Diretoria |
| `CelSuporte` | Suporte | Início do Suporte no celular, com "Agir como pasta" em lista |
| `CelSuporteAgindo` | Suporte | Faixa "Modo Suporte · Agindo como Fichas" no celular |
| `ContasAcesso` | Suporte | Contas de acesso, desktop · **referência de design** |
| `ContasAcessoCelular` | Suporte | Contas de acesso, celular · **referência de design** |
| `CelSeletorVinculos` | Fichas | Seletor de vínculos em folha inferior |
| `CelFormacao` | Formação | Início no celular; palestras em lista |
| `CelMME` | MME | Início no celular; equipes de violeiros em cartões empilhados |
| `CelComunicacao` | Comunicação | Início no celular; galeria com selos "fora da primeira entrega" |
| `CelSecretaria` | Secretaria | Início no celular; inventário do Encontro e inventário geral em listas |
| `CelLiturgia` | Liturgia | Ambiente em preparação, sem funcionalidades novas |
| `CelAcaoSocial` | Ação Social | Início no celular; ações e equipes em lista |
| `CelEventos` | Eventos | Início no celular; eventos e equipes em lista |

**Alterados:** só `canvas.json`. Entraram 15 boards, 10 títulos de seção e 1 nota ("modelo comum do Celular"). Boards, páginas e notas existentes foram preservados.

## 2. Pranchas e componentes compartilhados

- **Modelo comum do Início no celular** (nota azul na página Visão geral). É o mesmo da Fichas, com a mesma ordem em todas as pastas:
  1. faixa do próximo Encontro;
  2. cabeçalho com SIA, seletor (só Diretoria e Suporte), busca e iniciais da pessoa;
  3. rótulo da pasta com o selo Desenho-alvo, quando couber, e o "Olá";
  4. cartão da contagem com a etapa;
  5. números em grade 2×2, com o cartão ímpar ocupando a linha inteira;
  6. bloco da pasta em lista;
  7. próximas datas;
  8. barra inferior com os 4 módulos.

  As 9 telas novas de pasta foram geradas desse modelo, mudando só o conteúdo.
- **Folha inferior** (véu navy a 32%, alça, título, Fechar de 44 px). Usada nos dois seletores do celular. Segue o padrão já adotado nos canvases de Alpinistas e Encontros.
- **Faixas de contexto no celular:**
  - "Modo Suporte": navy com filete âmbar, nome de quem age, aviso de auditoria e "Voltar ao Suporte".
  - Consulta da Diretoria: azul suave, "continua com as permissões da Diretoria" e "Voltar à Visão do Movimento".

  São as mesmas do desktop, reorganizadas em duas linhas.
- **Tabela → lista:** as tabelas do desktop (palestras e inventários) viram listas de linhas com chip de situação.
- **Selos:** "Desenho-alvo", "Desenho-alvo · fora da primeira entrega" (na Comunicação abreviado para "fora da 1ª entrega" dentro dos cartões de número) e o novo "Referência de design", com o mesmo estilo âmbar.
- **Aviso de referência:** caixa âmbar com ícone de atenção no topo das telas de Contas de acesso, dizendo que funções, permissões e regras serão definidas depois e que a tela não autoriza implementação.

## 3. Versões desktop e mobile contempladas

| Função | Desktop | Celular |
|---|---|---|
| Início · Fichas | Main | Celular (já existia) |
| Início · Diretoria | Diretoria | CelDiretoria |
| Seletor "Ver" da Diretoria | SeletorDiretoria | CelSeletorDiretoria |
| Diretoria consultando outra pasta | DiretoriaConsulta | CelDiretoriaConsulta |
| Início · Suporte | Suporte | CelSuporte |
| Suporte agindo como outra pasta | SuporteAgindo | CelSuporteAgindo |
| Seletor de vínculos | SeletorVinculos | CelSeletorVinculos |
| Contas de acesso (referência) | ContasAcesso | ContasAcessoCelular |
| Início · Formação | Formacao | CelFormacao |
| Início · MME | MME | CelMME |
| Início · Comunicação | Comunicacao | CelComunicacao |
| Início · Secretaria | Secretaria | CelSecretaria |
| Início · Liturgia | Liturgia | CelLiturgia |
| Início · Ação Social | AcaoSocial | CelAcaoSocial |
| Início · Eventos | Eventos | CelEventos |
| O que cada pasta vê | Pastas | — (prancha de referência) |

Celular a 390 px, alvos de toque de 44 px ou mais, nada depende só de hover. Status sempre com texto no chip, nunca só com cor.

## 4. Telas existentes preservadas

Main, Celular, Diretoria, SeletorDiretoria, DiretoriaConsulta, Suporte, SuporteAgindo, SeletorVinculos, Formacao, MME, Comunicacao, Secretaria, Liturgia, AcaoSocial, Eventos e Pastas. **Nenhuma foi editada.** Elas ficam com o mesmo conteúdo e os mesmos hashes da versão `c745`. As notas `fichas-mapa` e `desenho-alvo` também ficam como estavam.

Nenhum board ficou superado nesta sessão, então nenhum precisou ser marcado como histórico.

## 5. Telas que ficaram pendentes e o motivo

- **Detalhe e edição de uma conta no celular** (folha inferior) e o **formulário "Nova conta"**: o desktop mostra o painel lateral como referência, mas as ações e os campos dependem das regras de contas, ainda não definidas. No celular, a lista indica que o detalhe abre em folha inferior, no padrão compartilhado.
- **Conteúdo da Liturgia:** a pasta segue como ambiente em preparação, sem funcionalidades inventadas.
- **Estados de carregamento, vazio, erro, só consulta e indisponibilidade do Início:** não foram desenhados aqui. O padrão de estados fica na prancha compartilhada dos canvases de Encontros e Alpinistas e vale para os cartões e listas do Início.
- **Galeria simples por etapas** (primeira entrega da Comunicação): pertence ao canvas de Encontros / Fotos. No Início fica só o bloco de referência.
- **Atalhos no celular:** seguindo o celular da Fichas, as ações principais ficam nos botões do bloco de cada pasta, sem a caixa "Atalhos" do desktop. É escolha de design, não perda de função.

## 6. Pendências para o ARCH

1. **Contas de acesso:** o critério do número do Início do Suporte (34 é ilustrativo). Também faltam definir quem conta duas vezes quando tem dois vínculos, quais situações existem além de Ativa/Inativa, quais ações existem (editar vínculos, redefinir acesso, desativar) e quem pode usar cada uma.
2. **Seletor da Diretoria:** quais pastas a Diretoria pode consultar. A lista ainda mostra todas, inclusive Suporte. Também falta confirmar se o seletor "Ver" existe ou é desenho-alvo.
3. **Consulta da Diretoria sem herdar permissões** e **"agir como" do Suporte com auditoria:** como garantir isso no backend e no BFF. Hoje o "agir como" não existe.
4. **Seletor de vínculos:** como a troca de ambiente de trabalho se reflete na sessão e nas capabilities.
5. **Números do Início** que dependem de agregados ainda inexistentes (registrados antes):
   - contagens por semana de entrada e "nesta semana";
   - fora da faixa etária;
   - inventário por Encontro com limite, reserva e entrega por equipe (`Material` e `EntregaMaterial` existem, sem tela);
   - violeiros indicados (6/8 no Início × 2/5 no canvas de Encontros);
   - convites (57 × 54).
6. **Etapa do Encontro:** confirmar se "Em preparação" com inscrições abertas existe no ciclo de vida real.
7. **Saudação:** "Olá, [pasta]" ou o nome da pessoa, com contas individuais. O canvas mantém "Olá, [pasta]".
8. **`IDENTIDADE_VISUAL.md`:** a seção "Pasta primeiro" ainda fala em "um único acesso" por pasta, contra a retificação ROD-DL-01.

## 7. Versão final do canvas

`1797360263-98e5` (15/12/2026, 18:44 UTC) · 31 boards · 14 notas · 11 páginas.

## 8. Roteiro de conferência visual

1. **Visão geral:** ler a nota azul "Celular — modelo comum" ao lado da prancha.
2. **Fichas:** comparar Celular (referência) com CelSeletorVinculos (folha inferior, só as pastas vinculadas, Sair).
3. **Diretoria**, na fileira "Celular — Diretoria":
   - CelDiretoria com o seletor "Ver: Todas";
   - CelSeletorDiretoria com o texto "continua como Diretoria, sem as permissões da pasta";
   - CelDiretoriaConsulta com a faixa azul e "Voltar à Visão do Movimento".
4. **Suporte:**
   - na fileira "Celular — Suporte": CelSuporte (lista "Agir como pasta" só com redirecionamento) e CelSuporteAgindo (faixa "Modo Suporte" com auditoria e "Voltar ao Suporte");
   - na fileira "Contas de acesso · referência de design": aviso âmbar no topo, tabela e painel no desktop, lista no celular.
5. **Formação, MME, Comunicação, Secretaria, Liturgia, Ação Social e Eventos:** em cada página, o celular fica ao lado do desktop. Conferir:
   - os selos Desenho-alvo;
   - na Comunicação, as marcas "fora da primeira entrega";
   - na Secretaria, os dois inventários;
   - na Liturgia, que não há funcionalidade nova.
6. Em todas: que nenhuma tela tem "Precisa de você", tarefas ou pontuação, e que os dados batem com o padrão (Escalada 2027.1, 12 a 14 de março, 90 dias).
