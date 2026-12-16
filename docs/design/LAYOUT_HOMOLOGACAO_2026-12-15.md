# Layout definitivo — homologação visual e registro de decisões (15/12/2026)

> Status: registro documental consolidado. **A implementação do layout NÃO está autorizada.** A homologação visual de 15/12/2026 abrange aparência, composição, navegação, interações representadas e responsividade. Não equivale a decisão técnica, planejamento, implementação nem homologação funcional, de segurança, jurídica ou de banco.

Precedência: a decisão humana homologada e as retificações explícitas valem mais que os exemplos dos canvases. Os relatórios do Claude Design e os pacotes preservados são evidência de proveniência e de cobertura, não de teste nem de implementação. Os documentos históricos não substituem as decisões vigentes. **CAT-DL** (catálogo original de divergências) e **ROD-DL** (decisões da rodada de 12/12/2026) são identificadores distintos e não são intercambiáveis.

Proveniência: [layout-2026-12](layout-2026-12/README.md). Especificação visual: [IDENTIDADE_VISUAL](IDENTIDADE_VISUAL.md). Norma: [ADR-003](../decisions/ADR-003-identidade-visual.md).

## 1. Homologação visual humana de 15/12/2026

> Homologo visualmente os oito itens do checklist de finalização do layout do SIA 2.0, nas versões indicadas no relatório consolidado de 15/12/2026. Vamos prosseguir para a consolidação documental, sem iniciar a implementação.

Checklist homologado: fundamentos e identidade visual; Login; Início por pasta; Encontros; Alpinistas; Calendário; inscrição pública; consistência geral.

| Canvas | Versão homologada (informada por relatório) | Artboards novos na finalização |
|---|---|---:|
| Login | `1797360011-d128` | 1 |
| Início por pasta | `1797360263-98e5` | 15 |
| Encontros | `1797360763-c1a3` | 13 |
| Alpinistas | `1797343750-55c3` | 10 |
| Calendário | `1797360765-fc20` | 9 |
| Visual definitivo / inscrição pública | `1797360766-3ccb` | 8 |

As versões e os hashes de canvas foram relatados pelo Claude Design; os canvases não foram inspecionados pelo ARCH. Os relatórios individuais citam versões finais diferentes para Encontros, Calendário e Alpinistas (D21); vale a tabela acima, que o humano homologou. Os boards antigos do canvas Visual definitivo (Dashboard, Workspace, Alpinistas, Dashboard no celular) são históricos e não servem como especificação vigente.

## 2. As 32 decisões elementares da rodada de 12/12/2026 (26 blocos ROD-DL)

Os IDs ROD preservam os números usados na conversa. O texto literal das alternativas de ROD-DL-01 a 03 não foi recuperado e não é reconstruído aqui; só a opção escolhida está registrada.

| ID | Opção | Assunto | Regra homologada |
|---|---|---|---|
| ROD-DL-01 | C | Contas individuais e ambiente por pasta | Identidade individual, ambiente compartilhado por pasta, sem credenciais compartilhadas; revogação individual e preservação do histórico. |
| ROD-DL-02 | B | Atuação contextual do Suporte | Suporte atua no contexto de outra pasta; identidade real preservada, auditoria de entrada/saída e ações, faixa persistente, sem ampliação indiscriminada de privilégios. |
| ROD-DL-03 | B | Navegação conforme pasta ativa | Contexto ativo determina navegação e autorização; usuário multipasta pode alternar apenas vínculos autorizados. Backend valida; visão consolidada da Diretoria é proposta, não permissão irrestrita. |
| ROD-DL-04 | C | Retirada do status Confirmado | Cadastro definitivo somente Ativo, Inativo, Pendente. Confirmado pertence a convites. Preservar valor histórico e analisar na migração; sem conversão automática. |
| ROD-DL-05 | B | Aptidão etária e exceção | Aptidão exclusivamente faixa configurada; idade no início do Encontro; Diretoria pode autorizar exceção sem alterar aptidão. Pagamento, foto, conferência e cuidado independentes. |
| ROD-DL-06 | B | Indicação de Violeiros | MME indica composição preferencial; Fichas pode aproveitar integralmente, parcialmente ou combinar; indicação não cria convite, confirmação, trabalho ou alocação automática. |
| ROD-DL-07 | A | Criação de Encontros | Só Diretoria e Suporte criam Encontros em todos os canais. Fichas prepara operacionalmente. |
| ROD-DL-08 | B | Matriz de acesso ao Workspace | Acesso por área e operação; Comunicação foto no Pré e galeria; Formação palestras; MME propostas; Fichas sem galeria; Diretoria consulta/baixa Quadrante sem gerar; saúde e CG contextual independentes. Ver nota matriz. |
| ROD-DL-09 | A | Pré-Encontro por tipo | Escalada, ESPPA e AVC têm Pré-Encontro; Acampamento não. Ocultar aba e configuração quando inaplicável; preparatórias são distintas. |
| ROD-DL-10 | B | Convites de palestrantes | Contato externo e registro manual; resposta, situação de sessão e atuação efetiva independentes; somente realização efetiva no histórico. Sem envio automático. |
| ROD-DL-11 | B | Grupos numerados do Pré-Encontro | Fichas atribui manualmente grupos 1–6 antes e durante; máximo um por edição, possibilidade sem grupo; sem limite rígido proposto; independentes de cores e pós; fora do Quadrante. |
| ROD-DL-12.1 | B | Busca Quem chegou? | Busca unificada por nome/CPF/telefone/número de inscrição; ações conforme origem/estado; avulso separado. Evitar duplicidade e associação automática. |
| ROD-DL-12.2 | B | Conferência cadastral | Registrar conferência com autoria e data, independente de check-in, pagamento, foto, aptidão e cuidado. |
| ROD-DL-12.3 | B | Indicadores do Pré-Encontro | Presentes/esperados, aptos, pagamento pendente, sem foto, cuidados a conferir, dados a conferir. Dados reais e acesso por pasta; não bloqueiam vaga. |
| ROD-DL-13 | B | Grupos por cores no Quadrante | Mover gestão para Quadrante sem alterar regras, capacidades ou snapshots. Cores por Encontro; atribuição manual; Diretoria consulta; Suporte conforme excepcionalidade aprovada. |
| ROD-DL-14.1 | B | Galeria por etapa | Organizar fotos segundo agenda real, com possibilidade sem classificação apresentada no exemplo. |
| ROD-DL-14.2 | B | Operações em lote | Listar, adicionar, substituir, remover; incluir upload/seleção/remoção em lote, arrastar e soltar e classificação. |
| ROD-DL-14.3 | A | Galeria interna | Acesso autenticado por Comunicação, Diretoria e Suporte; Fichas sem galeria. Foto de perfil separada. Sem publicação externa. |
| ROD-DL-15 | C | Perfil híbrido do Alpinista | Painel rápido e página própria; componentes e contratos reutilizados; mesma autorização backend. |
| ROD-DL-16 | B | Proteção de dados por categoria | CPF/RG quando existentes mascarados; revelar exige permissão e auditoria; saúde oculta, autorização específica e justificativa; backend não envia não autorizados; logs sem conteúdo sensível; painel rápido sem documentos completos/saúde; Quadrante independente. |
| ROD-DL-17 | C | Histórico unificado | Atividades efetivas, filtros, correções na origem; convites/alocações/planejamento não contam; respeitar categorias autorizadas, legados sem inventar; sem rankings. |
| ROD-DL-18.1 | B | Cadastro e edição em página | Página própria por seções; conservar regras de campos e operações. |
| ROD-DL-18.2 | B | Validação e duplicidades | Validação junto aos campos e consulta autorizada ao existente; manter integridade, sem mescla automática nem exposição indevida. |
| ROD-DL-18.3 | B | Completude cadastral | Lista de campos faltantes; opcionais não geram pendência; sem percentual e mudança automática de status. |
| ROD-DL-19 | B | Calendário Institucional | Preservar D.6, documentos, publicações e versões; deep link, ordenação e responsividade; criação conforme 07; Pré conforme 09. Expansão futura. |
| ROD-DL-20 | B | Ambientes das demais pastas | Secretaria, Liturgia, Ação Social, Eventos com ambiente e funcionalidades compartilhadas homologadas; sem novos módulos agora; sem números fictícios/ações inoperantes. |
| ROD-DL-21 | B | Início por pasta | Indicadores reais, atalhos e listagens filtradas; sem tarefas, pendências no Início, pontuação ou recursos inexistentes; dados autorizados. |
| ROD-DL-22 | B | Pendências operacionais no Encontro | Na Visão geral, Pendências operacionais derivadas de registros, conforme etapa/tipo/permissão; resolver na origem; sem tarefas manuais, responsável, ranking ou bloqueio automático. Não vale para Início. |
| ROD-DL-23 | B | Inscrição pública | Etapas, acessibilidade, revisão e validações; Escalada/ESPPA, sem login; manter domínio; sem portal, foto, criação automática de Alpinista ou confirmação automática. |
| ROD-DL-24 | B | Login e sessão | Identidade individual, validações, erros seguros, throttling, sessão expirada/retorno seguro, logout, revogação, auditoria; sem cadastro público. MFA e recuperação automatizada avaliados antes de produção em pacote próprio. |
| ROD-DL-25 | B | Implementação incremental | Fundação compartilhada, pacotes incrementais, ARCH planeja, DEV implementa, QA independente, homologação humana; distinguir visual/funcional/corretiva/estrutural. |
| ROD-DL-26 | A | Roadmap consolidado | GE-8 concluído com ressalvas; documentação/Obsidian, layout, refinamento canônico, estabilização, migração, Eventos, expansão futura. Preservar histórico/compatibilidade do legado. |

