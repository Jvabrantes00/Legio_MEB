# Inventário das referências visuais

Cada linha é um artboard (quadro) do canvas, na versão homologada. Uma "prancha" reúne várias telas de celular lado a lado.

Para cada artboard, o pacote tem três arquivos: o HTML original em `html/`, a captura em `capturas/` e a cópia para abrir no navegador em `visualizar/`.

Como ler as colunas:
- **Selos:** marcas de capacidade encontradas no próprio desenho ([Existe], [Backend], [Proposta], Desenho-alvo, Referência de design).
- **Indícios de estados:** busca automática por palavras como carregando, vazio, erro, sucesso, acesso protegido, somente consulta e indisponível. É uma pista para achar a tela, não uma classificação conferida tela a tela.
- **Diálogos / folhas:** quantas caixas de diálogo e folhas inferiores (`role="dialog"`) o arquivo tem.

A mesma lista, com caminhos e hashes, está em `inventario.csv`.

## 00 · Fundamentos (canvas Visual definitivo)

Canvas: SIA 2.0 — Visual definitivo · versão homologada `1797360766-3ccb` · pasta `00-fundamentos/canvas-visual-definitivo/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | Fundamentos — paleta, tipografia, componentes | — | Desktop | Homologado | — | — | 0 / 0 |
| `Icones` | Símbolo e ícones próprios | — | Desktop | Homologado | — | — | 0 / 0 |
| `NavA` | Navegação A — barra superior | — | Desktop | Homologado | — | — | 0 / 0 |
| `NavB` | Navegação B — trilho flutuante | — | Desktop | Registro (alternativa não escolhida) | — | — | 0 / 0 |
| `NavC` | Navegação C — sidebar clara | — | Desktop | Registro (alternativa não escolhida) | — | — | 0 / 0 |

## 01 · Login

Canvas: SIA 2.0 — Login · versão homologada `1797360011-d128` · pasta `01-login/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | A · Painel dividido (aprovada em 12/12/2026) | — | Desktop | Homologado | — | — | 0 / 0 |
| `DesktopB` | B · Centralizada (não escolhida, só registro) | — | Desktop | Registro (alternativa não escolhida) | — | — | 0 / 0 |
| `Celular` | Celular | — | Celular | Homologado | — | — | 0 / 0 |
| `CelularSessao` | Celular · sessão terminou | — | Celular | Homologado | — | — | 0 / 0 |
| `Hoje` | Hoje (código atual, para comparar) | — | Desktop | Registro (tela atual, só para comparar) | — | — | 0 / 0 |
| `Estados` | Estados do formulário | — | Desktop | Homologado | [Existe], [Proposta] | erro, sucesso, acesso restrito/protegido, indisponível | 0 / 0 |
| `CelularEstados` | Celular · estados do login (prancha compartilhada) | — | Celular (prancha com várias telas) | Homologado | [Existe], [Proposta] | erro, sucesso, indisponível | 0 / 0 |

## 02 · Início por pasta