## 3. As cinco decisões complementares

| ID | Resposta literal | Regra vigente | Dependências não resolvidas |
|---|---|---|---|
| CAT-DL-14 | CAT-DL-14: opção A. | Galeria interna simples por etapas; envio individual/em lote, substituir/remover; acesso autorizado; sem revisão formal, rascunho, publicação ou álbuns personalizados na primeira entrega. Ideias futuras preservadas. | Modelo de etapa, mídia, permissões, limites e falhas parciais. ROD-14.1–14.3. |
| CAT-DL-15 | CAT-DL-15: opção B. | Consultar adiados e cancelados por filtro de situação na listagem existente; histórico só finalizados; não excluir vínculos; adiados retomáveis conforme lifecycle; cancelados não contam realizados. | Contratos, permissões, filtros e lifecycle. ROD-19 não é este CAT. |
| CAT-DL-17 | CAT-DL-17: opção B. | Preservar desenho da lista; busca, filtros, ordenação e paginação de todos os registros autorizados; colunas por pasta; consulta rápida e página completa; Agora somente no perfil, histórico só efetivo; sem filtros salvos/colunas personalizáveis. | Filtros server-side, autorização por campo, carga mobile. ROD-15–18. |
| CAT-DL-19 | CAT-DL-19: opção B. | Inativação como regra; exclusão definitiva controlada, justificada e auditada somente quando elegível; verificar vínculos no backend, bloquear operação normal se houver vínculos históricos; casos excepcionais de privacidade sujeitos à análise institucional/jurídica. | Permissões, vínculos, cascata, retenção, anonimização e exceções. Não presumir DELETE atual seguro. |
| ROD-DL-03.1 | ROD-DL-03.1: opção B. | Diretoria tem visão institucional consolidada e consulta por pasta, mantendo identidade e permissões próprias; não herda permissões nem assume contexto operacional de outra pasta; Suporte pode agir em contexto conforme ROD-02 e auditoria. | Matriz de consulta/operação, capacidades e contratos. |

As datas individuais das cinco respostas não são inferidas: ocorreram entre a conferência de 12/12/2026 e a homologação de 15/12/2026.

## 4. Retificações, esclarecimentos e confirmações

Texto transcrito do adendo de 15/12/2026 (nota 02), preservado.

### Retificação substantiva — ROD-DL-22

A opção B anterior previa Pendências operacionais na visão geral do Encontro. Foi superada pela orientação humana de remover Precisa de você de todas as telas e pela aprovação expressa do parecer que determinou **não substituir por bloco equivalente**. Retirar agrupamentos Atrasada/Esta semana/Próxima e chips de tarefa manual. Preservar indicadores reais próprios das funcionalidades e Como está cada frente. Não criar módulo de tarefas. CAT-DL-16 passa a refletir essa retificação. A nota original permanece histórica; backlog antigo relacionado ao bloco deve ser reavaliado, não apagado.

### Esclarecimento — ROD-DL-20

O humano esclareceu: “2.3 - fui eu que falei que podia acrescentar para não esquecermos no futuro”. Preservar desenhos de funcionalidades futuras como desenho-alvo, sem antecipar implementação. A regra de não exibir dados fictícios ou botões inoperantes como funções reais continua. Secretaria, Liturgia, Ação Social, Eventos e outros desenhos futuros não são autorização de escopo.

### Confirmações da revisão aprovada

- ROD-DL-01: conta individual por coordenador, pasta como espaço de trabalho compartilhado. Prevalece sobre a proposta antiga de credencial compartilhada; não reabrir escolha. ROD-02 atuação contextual auditada e ROD-03 alternância somente entre vínculos autorizados continuam.
- ROD-DL-11: grupos manuais 1–6 antes do dia, sem exigir presença; sem atribuição em lote nesta entrega. Não confundir com grupos do Quadrante.
- ROD-DL-06: Fichas aproveita todos, alguns ou nenhum dos integrantes indicados, combina propostas; indicação não gera automaticamente convite, confirmação ou alocação.
- ROD-DL-16: proteção dos dados em todos os caminhos, inclusive edição; CPF/RG e saúde seguem permissões e auditoria específicas, saúde com justificativa conforme regra; não usar protótipo para definir matriz.
- ROD-DL-04: Confirmado fora do cadastro, preservado para convites; destino dos registros antigos não decidido.
- ROD-DL-05: aptidão etária e autorização excepcional independentes; regra já decidida, reconciliação técnica posterior.
- ROD-DL-23: preservar R3C; relatório final reverteu a opção extra nas três perguntas binárias de cuidado; opção Prefiro não informar somente onde prevista. Não reabrir regras na fase visual.

A aprovação visual em 15/12 abrange os desenhos, não os detalhes fictícios, tokens ainda sugeridos, políticas de segurança ou mecanismos técnicos. A orientação posterior do usuário separa design de regras de negócio; estas permanecem para planejamento e validação com humano quando necessário.

### Esclarecimento da galeria de fotografias (humano, 15/12/2026, na conferência documental com o ARCH)

Não existe revogação da classificação das fotografias por etapas do Encontro. Permanecem vigentes:

- organização por etapas da agenda;
- classificação e reclassificação das fotografias;
- possibilidade de fotografias ainda sem classificação;
- envio individual e múltiplo;
- substituição e remoção;
- acesso exclusivamente interno e autorizado.

A CAT-DL-14, opção A, determina que revisão editorial formal, estados Rascunho/Publicado e álbuns personalizados ficam fora da entrega inicial. As redações do adendo que sugerem proibição da classificação por etapas ("sem classificação" na nota 04 do adendo e no relatório consolidado §7) são imprecisões documentais; os pacotes originais não foram alterados.

## 5. Divergências documentais identificadas (23)

| # | Local | Divergência | Tratamento | Estado |
|---|---|---|---|---|
| D1 | `docs/00_HOME.md` | O bloco "Estado verificado em 2026-11-24" (HEAD `7547ad0`, branch `sia/roadmap-rebaseline`) é a única referência de estado do cabeçalho | Nota de 15/12/2026 apontando o estado vigente, sem apagar o bloco | Tratada neste pacote |
| D2 | `AGENTS.md` (raiz) | "Estado atual" ainda diz "R.3I em andamento" | Fora deste pacote (DOC-P04); pacote separado | Registrada |
| D3 | `docs/PROJECT_STATE.md` | Blocos de 24/11/2026 convivem com as atualizações de 12/12 | Entrada de 15/12/2026 no topo | Tratada neste pacote |
| D4 | `docs/decisions/ADR-003` | Diz que os SVGs do símbolo ainda não estão no repositório; existem em `frontend/public/brand/` (commit `c99eaed`) | Errata datada, texto original preservado | Tratada neste pacote |
| D5 | `docs/decisions/ADR-003` | Acesso único por pasta e "agir como pasta" como divergências em aberto; ressalva da ordem do roadmap | Nota de status remetendo a ROD-DL-01, 02, 03, 03.1 e à ordem vigente | Tratada neste pacote |
| D6 | `docs/design/IDENTIDADE_VISUAL.md` | "Precisa de você" na Visão geral do Encontro como "confirmar se fica" | Marca de superação (ROD-DL-22 retificada) e adendo | Tratada neste pacote |
| D7 | `docs/design/IDENTIDADE_VISUAL.md` | Quadro "Estado das telas" com "Proposta, aguardando ajustes" | Marca de superação e quadro vigente no adendo | Tratada neste pacote |
| D8 | `docs/design/IDENTIDADE_VISUAL.md` | Acesso único por pasta; textos antigos do Login | Marcas de superação (ROD-DL-01 e 24) | Tratada neste pacote |
| D9 | `docs/design/IDENTIDADE_VISUAL.md` | Confirmado "em aberto"; comportamento da exclusão "a confirmar" | Marca de superação (ROD-DL-04 C; CAT-DL-19 B); destino dos registros antigos segue pendente | Tratada neste pacote |
| D10 | `docs/design/IDENTIDADE_VISUAL.md` | Fotos agrupadas por dia; revisão e álbuns na Comunicação | Marcas de superação (ROD-DL-14.1; CAT-DL-14 A) | Tratada neste pacote |
| D11 | `docs/design/IDENTIDADE_VISUAL.md` | Histórico de Encontros "só finalizados" sem a decisão posterior (CAT-DL-15 B) | Registrada neste registro e no adendo, sem marca local | Tratada neste pacote |
| D12 | `docs/HANDOFF.md` | Sequência de 8 itens (12/12) diferente da ordem homologada de 9 etapas | Entrada de 15/12/2026 com a ordem vigente | Tratada neste pacote |
| D13 | `docs/workplans/ROADMAP_REBASELINE.md` | Já se declara registro histórico; não remete à sequência vigente | Nota de remissão | Tratada neste pacote |
| D14 | `docs/AUTHORIZATION_MATRIX.md` | Descreve só o implementado; falta o ponteiro para as decisões homologadas não implementadas | Nota de 15/12/2026 | Tratada neste pacote |
| D15 | AUT-LEDGER, linha 2 | Cabeçalho "LIVRE, entrada 487" obsoleto | Linha preservada; estado vigente é o da entrada mais recente | Tratada na execução (HOM-LAYOUT-01) |
| D16 | AUT-LEDGER | Sem entradas para os commits `9f375c6` e `c99eaed`, para os pacotes, a homologação, as retificações e o DEC-005 | Entradas HOM-LAYOUT-01 a 05 | Tratada na execução |
| D17 | Git | Commits `9f375c6` e `c99eaed` de origem externa ao fluxo ARCH → DEV → QA, sem auditoria independente contemporânea | Registro retroativo, sem autorização ou homologação retroativa (DOC-P02); histórico do Git intacto | Tratada na execução (HOM-LAYOUT-04) |
| D18 | `docs/design/SIA2_*.md` | Dois documentos não rastreados (25/10/2026, protótipo Lovable), sem destino | Mantidos intactos e protegidos | Registrada |
| D19 | Adendo 02, 03, 04 e relatório §7 | Redação ambígua sobre "sem classificação" das fotos; omissão da classificação como vigente | Esclarecimento do humano registrado; pacotes não alterados | Tratada neste pacote |
| D20 | Notas ROD-DL-01, 02, 03 e 22 | Notas originais com "recuperar alternativas literais" e a opção B anterior de ROD-DL-22 | Preservadas; este registro faz a remissão | Tratada neste pacote |
| D21 | Adendo 01 e relatórios por módulo | Versões de canvas diferentes entre relatórios individuais e consolidado (Encontros, Calendário, Alpinistas) | Registrar o consolidado como vigente; divergência relatada, não verificável | Registrada |
| D22 | Backlog de 95 itens | Itens superados ou resolvidos em decisão por retificações e complementares | Anotações na seção de rastreabilidade, sem apagar nem renumerar | Tratada neste pacote |
| D23 | CAT-DL-23 | Uso real dos SVGs no frontend não verificado | Investigação técnica futura | Registrada |