Canvas: SIA 2.0 — Início por pasta · versão homologada `1797360263-98e5` · pasta `02-inicio/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | Início · Pasta Fichas (desktop) | Fichas | Desktop | Homologado | — | — | 0 / 0 |
| `Celular` | Início · Pasta Fichas (celular) | Fichas | Celular | Homologado | — | — | 0 / 0 |
| `Diretoria` | Início · Diretoria (vê todas as pastas) | Diretoria | Desktop | Homologado | — | — | 0 / 0 |
| `Pastas` | O que cada pasta vê no Início | Visão geral | Desktop | Homologado | Desenho-alvo | acesso restrito/protegido | 0 / 0 |
| `Suporte` | Início · Suporte (age como qualquer pasta) | Suporte | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `Formacao` | Início · Pasta Formação | Formação | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `MME` | Início · Pasta MME | MME | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `Comunicacao` | Início · Pasta Comunicação | Comunicação | Desktop | Homologado | Desenho-alvo | sucesso | 0 / 0 |
| `Secretaria` | Início · Pasta Secretaria | Secretaria | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `Liturgia` | Início · Pasta Liturgia (em produção) | Liturgia | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `AcaoSocial` | Início · Pasta Ação Social | Ação Social | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `Eventos` | Início · Pasta Eventos | Eventos | Desktop | Homologado | Desenho-alvo | — | 0 / 0 |
| `SeletorDiretoria` | Diretoria · seletor “Ver” aberto | Diretoria | Celular | Homologado | — | — | 0 / 0 |
| `SuporteAgindo` | Suporte agindo como Fichas · faixa fixa | Suporte | Desktop | Homologado | — | — | 0 / 0 |
| `DiretoriaConsulta` | Diretoria consultando a Fichas · continua como Diretoria | Diretoria | Desktop | Homologado | — | — | 0 / 0 |
| `SeletorVinculos` | Conta com mais de um vínculo · seletor de pasta | Fichas | Celular | Homologado | — | — | 0 / 0 |
| `CelSeletorVinculos` | Celular · seletor de vínculos (folha inferior) | Fichas | Celular | Homologado | — | — | 1 / 1 |
| `CelDiretoria` | Celular · Início da Diretoria | Diretoria | Celular | Homologado | — | — | 0 / 0 |
| `CelSeletorDiretoria` | Celular · seletor “Ver” (folha inferior) | Diretoria | Celular | Homologado | — | — | 1 / 1 |
| `CelDiretoriaConsulta` | Celular · Diretoria consultando a Fichas | Diretoria | Celular | Homologado | — | — | 0 / 0 |
| `CelSuporte` | Celular · Início do Suporte | Suporte | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelSuporteAgindo` | Celular · Suporte agindo como Fichas | Suporte | Celular | Homologado | — | — | 0 / 0 |
| `ContasAcesso` | Contas de acesso · desktop · referência de design | Suporte | Desktop | Referência de design (sem autorização de implementação) | Referência de design | acesso restrito/protegido | 0 / 0 |
| `ContasAcessoCelular` | Contas de acesso · celular · referência de design | Suporte | Celular | Referência de design (sem autorização de implementação) | Referência de design | acesso restrito/protegido | 0 / 0 |
| `CelFormacao` | Celular · Início da Formação | Formação | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelMME` | Celular · Início do MME | MME | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelComunicacao` | Celular · Início da Comunicação | Comunicação | Celular | Homologado | Desenho-alvo | sucesso | 0 / 0 |
| `CelSecretaria` | Celular · Início da Secretaria | Secretaria | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelLiturgia` | Celular · Início da Liturgia | Liturgia | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelAcaoSocial` | Celular · Início da Ação Social | Ação Social | Celular | Homologado | Desenho-alvo | — | 0 / 0 |
| `CelEventos` | Celular · Início da Eventos | Eventos | Celular | Homologado | Desenho-alvo | — | 0 / 0 |

## 03 · Alpinistas