## 6. Inventário consolidado de pendências técnicas

Fontes: relatório consolidado §6 e §7, relatórios por módulo, nota 04 do adendo e backlog histórico. Referência cruzada por origem; nenhum registro é apagado e nenhuma pendência é declarada resolvida. As alegações sobre o comportamento do código vêm dos relatórios e não foram revalidadas pelo ARCH.

### A. Decisão homologada, implementação pendente
| Item | Origem |
|---|---|
| Contas individuais; usuário pessoal; revogação individual | ROD-01, 24 |
| Suporte contextual com auditoria (faixa "agindo como") | ROD-02 |
| Alternância entre vínculos autorizados | ROD-03 |
| Diretoria consultiva sem herdar permissões | ROD-03.1 |
| Criação de Encontros só por Diretoria e Suporte | ROD-07 |
| Remoção do "Precisa de você" e equivalentes | ROD-22 retificada |
| Confirmado fora do cadastro de Alpinista | ROD-04 |
| Aptidão por faixa na idade do início do Encontro; exceção da Diretoria separada | ROD-05 |
| Seis indicadores do Pré-Encontro; conferência cadastral com autoria e data | ROD-12.2, 12.3 |
| Grupos 1–6 antes do dia, manuais, sem lote | ROD-11 |
| Contato, sessão e realização do palestrante independentes | ROD-10 |
| Propostas do MME aproveitadas por Fichas pessoa a pessoa | ROD-06 |
| Grupos por cor dentro do Quadrante | ROD-13 |
| Galeria por etapa, lote, classificação, interna | ROD-14, CAT-14 A |
| Adiados e cancelados por filtro de situação | CAT-15 B |
| Filtros, ordenação e paginação de Alpinistas no servidor | CAT-17 B |
| Inativação como regra; exclusão controlada | CAT-19 B |
| Proteção de dados por categoria (CPF, saúde) | ROD-16 |
| Calendário: deep link, ordenação, ocultar Pré-Encontro no Acampamento | ROD-19, 09 |
| Barra de navegação, tokens, ícones, símbolo, Início por pasta | ADR-003, ROD-21 |

### B. Investigação técnica necessária
| Item | Origem |
|---|---|
| Efeito do DELETE atual sobre vínculos históricos, cascata e retenção | CAT-19 |
| Uso real dos SVGs de marca no frontend (existem em `frontend/public/brand/`) | CAT-23, D23 |
| Agregados do Início: semanas, fora da faixa, inventário por Encontro, violeiros (6/8 contra 2/5), convites (57 contra 54) | Relatório Início |
| Regra de idade do código (último e primeiro dia) contra "idade no início do Encontro" | Relatório Encontros |
| Existência de "Em preparação" com inscrições abertas no ciclo de vida real | Relatório Início |
| Sessão longa no Pré-Encontro (celular) | Relatório Encontros |
| Histórico formativo responde 404 sem Pessoa | Relatório Alpinistas |
| Contrato devolve dias travados no editor do Calendário; contagem de alterações não salvas | Relatório Calendário |
| Backend recusa Pré-Encontro para Acampamento? | Relatório Calendário |
| Mídia protegida na prévia do PDF no celular | Relatório Calendário |

### C. Decisão humana ainda necessária
| Item | Origem |
|---|---|
| Formato do usuário pessoal | Login |
| 403 contra "conta sem pasta" e texto do aviso | Login |
| MFA e recuperação de senha | ROD-24 |
| Quem tem a autorização específica de saúde em Alpinistas; quando o motivo é exigido; lista de motivos | Alpinistas |
| Critério de quem vê o outro cadastro em duplicidade | Alpinistas |
| Inativar pede motivo? Quem pode excluir? | Alpinistas |
| Campos que contam em "Dados que faltam" | Alpinistas, Encontros |
| "Carregar mais" ou paginação clássica | Alpinistas, Encontros |
| Lista de cores dos grupos; unicidade de nome e cor | Encontros |
| Valores do filtro Origem | Encontros |
| Casais de palestrantes contam como 1 ou 2 | Encontros |
| Quais pastas a Diretoria consulta; seletor "Ver" leva selo Desenho-alvo? | Início |
| Critério do indicador "Contas de acesso"; saudação "Olá, [pasta]" ou nome | Início |
| Filtros Eventos e Outros: manter, esconder ou só marcar | Calendário |
| Autoria das publicações: pessoa, pasta ou ambas | Calendário |
| Nome único para reuniões preparatórias; datas e quantidade padrão | Calendário |
| Edição e cancelamento pela própria pessoa na inscrição pública; texto de consentimento | R3C, relatório §6 |
| Rótulos "aprovada" nos títulos do login | Login |
| Termo "classificação" da galeria: esclarecido pelo humano em 15/12 | Registrar |