Canvas: SIA 2.0 — Alpinistas · versão homologada `1797343750-55c3` · pasta `03-alpinistas/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | Alpinistas · lista da Fichas (desktop) | Lista | Desktop | Homologado | — | — | 0 / 0 |
| `ListaCelular` | Alpinistas · lista (celular) | Lista | Celular | Homologado | — | — | 0 / 0 |
| `ListaResumo` | Alpinistas · lista do MME (perfil resumido) | Lista | Desktop | Homologado | — | — | 0 / 0 |
| `Ficha` | Ficha completa · Fichas, Diretoria e Suporte (desktop) | Ficha do Alpinista | Desktop | Homologado | — | acesso restrito/protegido | 0 / 0 |
| `FichaCelular` | Ficha completa (celular) | Ficha do Alpinista | Celular | Homologado | — | acesso restrito/protegido | 0 / 0 |
| `FichaResumo` | Ficha resumida · como o MME vê | Ficha do Alpinista | Desktop | Homologado | — | — | 0 / 0 |
| `Excluir` | Excluir · (a) sem vínculos: exclusão definitiva com motivo | Ficha do Alpinista | Desktop | Homologado | — | acesso restrito/protegido | 1 / 0 |
| `Cadastro` | Editar cadastro (desktop) | Cadastro | Desktop | Homologado | — | erro, acesso restrito/protegido | 0 / 0 |
| `NovoAlpinista` | Novo Alpinista · e-mail já cadastrado | Cadastro | Desktop | Homologado | — | — | 0 / 0 |
| `DrawerMusica` | Gaveta · editar música (MME) | Painéis e estados | Desktop | Homologado | — | — | 1 / 1 |
| `DrawerFoto` | Gaveta · trocar foto do perfil | Painéis e estados | Desktop | Homologado | — | acesso restrito/protegido | 1 / 1 |
| `MenuAcoes` | Mais ações aberto (inativar como regra) | Painéis e estados | Desktop | Homologado | — | — | 0 / 0 |
| `CuidadoAberto` | Cuidado e saúde depois de Mostrar | Painéis e estados | Desktop | Homologado | — | acesso restrito/protegido | 0 / 0 |
| `Preenchimento` | Dados que faltam no cadastro (sem percentual) | Painéis e estados | Desktop | Homologado | — | — | 0 / 0 |
| `FiltrosCelular` | Filtros e ordem (celular) | Painéis e estados | Celular | Homologado | — | — | 1 / 1 |
| `EstadosLista` | Lista · carregando, sem resultado e erro | Painéis e estados | Desktop | Homologado | — | carregando, vazio, erro | 0 / 0 |
| `Pastas` | O que cada pasta vê em Alpinistas | O que cada pasta vê | Desktop | Homologado | — | acesso restrito/protegido, somente consulta | 0 / 0 |
| `PainelRapido` | Consulta rápida lateral · perfil completo (Fichas) | Lista | Desktop | Homologado | — | — | 0 / 0 |
| `PainelRapidoResumo` | Consulta rápida lateral · perfil resumido (MME) | Lista | Desktop | Homologado | — | — | 0 / 0 |
| `ExcluirVinculos` | Excluir · (b) com vínculos: oferece inativar | Ficha do Alpinista | Desktop | Homologado | — | — | 1 / 0 |
| `CuidadoMotivo` | Cuidado e saúde · pede o motivo antes de mostrar | Painéis e estados | Desktop | Homologado | — | acesso restrito/protegido | 1 / 0 |
| `Duplicidade` | Cadastro repetido · com e sem autorização | Cadastro | Desktop | Homologado | — | — | 0 / 0 |
| `PainelRapidoFormacao` | Consulta rápida lateral · Formação (desktop) | Lista | Desktop | Homologado | — | — | 0 / 0 |
| `ListaResumoCelular` | Celular — Lista do perfil resumido | Lista | Celular (prancha com várias telas) | Homologado | — | — | 1 / 1 |
| `ConsultaRapidaCelular` | Celular — Consulta rápida | Lista | Celular (prancha com várias telas) | Homologado | — | — | 2 / 2 |
| `FichaResumoFormacao` | Perfil resumido · Formação (desktop) | Ficha do Alpinista | Desktop | Homologado | — | — | 0 / 0 |
| `FichaResumoCelular` | Celular — Perfil resumido | Ficha do Alpinista | Celular (prancha com várias telas) | Homologado | — | acesso restrito/protegido | 0 / 0 |
| `CadastroCelular` | Celular — Novo Alpinista e Editar cadastro | Cadastro | Celular (prancha com várias telas) | Homologado | — | acesso restrito/protegido | 0 / 0 |
| `DuplicidadeCelular` | Celular — Cadastro repetido | Cadastro | Celular (prancha com várias telas) | Homologado | — | — | 0 / 0 |
| `AcoesCelular` | Celular — Ações do perfil | Painéis e estados | Celular (prancha com várias telas) | Homologado | — | acesso restrito/protegido, indisponível | 5 / 5 |
| `ProtegidoCelular` | Celular — Acesso protegido | Painéis e estados | Celular (prancha com várias telas) | Homologado | — | acesso restrito/protegido | 1 / 1 |
| `EstadosCelular` | Celular — Estados da lista | Painéis e estados | Celular (prancha com várias telas) | Homologado | — | carregando, vazio, erro | 0 / 0 |

## 04 · Encontros

Canvas: SIA 2.0 — Encontros · versão homologada `1797360763-c1a3` · pasta `04-encontros/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | Encontros · lista (desktop) | Lista e Visão geral | Desktop | Homologado | — | — | 0 / 0 |
| `ListaCelular` | Encontros · lista (celular) | Lista e Visão geral | Celular | Homologado | — | — | 0 / 0 |
| `Encontro` | Encontro › Visão geral (desktop · Diretoria) | Lista e Visão geral | Desktop | Homologado | — | — | 0 / 0 |
| `EncontroCelular` | Encontro › Visão geral (celular) | Lista e Visão geral | Celular | Homologado | — | — | 0 / 0 |
| `Pastas` | O que cada pasta vê no Encontro | Lista e Visão geral | Desktop | Homologado | — | — | 0 / 0 |
| `Encontristas` | Encontristas · Fichas (desktop) | Encontristas | Desktop | Homologado | — | — | 0 / 0 |
| `PreEncontro` | Pré-Encontro · Fichas no dia (desktop) | Pré-Encontro | Desktop | Homologado | — | — | 0 / 0 |
| `PreEncontroCelular` | Pré-Encontro · Fichas no celular | Pré-Encontro | Celular | Homologado | — | — | 0 / 0 |
| `PreEncontroFotos` | Pré-Encontro · fotos do perfil (Comunicação) | Pré-Encontro | Celular | Homologado | — | acesso restrito/protegido | 1 / 1 |
| `Equipe` | Equipe e Formação · Equipes | Equipe e Formação | Desktop | Homologado | — | — | 0 / 0 |
| `EquipeConvites` | Equipe e Formação · Convites de trabalho (avisos em destaque) | Equipe e Formação | Desktop | Homologado | — | — | 0 / 0 |
| `EquipeFormacao` | Equipe e Formação · Formação | Equipe e Formação | Desktop | Homologado | — | — | 0 / 0 |
| `EquipePresenca` | Equipe e Formação · Presença nas reuniões preparatórias (cenário: depois da 1ª reunião) | Equipe e Formação | Desktop | Homologado | — | — | 0 / 0 |
| `Quadrante` | Quadrante · grupos por cor, versões e PDFs (semana do Encontro) | Quadrante | Desktop | Homologado | — | acesso restrito/protegido | 1 / 0 |
| `Fotos` | Fotos · galeria do Encontro por etapa da agenda (cenário: depois do Encontro) | Fotos | Desktop | Homologado | — | sucesso, acesso restrito/protegido | 0 / 0 |
| `PaineisPre` | Painéis · Pré-Encontro | Painéis e estados | Desktop | Homologado | [Existe], [Proposta] | acesso restrito/protegido | 3 / 0 |
| `PaineisEquipe` | Painéis · Equipe | Painéis e estados | Desktop | Homologado | [Existe] | — | 5 / 0 |
| `PaineisOutros` | Painéis · Inscrições, Formação e Quadrante | Painéis e estados | Desktop | Homologado | [Existe], [Proposta] | — | 5 / 0 |
| `Estados` | Estados das abas | Painéis e estados | Desktop | Homologado | [Existe], [Proposta] | carregando, vazio, erro, acesso restrito/protegido, somente consulta, indisponível | 0 / 0 |
| `ListaFichas` | Encontros · lista da pasta Fichas (sem “Novo Encontro”) e filtro de status aberto | Lista e Visão geral | Desktop | Homologado | — | — | 0 / 0 |
| `EncontroSuporte` | Encontro › Visão geral · Suporte agindo como Fichas (faixa fixa) | Lista e Visão geral | Desktop | Homologado | — | — | 0 / 0 |
| `PreEncontroGrupos` | Pré-Encontro · grupos 1–6 antes do dia | Pré-Encontro | Desktop | Homologado | — | — | 0 / 0 |
| `EquipePropostas` | Equipe · análise das propostas do MME pela Fichas | Equipe e Formação | Desktop | Homologado | — | — | 0 / 0 |
| `CelEncontristas` | Celular — Encontristas · resumo, filtros, dados da pessoa e seleção | Encontristas | Celular (prancha com várias telas) | Homologado | [Existe] | — | 2 / 2 |
| `CelPreGrupos` | Celular — Pré-Encontro · grupos antes do dia | Pré-Encontro | Celular (prancha com várias telas) | Homologado | [Proposta] | — | 1 / 1 |
| `PreAutorizacao` | Pré-Encontro · autorização excepcional e completar cadastro (desktop) | Pré-Encontro | Desktop | Homologado | [Proposta] | — | 3 / 0 |
| `CelPreAtendimento` | Celular — Pré-Encontro · autorização excepcional e dados do cadastro | Pré-Encontro | Celular (prancha com várias telas) | Homologado | [Proposta] | acesso restrito/protegido | 4 / 3 |
| `CelEquipes` | Celular — Equipe e Formação · Equipes | Equipe e Formação | Celular (prancha com várias telas) | Homologado | [Existe] | — | 2 / 2 |
| `CelConvites` | Celular — Equipe e Formação · Convites de trabalho | Equipe e Formação | Celular (prancha com várias telas) | Homologado | [Existe] | — | 2 / 2 |
| `CelFormacao` | Celular — Equipe e Formação · Formação e presença | Equipe e Formação | Celular (prancha com várias telas) | Homologado | [Existe], [Proposta] | — | 2 / 2 |
| `CelPropostas` | Celular — Equipe e Formação · propostas de Violeiros do MME | Equipe e Formação | Celular (prancha com várias telas) | Homologado | [Proposta] | vazio | 1 / 0 |
| `CelQuadranteGrupos` | Celular — Quadrante · composição e grupos por cor | Quadrante | Celular (prancha com várias telas) | Homologado | [Existe] | — | 1 / 1 |
| `CelQuadranteVersoes` | Celular — Quadrante · versões, PDFs e dados protegidos | Quadrante | Celular (prancha com várias telas) | Homologado | [Existe] | acesso restrito/protegido | 2 / 1 |
| `CelFotos` | Celular — Fotos | Fotos | Celular (prancha com várias telas) | Homologado | [Proposta], Desenho-alvo | — | 1 / 1 |
| `CelEstrutura` | Celular — Estrutura compartilhada | Painéis e estados | Celular (prancha com várias telas) | Homologado | [Existe] | — | 2 / 1 |
| `CelEstados` | Celular — Estados (prancha compartilhada) | Painéis e estados | Celular (prancha com várias telas) | Homologado | [Existe] | carregando, vazio, erro, acesso restrito/protegido, somente consulta, indisponível | 0 / 0 |

## 05 · Calendário

Canvas: SIA 2.0 — Calendário · versão homologada `1797360765-fc20` · pasta `05-calendario/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Main` | Calendário · mês (desktop, Diretoria) | — | Desktop | Homologado | — | — | 0 / 0 |
| `Celular` | Calendário · mês (celular, dia selecionado) | — | Celular | Homologado | — | — | 0 / 0 |
| `Drawer` | Calendário · drawer do Encontro | — | Desktop | Homologado | — | — | 1 / 1 |
| `Exportar` | Calendário · exportar e publicar PDF | — | Desktop | Homologado | — | sucesso | 1 / 0 |
| `Ano` | Calendário · ano (desktop) | — | Desktop | Homologado | — | — | 0 / 0 |
| `NovoCompromisso` | Calendário · novo compromisso (Diretoria e Suporte) | — | Desktop | Homologado | — | — | 1 / 1 |
| `CelAno` | Celular — Visão anual | — | Celular (prancha com várias telas) | Homologado | [Existe] | — | 0 / 0 |
| `ConsultaPasta` | Calendário · consulta por pasta sem gestão (Formação) | — | Desktop | Homologado | — | — | 0 / 0 |
| `ChegadaEncontro` | Calendário · chegada pelo “Ver no Calendário” | — | Desktop | Homologado | — | — | 1 / 1 |
| `CelPainel` | Celular — Painel do Encontro | — | Celular (prancha com várias telas) | Homologado | [Existe] | somente consulta | 3 / 0 |
| `EditorAgenda` | Calendário · editar calendário (desktop) | — | Desktop | Homologado | — | — | 1 / 1 |
| `CelEditor` | Celular — Editar calendário | — | Celular (prancha com várias telas) | Homologado | [Existe], [Proposta] | — | 4 / 0 |
| `NovoAcampamento` | Calendário · novo compromisso, tipo Acampamento | — | Desktop | Homologado | — | — | 1 / 1 |
| `CelNovo` | Celular — Novo compromisso | — | Celular (prancha com várias telas) | Homologado | [Existe], [Proposta] | — | 3 / 0 |
| `CelExportar` | Celular — Exportar e publicar PDF | — | Celular (prancha com várias telas) | Homologado | [Existe] | sucesso | 5 / 0 |