### D. Correção de comportamento existente
| Item | Origem |
|---|---|
| BUG-CAL-01: publicação anual do calendário dá 500 (aberto, sem correção autorizada; fora do aceite do GE-8) | Memória do projeto, Handoff |
| `AGUARDANDO_DECISAO_DIRETORIA` na aptidão do Pré-Encontro | Relatório Início |
| Formulário do Calendário mostra Pré-Encontro para todos os tipos | Relatório Calendário |
| "Cancelar Encontro" chama o comando direto, sem confirmação | Relatório Calendário |
| `/token/` sem limite de tentativas | Login |
| Editar cadastro mostra CPF completo e campos de saúde abertos | Relatório Alpinistas |
| `Alpinista.Status` e filtro ainda aceitam `confirmado` | Relatório Alpinistas |

### E. Alteração estrutural futura
| Item | Origem |
|---|---|
| Matriz de autorização por endpoint e campo; capabilities por contexto ativo | ROD-08, 16 |
| Registro novo para autorização excepcional de idade | Relatório Encontros |
| Guardar contato do palestrante separado da sessão e da realização | ROD-10 |
| Estado "indicação aproveitada" do MME | ROD-06 |
| Etapa e "sem classificação" em `FotoEncontro`; limites, falha parcial, substituição mantendo etapa | ROD-14 |
| Grupo 1–6 sem presença registrada; um por edição | ROD-11 |
| ADR de identidade, contexto e atuação | ROD-01 a 03.1 |
| Refinamento canônico (Escalada, ESPPA, AVC, Acampamento); retirada operacional do legado; migração histórica; Gestão de Eventos | Roadmap |

### F. Funcionalidade fora do escopo inicial
| Item | Origem |
|---|---|
| Revisão editorial, Rascunho/Publicado e álbuns de fotos | CAT-14 A |
| Módulos de Secretaria, Liturgia, Ação Social, Eventos | ROD-20 |
| Filtros salvos e colunas personalizáveis | CAT-17 B |
| Atribuição de grupos em lote | ROD-11 |
| Portal público, foto, criação automática de Alpinista na inscrição | ROD-23 |
| Gestão de contas (tela de referência de design) | Início |
| Recuperação automatizada de senha e MFA nesta entrega | ROD-24 |

### G. Saneamento exclusivamente documental
| Item | Origem |
|---|---|
| D1 a D23 da matriz de divergências | Relatório complementar |
| Tokens para revisão do design system: cinza terciário, azul pressionado, verde do login, etiqueta neutra, título de folha 18/19 px, etiqueta [Proposta] do Calendário | Relatório consolidado §3 |
| Ilustração definitiva do login (provisória) | Login |
| Boards antigos do Visual definitivo marcados como histórico | Relatório consolidado §5 |
| Versões dos canvases e exportação estática | Adendo 01 |

### H. Gates de produção (pré-existentes)
D-GE5A-11 (validação institucional e jurídica), retenção e restauração de backup, chave própria para saúde e rotação, catálogo real de equipes e funções, homologações específicas de AVC e Acampamento, migração histórica separada.

## 7. Rastreabilidade dos 95 itens do backlog histórico

O backlog original (32 [Existe], 13 [Backend], 50 [Proposta]) está preservado integralmente em `layout-2026-12/SIA_Layout_2026-12-12/Historico/design/BACKLOG_LAYOUT.md`. A tabela abaixo reproduz a triagem preliminar do pacote de 12/12/2026 (nota 03) e acrescenta, na última coluna, anotações de 15/12/2026 por remissão. Nenhum estado ([Existe], [Backend], [Proposta]) é alterado por aprovação de protótipo, nenhum ID é renumerado e nenhum item é apagado. "—" indica nenhuma anotação nova.

| ID | Tela | Item original (resumo preservado) | Encaminhamento preliminar (pacote de 12/12) | Anotação de 15/12/2026 (proposta, sem alterar o estado original) |
|---|---|---|---|---|
| LAY-E-001 | Início por pasta | Dashboard existente: totais, ativos/pendentes/inativos, fichas pendentes antigas e próximos Encontros | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-002 | Início por pasta | Fichas: nome/data próximo Encontro; agenda existente | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-003 | Alpinistas — lista | Total, Novo Alpinista autorizado, busca servidor, anterior/próxima | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-004 | Alpinistas — lista | Lista summary com campos autorizados e restrições de busca por papel | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-005 | Alpinistas — ficha | Nome, dados pessoais autorizados, contato, filiação, sacramentos, edição e exclusão | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-006 | Alpinistas — ficha | Histórico de Encontros concluídos, trabalho TRABALHOU, Eventos | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-007 | Alpinistas — cadastro | Novo e editar em janela, campos atuais e recusa CPF/email duplicado | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-008 | Alpinistas — cadastro | Identificação, contato, filiação, sacramentos tri-state, grupo texto livre, como conheceu e situação na edição | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-009 | Encontros — lista | Lista paginada e operações de Encontro atuais | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-010 | Encontro — Visão geral | Resumo Workspace: capacidade, inscrições, pendentes, confirmados, check-ins, aptos, equipes/funções, vagas estruturais/preenchidas, agenda | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-011 | Encontro — Encontristas | Configuração inscrição: período, vagas, faixa, link e edição; recebidas, pendentes, confirmados | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-012 | Encontro — Encontristas | Busca nome/telefone autorizada, filtros situação/origem, tabela e paginação | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-013 | Encontro — Pré-Encontro | Data/horário/local, configurar, PDFs operacional e cuidado autorizados, três buscas e origens de atendimento | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-014 | Encontro — Pré-Encontro | Presentes/esperados e aptos no resumo; tabela presença, origem, pagamento, aptidão, foto, cuidado | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-015 | Encontro — Pré-Encontro | Regularização, pagamento Pendente/Pago/Isento, foto, ver/conferir cuidado, avulso e configuração inicial | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-016 | Encontro — Pré-Encontro | Comunicação: busca/foto protegida e associação ao perfil | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-017 | Encontro — Equipe e Formação | Equipes/funções e vagas estruturais/preenchidas; preparar equipes, avisos vínculos legados | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-018 | Encontro — Equipe e Formação | Aguardando alocação, alocar/realocar/desalocar/retirar/substituir/resultado, avisos e bloqueios | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-019 | Encontro — Equipe e Formação | Convites de trabalho: seleção, resposta definitiva, confirmação avisos, iniciar trabalho; sem envio | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-020 | Encontro — Equipe e Formação | Sessões e palestrantes internos/externos, criar/editar/cancelar/realizar, Ministrou/Não ministrou | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-021 | Encontro — Quadrante | Gestão de grupos por cor: criar/editar/remover, atribuir/trocar/retirar; atualmente em Equipe | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-022 | Encontro — Quadrante | Histórico atual/anterior, gerar, confirmação retenção, PDFs resumido/detalhado/saúde | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-023 | Encontro — Quadrante | Diálogo saúde sem pré-seleção, motivos padronizados, confidencialidade; justificativa geração quando exigida | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-024 | Encontro — Quadrante | Gerando botão travado e resultado desconhecido: consultar histórico; 120 s e nova consulta sem versão | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-025 | Encontro — Fotos | Atalho funcional para foto do perfil no Pré-Encontro | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-026 | Calendário Institucional | Mês/ano, Hoje, setas, 42 dias, mini-cards até 2 e +N, provisório *, ano com pontos, filtros Todos/Encontros; Eventos/Outros desabilitados | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-027 | Calendário Institucional | Drawer agenda, Abrir Encontro completo conforme acesso, editar/oficializar, + e Novo compromisso para gestores | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-028 | Calendário Institucional | Exportar público/interno, 3 combinações, preview, publicação e histórico | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-029 | Calendário Institucional | Form novo Encontro: nome/tipo/local, dias, Pré opcional, preparatórias, avaliação, aviso conflito consultivo | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-030 | Login | Usuário/senha, entrar, validação, 401 e 502, Entrando com campos travados | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-031 | Ficha pública | Formulário público e envio final de Escalada/ESPPA | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-E-032 | Ficha pública | Campos/validações conforme contrato público existente | Preservar capacidade atual; conferir impacto de ROD-DL-01 a 25 | — |
| LAY-B-001 | Início por pasta | Fichas: etapa lifecycle, total recebido/cancelado, inscrições/vagas, fila por tipo, convites respondidos/enviados | 21 | — |
| LAY-B-002 | Início por pasta | MME: propostas de Violeiros e disponibilidade | 06,21 | — |
| LAY-B-003 | Início por pasta | Secretaria: inventário geral (Material) e entrega individual (EntregaMaterial) | 20 (futuro) | — |
| LAY-B-004 | Alpinistas — lista | Filtros situação, música, formação e ordenação no servidor | CAT-17 pendente de conferência | CAT-DL-17 B: filtros e ordenação no servidor; contratos pendentes. |
| LAY-B-005 | Alpinistas — ficha | Trocar foto/remover, editar música; histórico de Violeiro e Formação | 15,16 | — |
| LAY-B-006 | Alpinistas — ficha | Palestras realizadas no histórico formativo | 17 | — |
| LAY-B-007 | Alpinistas — cadastro | Música Violeiro/Canta e operações de foto fora do formulário atual | 18.1,16 | — |
| LAY-B-008 | Encontros — lista | Coluna concluíram | CAT-15/17, ligação pendente | — |
| LAY-B-009 | Encontro — Visão geral | Lifecycle real e comandos de etapas não ligados à tela | 21,22 (ligação pendente) | — |
| LAY-B-010 | Encontro — Encontristas | Convidados e concluíram, coluna Convite; resolução cadastral, convite, confirmação, resultado | 08 (ligação pendente; sem aprovação de lote) | — |
| LAY-B-011 | Encontro — Equipe e Formação | Atalho propostas MME e aproveitamento oficial por Fichas | 06 | — |
| LAY-B-012 | Encontro — Equipe e Formação | Presença preparatória: reuniões, presente/justificado/sem justificativa e justificativa | 08 (CG contextual preservada) | — |
| LAY-B-013 | Encontro — Fotos | Listar, adicionar, substituir e remover fotos na galeria | 14 | CAT-DL-14 A e ROD-DL-14.1 a 14.3: galeria interna por etapas; o relatório de 15/12 informa que FotoEncontro guarda só a imagem. |
| LAY-P-001 | Início por pasta | Faixa navy global, barra branca, ícones próprios, busca global e seletor por pasta; barra inferior móvel | 01,02,03,25 | — |
| LAY-P-002 | Início por pasta | Fichas: recebidas/canceladas nesta semana, última data, incompletas/mais antiga, fora da faixa e aniversários até Encontro, barras por semana | 05,12,21 | — |
| LAY-P-003 | Início por pasta | Fichas: reuniões da pasta; retirar Aguardando decisão do quadro (não remover regra de vaga) | 05,21 | — |
| LAY-P-004 | Início por pasta | Diretoria: Visão do Movimento, inscrições/vagas, palestrantes confirmados/total e violeiros indicados/vagas, datas por pasta, Ver pasta | 03,06,10,21 | ROD-DL-03.1 B: consulta por pasta sem herdar permissões. |
| LAY-P-005 | Início por pasta | Suporte: acessos das pastas, Alpinistas, Em produção; Agir como pasta e faixa de retorno | 02,21 | ROD-DL-02 B e ROD-DL-03.1 B: Suporte age em contexto com auditoria; Diretoria apenas consulta. |
| LAY-P-006 | Início por pasta | Formação: palestrantes confirmados/total, sem palestrante, convites aguardando; tabela de palestras | 10,21 | — |
| LAY-P-007 | Início por pasta | MME: números, cards, montar nova equipe e Indicar para retiro no Início | 06,21 | — |
| LAY-P-008 | Início por pasta | Comunicação: fotos aguardando revisão, álbuns Rascunho/Publicado | 14,21 (parcial: revisão/álbuns) | CAT-DL-14 A: revisão e álbuns fora da primeira entrega; desenho-alvo preservado. |
| LAY-P-009 | Início por pasta | Secretaria: inventário Encontro, quantidade limite/separada, reservas, entrega por equipe e disponibilidade geral | 20 (futuro) | ROD-DL-20: desenho-alvo preservado; módulo não autorizado. |
| LAY-P-010 | Início por pasta | Liturgia: faixa e aviso Área em produção; bloco próprio não decidido | 20 (futuro) | ROD-DL-20: desenho-alvo preservado; módulo não autorizado. |
| LAY-P-011 | Início por pasta | Ação Social: próxima ação, ações/equipes, progresso e Montar equipe | 20 (futuro) | ROD-DL-20: desenho-alvo preservado; módulo não autorizado. |
| LAY-P-012 | Início por pasta | Eventos: próximo evento, eventos/equipes e Formar equipe | 20,26 (futuro) | ROD-DL-20: desenho-alvo preservado; módulo não autorizado. |
| LAY-P-013 | Alpinistas — lista | Colunas novas: Caminho no Movimento, chips, linha inteira abre ficha, números de página | 15 (parcial: colunas/paginação) | CAT-DL-17 B: busca, filtros, ordenação e paginação no servidor; colunas por pasta. |
| LAY-P-014 | Alpinistas — lista | Retirar Confirmado do seletor de situação | 04 | ROD-DL-04 C: Confirmado fora do cadastro; destino dos registros antigos não decidido. |
| LAY-P-015 | Alpinistas — ficha | Página própria /alpinistas/[id] no lugar da janela | 15 | — |
| LAY-P-016 | Alpinistas — ficha | CPF mascarado com Mostrar; Cuidado escondido até Mostrar informações e registro de abertura | 16 | — |
| LAY-P-017 | Alpinistas — ficha | Agora: convite/trabalho em andamento separado de histórico | 17 (parcial: Agora não homologado) | CAT-DL-17 B: Agora somente no perfil; histórico só efetivo. |
| LAY-P-018 | Alpinistas — ficha | Linha do tempo única por ano, contadores e filtros; cartão de preenchimento por campos reais | 17,18.3 | — |
| LAY-P-019 | Alpinistas — ficha | Mais ações com atalhos e diálogo de exclusão (operação [Existe]) | CAT-19 pendente | CAT-DL-19 B: inativação como regra; exclusão definitiva controlada; efeitos do DELETE atual não verificados. |
| LAY-P-020 | Alpinistas — cadastro | Página com índice lateral e rodapé fixo Cancelar/Salvar | 18.1 | — |
| LAY-P-021 | Alpinistas — cadastro | Erro por campo/topo; email duplicado mostra de quem e link Abrir cadastro | 18.2 | — |
| LAY-P-022 | Alpinistas — cadastro | Remover Confirmado; cuidado protegido com apresentação nova | 04,16 | ROD-DL-04 C e ROD-DL-16: Confirmado removido; cuidado protegido. |
| LAY-P-023 | Encontros — lista | Cards próximos/em andamento com datas provisórias, dias restantes e 3 contagens de progresso | 21 (parcial: fontes e desenho da lista) | — |
| LAY-P-024 | Encontros — lista | Histórico só finalizados por ano; cancelar/adiar fora do histórico | CAT-15 pendente | CAT-DL-15 B: adiados e cancelados consultados por filtro de situação; histórico só finalizados. |
| LAY-P-025 | Encontros — lista | Chips tipo, busca/status, Novo Encontro só Diretoria/Suporte no alvo | 07 (parcial: filtros) | — |
| LAY-P-026 | Encontro — Visão geral | Cabeçalho alvo com etapas 5 segmentos, dias restantes, Ver no Calendário e Mais ações | 19,22 (parcial: ações) | — |
| LAY-P-027 | Encontro — Visão geral | 6 cards de frentes com números e barras; abas com contagem e alerta | 08,12,21,22 (parcial: fontes) | — |
| LAY-P-028 | Encontro — Visão geral | Abas conforme tipo/pasta: Convidados no AVC/Acampamento, Equipe sem Formação no Acampamento, Formação/Violeiros por pasta, Fotos | 06,08,09,14 | — |
| LAY-P-029 | Encontro — Visão geral | Precisa de você lateral | 22 | Superado por ROD-DL-22 retificada: "Precisa de você" removido de todas as telas, sem bloco equivalente. |
| LAY-P-030 | Encontro — Encontristas | Caminho visual e seleção em lote Convidar para participar, ficha lateral com responsável/paróquia | CAT-03/08; lote de convite e ficha lateral pendentes | — |
| LAY-P-031 | Encontro — Encontristas | Aptidão só faixa etária (Não apto fora da faixa) | 05 | — |
| LAY-P-032 | Encontro — Pré-Encontro | Busca unificada Quem chegou? por nome/CPF/telefone/número, ação por estado e link avulso | 12.1 | — |
| LAY-P-033 | Encontro — Pré-Encontro | Contagens pagamento pendente, sem foto e cuidado a conferir; Dados conferidos | 12.2,12.3 | — |
| LAY-P-034 | Encontro — Pré-Encontro | Grupos 1–6 e Sem grupo, atribuição no painel | 11 | — |
| LAY-P-035 | Encontro — Pré-Encontro | Aptidão só faixa; remover aguardando decisão; diálogo Não aprovar vaga | 05 | — |
| LAY-P-036 | Encontro — Equipe e Formação | Quatro seções, cards com barra e chip Completa/Abaixo da referência, Alocar na vaga livre (ação existente) | 08 (parcial: apresentação e cálculo) | — |
| LAY-P-037 | Encontro — Equipe e Formação | Agrupar Formação por bloco do catálogo | 10 (parcial: agrupamento) | — |
| LAY-P-038 | Encontro — Quadrante | Cards O que entra no Quadrante com contagens por domínio | 13 (parcial: fontes) | — |
| LAY-P-039 | Encontro — Quadrante | Colunas por cor, Sem grupo e ações no Quadrante | 13 | — |
| LAY-P-040 | Encontro — Fotos | Aba Fotos e UI arrastar/selecionar; remoção em lote não comprovada | 14.2 | ROD-DL-14.2 e CAT-DL-14 A: seleção, lote, substituição e remoção vigentes; remoção em lote segue não comprovada no backend. |
| LAY-P-041 | Encontro — Fotos | Agrupar por dia da foto | 14.1 | Agrupamento por dia superado por ROD-DL-14.1: organização por etapa da agenda, com classificação e fotos sem classificação. |
| LAY-P-042 | Calendário Institucional | Barra única, tokens globais, ícones próprios, drawer 640/novo 680, cartões agenda 2×2 | 19,25 | — |
| LAY-P-043 | Calendário Institucional | Deep link Ver no Calendário abre mês e drawer; ordenação por datas Preparação/Pré/Dias/Pós | 19 | — |
| LAY-P-044 | Calendário Institucional | Esconder campo Pré-Encontro para Acampamento | 09 | — |
| LAY-P-045 | Login | Painel A navy, cartão névoa, símbolo, mostrar/ocultar e erro por campo (validação existe) | 24 (ilustração pendente) | Login A homologado visualmente em 15/12; ilustração provisória (ROD-DL-24). |
| LAY-P-046 | Login | Sessão terminou com retorno à origem, aviso Você saiu | 24 | Estados do login (desktop e celular) desenhados e homologados visualmente em 15/12 (ROD-DL-24). |
| LAY-P-047 | Login | Muitas tentativas (usuário/IP) e acesso sem pasta 403 | 24 | Estados do login (desktop e celular) desenhados e homologados visualmente em 15/12 (ROD-DL-24); limite de tentativas não implementado. |
| LAY-P-048 | Login | Texto Use o acesso da sua pasta e redefinir com Suporte | 01,24 | Texto superado por ROD-DL-01 e 24: conta pessoal ("Entre com a sua conta pessoal"; "redefinir a sua senha"). |
| LAY-P-049 | Ficha pública | Topo navy, símbolo e cards, etapas com barra, Sim/Não segmentado, aviso privacidade e tom acolhedor | 23 | Inscrição pública homologada visualmente em 15/12 (ROD-DL-23); R3C preservada. |
| LAY-P-050 | Ficha pública | Demais etapas, revisão e confirmação no desenho novo | 23 (desenho pendente) | Etapas, revisão e confirmação desenhadas e homologadas visualmente em 15/12 (ROD-DL-23); regras técnicas pendentes. |