## 06 · Inscrição pública

Canvas: SIA 2.0 — Visual definitivo · versão homologada `1797360766-3ccb` · pasta `06-inscricao-publica/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Inscricao01` | Inscrição · Etapa 1 — Sobre você | — | Celular | Homologado | — | — | 0 / 0 |
| `Inscricao02` | Inscrição · Etapa 2 — Endereço e responsável (menor) | — | Celular | Homologado | — | — | 0 / 0 |
| `Inscricao03` | Inscrição · Etapa 3 — Sacramentos e origem | — | Celular | Homologado | — | — | 0 / 0 |
| `Inscricao` | Inscrição · Etapa 4 — Cuidado e acolhimento | — | Celular | Homologado | — | — | 0 / 0 |
| `Inscricao05` | Inscrição · Etapa 5 — Revisão | — | Celular | Homologado | — | — | 0 / 0 |
| `InscricaoFim` | Inscrição · Confirmação final | — | Celular | Homologado | — | sucesso | 0 / 0 |
| `InscricaoEsppa` | Inscrição ESPPA · Etapa 2 — cônjuge ou pessoa de referência | — | Celular (prancha com várias telas) | Homologado | — | — | 0 / 0 |
| `InscricaoEstados` | Inscrição · Estados — validação, envio, erro, encerrada | — | Celular (prancha com várias telas) | Homologado | — | erro | 0 / 0 |
| `InscricaoDesktop` | Inscrição · Desktop (padrão para todas as etapas) | — | Desktop | Homologado | — | — | 0 / 0 |