## 8. Decisões de organização documental (DOC-P01 a DOC-P05, homologadas pelo humano em 15/12/2026)

| ID | Decisão |
|---|---|
| DOC-P01 (A) | Os dois pacotes são incorporados integralmente ao repositório, com bytes e manifestos SHA-256 preservados. Obsidian: memória, discussões, histórico e evolução do projeto. Git: documentação oficial e evidências históricas versionadas. AUT-LEDGER: rastreabilidade operacional. Claude Design: referência visual homologada. Os documentos históricos não substituem as decisões vigentes. |
| DOC-P02 (A) | Registro retroativo no AUT-LEDGER dos commits `9f375c6` e `c99eaed` (12/12/2026), identificando a origem externa ao fluxo ARCH → DEV → QA, a ausência de auditoria independente contemporânea do QA, a data original, a data efetiva do registro e a conferência documental posterior pelo ARCH. Sem autorização ou homologação retroativa e sem alterar o histórico do Git. |
| DOC-P03 (A) | Perfil temporário restrito do DEV e autorização nominal dos caminhos externos de leitura e do relatório do QA, para o pacote DOC-LAYOUT-02. |
| DOC-P04 (B) | `AGENTS.md` e `docs/AGENTS_INDEX.md` ficam fora da allowlist; a atualização é pendência documental para pacote separado. |
| DOC-P05 (A) | Exclusividade cooperativa de escrita com verificações de integridade. Nenhuma sessão paralela, inclusive o Claude Design, modifica o repositório nem faz push durante a execução. Não existe trava técnica de exclusividade confirmada. |