## 00 · Histórico superado (não usar como referência de tela)

Canvas: SIA 2.0 — Visual definitivo · versão homologada `1797360766-3ccb` · pasta `00-fundamentos/historico-superado/`

| Artboard | Título no canvas | Página | Dispositivo | Natureza | Selos | Indícios de estados | Diálogos / folhas |
|---|---|---|---|---|---|---|---|
| `Dashboard` | Dashboard por pasta (desktop) · histórico, superado pelo canvas Início | — | Desktop | Histórico superado | — | — | 0 / 0 |
| `Workspace` | Workspace do Encontro · histórico, superado pelo canvas Encontros | — | Desktop | Histórico superado | — | — | 0 / 0 |
| `Alpinistas` | Alpinistas — lista e ficha · histórico, superado pelo canvas Alpinistas | — | Desktop | Histórico superado | — | — | 0 / 0 |
| `Mobile` | Dashboard no celular · histórico, superado pelo canvas Início | — | Celular | Histórico superado | — | — | 0 / 0 |

## Totais

- Artboards: 139
- Celular: 34
- Celular (prancha com várias telas): 28
- Desktop: 77
- Com diálogos ou folhas inferiores: 39
- Com selo Desenho-alvo: 18
- Referência de design (sem autorização de implementação): 2
- Histórico superado: 4
- Alternativas não escolhidas, só como registro: 3 (Login B, Navegação B e Navegação C)
- Registro da tela atual, só para comparar: 1 (Login "Hoje")

## Recursos gráficos

- `00-fundamentos/simbolo/`: 4 SVGs do símbolo, idênticos (por SHA-256) aos arquivos enviados ao canvas.
- `00-fundamentos/icones/`: 18 ícones próprios, extraídos do board `Icones`.