## 9. Ordem vigente do roadmap

| Etapa | Estado em 15/12/2026 |
|---|---|
| 1. Gestão de Encontros, GE-1 a GE-8 | Encerrada com as ressalvas existentes |
| 2. Consolidação documental das decisões | Em execução neste pacote (DOC-LAYOUT-02) |
| 3. Implementação incremental do layout definitivo | Não autorizada; depende de planejamento técnico e autorização humana |
| 4. Refinamento dos Encontros e consolidação do modelo canônico | Futuro |
| 5. Retirada das opções operacionais legadas, preservando a compatibilidade histórica | Futuro |
| 6. Estabilização e preparação operacional | Futuro |
| 7. Migração histórica dos dados | Futuro |
| 8. Gestão de Eventos | Futuro |
| 9. Expansão dos demais módulos | Futuro |

A homologação visual do design já ocorreu e não se confunde com a implementação do layout.

## 10. Lacunas e pendências não bloqueantes

- Alternativas literais de ROD-DL-01 a 03: existem apenas na conversa original; não são reconstruídas.
- DEC-005: citado pelo relatório de conferência de 12/12/2026 como registro do vault, com a ordem do roadmap; a fonte não foi conferida e nenhum conteúdo é atribuído a ele aqui.
- Exportações estáticas dos canvases e verificação das versões.
- Destino dos dois documentos `docs/design/SIA2_*.md` não rastreados.
- ADR-004 de identidade e contexto (preferencialmente no pacote técnico P02); atualização dos arquivos AGENTS (pacote separado); avaliação de mecanismo técnico de exclusividade de escrita.
- Todas as pendências técnicas do inventário (seção 6): nenhuma foi iniciada.

## 11. Fontes e integridade

| Pacote | Arquivos | Verificação `sha256sum -c` | SHA-256 do `SHA256SUMS.txt` |
|---|---:|---|---|
| `SIA_Layout_2026-12-12` | 57 (56 + manifesto) | 56/56 OK | `e8ef0c87dae555011baa447073c5dace01fb99efcf7455899ef0901d3b9035d9` |
| `SIA_Layout_Homologacao_2026-12-15` | 22 (21 + manifesto) | 21/21 OK | `83d837108667601d65ccf2426582258c55f4283db8ecaa611d8cf986ef1ff17f` |

Referência anterior do repositório citada pelos pacotes: commit `c99eaeda525eca542576a77e157f911a936cef35`. Os blobs do ADR-003 (`9c82c05b…`) e da especificação visual (`f645243c…`) citados no pacote coincidem com os do HEAD de 15/12/2026.

## 12. Decisões posteriores de 16/12/2026

- IMP-L09 (opção B): saneamento controlado dos tokens antes da fundação visual.
- IMP-L08 (opção B): botão destrutivo contornado para solicitar a ação e preenchido para a confirmação final.
- IMP-L13 (opção A): homologação integral dos refinamentos visuais.

Os valores estão no [Adendo de tokens homologados](IDENTIDADE_VISUAL.md#adendo-de-tokens-homologados-16122026). A linha "Tokens para revisão do design system", no item G da seção 6, fica respondida por esse adendo; a tabela é preservada como registro de 15/12/2026. A implementação no código segue pendente e não está autorizada por este registro.
