# Handoff 

## Atualização de 2026-12-23 (limite de tentativas no login, SEG-01)

O login em `POST /api/token/` limita cada nome de usuário a 5 tentativas por minuto e 30 por hora, incluindo tentativas com senha correta ou incorreta. Terceiros podem travar o nome de usuário por alguns minutos ao esgotar a cota. O `/admin/` do Django fica fora desse limite. Com vários processos, a contagem precisa de cache compartilhado.

## Atualização de 2026-12-23 (limpeza do layout, L3i)

O tema antigo `escalada.*` foi removido; a Sidebar antiga não existe mais. Os pendentes registrados nas seções de 12 e 15/12 sobre tokens globais, ícones, SVGs do símbolo e implementação do layout ficam superados pelos pacotes L1 a L3 e Quadrante. Continua pendente o texto de consentimento da inscrição pública. Sem mudança de backend.

## Atualização de 2026-12-23 (aba Quadrante)

Quadrante no layout do desenho; grupos por cor movidos de Equipe e Formação para a aba Quadrante. Sem mudança de backend ou de PDFs.

## Atualização de 2026-12-23 (inscrição pública e convite, L3h)

Inscrição pública em cinco etapas e identidade nova; convite na identidade nova. Texto de consentimento pendente. Sem mudança de backend.

## Atualização de 2026-12-22 (Alpinistas, L3g)

A área de Alpinistas está na identidade nova e dividida em componentes. Foram corrigidos a ordem Z-A, o estado vazio da busca e o recarregamento após salvar. Foto, música, inativar, motivo de exclusão, CPF e saúde protegidos, duplicidade e filtros por música/formação dependem de backend e não estão autorizados.

## Atualização de 2026-12-22 (Ver no Calendário)

Os testes instáveis foram publicados em `9f01bc4`; este pacote faz o botão abrir o Calendário no mês do Encontro.

## Atualização de 2026-12-22 (testes instáveis)

O layout da Formação foi publicado em `c00e844`; este pacote corrige a Agenda montada em duplicidade no Workspace sem resumo e a ordem de foco em um teste do Quadrante.

## Atualização de 2026-12-22 (layout da Formação)

O layout de Equipes e Convites foi publicado em `d5c1355`; este pacote aplica o layout à Formação; demais abas e lote 3 não autorizados.

## Atualização de 2026-12-22 (layout de Equipes e Convites)

O layout da aba Encontristas foi publicado em `1c71627`; este pacote aplica o layout a Equipes e Convites com atalhos por seção. Formação, demais abas e lote 3 não autorizados.

## Atualização de 2026-12-22 (layout da aba Encontristas)

O layout da Visão geral foi publicado em `86d83e0`; este pacote aplica o layout à aba Encontristas e mantém o bloco legado. Demais abas e lote 3 não autorizados.

## Atualização de 2026-12-22 (layout da Visão geral do Encontro)

Lote 2A publicado em `be9e122`; esta amostra aplica o layout ao cabeçalho, às abas e à Visão geral; demais abas e lote 3 não autorizados.

## Atualização de 2026-12-22 (identidade visual: lote 2A, L3f)

Lote 1 publicado em `b8cf8a5`; o 2A redesenha as abas do Encontro; 2B e lote 3 não autorizados.

## Atualização de 2026-12-21 (identidade visual: lote 1, L3d e L3e)

L3c publicado em `fcb0332`; o lote 1 redesenha a lista de Encontros, a Visão geral e o Pré-Encontro; lotes 2 e 3 não autorizados.

## Atualização de 2026-12-21 (identidade visual: L3c)

BUG-CAL-01 publicado em `a67d187`; L3c redesenha o Início; L3d em diante não autorizados.

## Atualização de 2026-12-20 (BUG-CAL-01)

L3b publicado em `a4b6263`; corrige a publicação anual do Calendário (mes opcional no serviço).

## Atualização de 2026-12-20 (identidade visual: L3b3)

L3b2 publicado em `60f0f47`; L3b3 redesenha o novo compromisso e o editor da agenda. L3c em diante não autorizados.

## Atualização de 2026-12-20 (identidade visual: L3b2)

L3b1 publicado em `47ccaab` e CONF-01 em `86e589c`; L3b2 redesenha o painel do Encontro e a exportação. L3b3 em diante não autorizados.

## Atualização de 2026-12-20 (confirmação do cancelamento)

L3b1 publicado em `47ccaab`; CONF-01 pede confirmação antes de cancelar um Encontro; L3b2 em diante não autorizados.

## Atualização de 2026-12-20 (identidade visual: L3b1)

L3a publicado em `014a525`; L3b1 redesenha mês e ano do Calendário; L3b2 em diante não autorizados.

## Atualização de 2026-12-19 (identidade visual: L3a)

L2b publicado em `095b1f6`; L3a redesenha o Login; L3b em diante não autorizados.

## Atualização de 2026-12-19 (identidade visual: L2b)

L2a publicado em `65b8d32`; L2b acrescenta a faixa do próximo Encontro. L3 em diante não autorizados.

## Atualização de 2026-12-19 (identidade visual: L2a)

L1a e L1b publicados em `cb8d5b0` e `fdf6222`. L2a troca a barra lateral pela barra superior; L2b e seguintes não autorizados.

## Atualização de 2026-12-19 (identidade visual: L1a e L1b)

L1a publicado em `cb8d5b0`: tokens, fontes locais, 18 ícones e símbolo. L1b cria os componentes base em `components/ui`, sem uso em telas. L2 em diante não autorizados.

## Atualização de 2026-12-15 (homologação visual do layout e consolidação documental)

Em 15/12/2026 o humano homologou visualmente os oito itens do checklist de finalização do layout do SIA 2.0 (fundamentos e identidade visual, Login, Início por pasta, Encontros, Alpinistas, Calendário, inscrição pública e consistência geral), em seis canvases do Claude Design. A homologação se limita à aparência, composição, navegação, interações representadas e responsividade. Não é homologação funcional, de segurança, jurídica nem de banco, e não é execução de código.

- Registro das decisões: [Layout — homologação e decisões](design/LAYOUT_HOMOLOGACAO_2026-12-15.md). Proveniência (pacotes de 12/12 e de 15/12, bytes preservados): [layout-2026-12](design/layout-2026-12/README.md).
- Decisões incorporadas: 32 decisões elementares em 26 blocos ROD-DL; cinco decisões complementares (CAT-DL-14, 15, 17 e 19; ROD-DL-03.1); retificações (ROD-DL-22: sem "Precisa de você" e sem bloco equivalente; ROD-DL-01: contas individuais) e o esclarecimento da galeria por etapas. CAT-DL e ROD-DL são identificadores distintos e não são intercambiáveis.
- Ordem vigente do roadmap, conforme homologada pelo humano: 1) Gestão de Encontros, GE-1 a GE-8, com as ressalvas existentes; 2) consolidação documental das decisões; 3) implementação incremental do layout definitivo, após planejamento técnico e autorização humana; 4) refinamento dos Encontros e consolidação do modelo canônico; 5) retirada das opções operacionais legadas, preservando a compatibilidade histórica; 6) estabilização e preparação operacional; 7) migração histórica dos dados; 8) Gestão de Eventos; 9) expansão dos demais módulos. Esta ordem substitui, sem apagar, a sequência de 8 itens registrada em 12/12/2026 (roadmap) e a ressalva de ordem do ADR-003.
- **A implementação do layout NÃO está autorizada.** A homologação visual não equivale a implementação nem a homologação funcional. As pendências técnicas e documentais estão inventariadas no registro; nenhuma foi declarada resolvida.
- Rastreabilidade: os commits `9f375c6` e `c99eaed` (12/12/2026) tiveram origem externa ao fluxo ARCH → DEV → QA e não receberam auditoria independente contemporânea do QA. Foram conferidos em leitura pelo ARCH em 15/12/2026 e registrados retroativamente no AUT-LEDGER (HOM-LAYOUT-04), sem atribuir autorização ou homologação retroativa.

## Atualização de 2026-12-12 (identidade visual)

Decisões de identidade visual tomadas pelo humano entre 10 e 12/12/2026, em sessão de design paralela ao desenvolvimento, e registradas sem alteração de código.

- Normativo: [ADR-003](decisions/ADR-003-identidade-visual.md). Especificação: [Identidade visual](design/IDENTIDADE_VISUAL.md).
- Aprovado: paleta global, tipografia (Plus Jakarta Sans + Inter), componentes base, navegação por barra superior, símbolo oficial sem fundo, ícones próprios v1, ficha pública e Início por pasta no desktop.
- Proposta aguardando aprovação: lista de Encontros e Encontro › Visão geral.
- Não especificadas: as demais abas do Encontro, Alpinistas, ficha pública além da etapa de cuidado, Login e o alinhamento do Calendário à navegação nova.
- Divergências com o implementado: o código ainda usa o tema `escalada.*` no `tailwind.config.ts` e a `Sidebar.tsx`; acesso único por pasta e "agir como pasta" do Suporte não existem no backend e exigem decisão de arquitetura própria.
- Pendente no repositório: tokens globais, componentes de ícone e os SVGs limpos do símbolo.

Corresponde ao item 2 da sequência registrada abaixo (roadmap). Este registro não autoriza pacotes de implementação.

## Atualização de 2026-12-12 (GE-8)

GE-8 executado sobre `35831c6`, com dados fictícios. Sem alteração de código, merge ou deploy.

Regressão executada pelo humano, com relatórios e hashes conferidos pelo ARCH:

- SQLite: 1204 testes, 76 pulados, sem falhas; check sem problemas e nenhuma migration pendente.
- PostgreSQL descartável: 1204 testes, 3 pulados, sem falhas. Somando as duas execuções, todo teste rodou em ao menos um banco.
- Frontend: tipos sem erros; lint sem erros e com 2 avisos anteriores; 659 testes em 45 arquivos aprovados.
- Build de produção concluído sem avisos, com acesso à rede.

Homologação funcional, conforme informado pelo humano: o roteiro foi executado, tudo estava certo e nenhum defeito foi relatado. Não houve detalhamento por cenário, tipo de Encontro e fase, casos de recusa e perfis, concorrência e recarga, tempos dos PDFs ou auditoria; ARCH e QA não viram as telas nem os PDFs.

Não homologados pela tela, por não haver interface (exercitados por scripts que chamam os serviços do sistema, quando usados): mudança de etapa do Encontro, resolução cadastral da inscrição, convite e confirmação de participantes, resultado de participação e consulta da auditoria.

Fora do aceite: publicação anual do calendário (BUG-CAL-01), AVC e Acampamento, campanha e entrega de convites e o layout definitivo. Erros encontrados em uso posterior serão informados pelo humano.

Pendentes para produção: validação institucional e jurídica (D-GE5A-11), prazo e restauração de backups, chave de saúde própria e rotação, catálogo real de equipes e funções e configuração de produção.

## Atualização de 2026-12-12 (roadmap)

Antes da migração dos dados legados haverá uma etapa de consolidação visual e operacional do SIA 2.0.
O layout definitivo ainda está em produção e a base legada ainda não foi disponibilizada.
Sequência prevista, conforme informada pelo humano:

1. GE-8: homologação integrada das funcionalidades existentes (foco imediato).
2. Adoção do layout definitivo, levantada e planejada de forma incremental quando disponível, preservando as funcionalidades homologadas.
3. Refinamento de componentes e experiência de uso: botões, cards de equipes, formulários, navegação, organização das funcionalidades e demais melhorias identificadas pelo humano.
4. Consolidação do modelo canônico como modelo oficial dos novos Encontros.
5. Retirada planejada das opções operacionais do modo legado.
6. Estabilização, regressão e homologação final.
7. Migração dos dados históricos.
8. Gestão de Eventos.

Retirar o modo legado da operação não autoriza excluir dados, estruturas de banco ou compatibilidade histórica, nem converter Encontros existentes. Este registro não autoriza pacotes de implementação.

## Atualização de 2026-12-12 (pós-D44)

O humano informou testes manuais e de interface: criou Encontro com equipes canônicas e o fluxo funcionou. Sem inscritos com saúde, usou script fora do repositório em banco de desenvolvimento para criar pessoas e fichas fictícias, gravadas diretamente no banco, inclusive um caso que o formulário não permite criar.
Informou que viu o PDF com saúde e tudo apareceu certo: D44 aprovada; não informou defeito de layout. Há alterações desejadas para mais adiante, ainda sem lista. Nem ARCH nem QA viram o PDF.
Não verificados: recusa na tela a usuário sem o grupo Saúde do Quadrante, tempo de download e conferência item a item do roteiro.
Continuam pendentes validação institucional e jurídica (D-GE5A-11) antes de uso com dados reais, prazo de guarda de backups, chave própria para produção, fotos e, no GE-8, build e regressão PostgreSQL completa. Não há rotação de chave; PDF baixado sai do sistema. D45/GE-5c3d não foi aberto.

## Atualização de 2026-12-11 (pós-GE-5c3c)

GE-5c3c `d07a18e` entrega a tela e o BFF do PDF com saúde; detalhes no [domínio](domain/ENCOUNTER_QUADRANTE.md).
A capability `acessar_saude_quadrante` é só projeção: combina acesso à aba e permissão de saúde, sem mudar a autorização da API.
Por versão, o botão “PDF detalhado com saúde” aparece conforme a capability; o diálogo oferece quatro motivos, sem pré-seleção,
avisa sobre confidencialidade e habilita Baixar após a escolha. O BFF aceita `detalhado-saude` só com um motivo válido;
resumido e detalhado continuam sem query. O nome `quadrante-ID-vN-detalhado-saude.pdf` é aceito.
Sem migration, variável nova, mudança de PDF ou de permissão do backend. Segundo humano/ARCH, publicado na branch,
sem merge na main nem deploy; serviços ativos. Na rodada 0, sem correções: SQLite focado 182 OK, 5 pulados;
check e makemigrations sem pendências; tsc sem erros, eslint sem erros (2 avisos preexistentes), Vitest 659 OK em 45 arquivos.
Sem teste PostgreSQL (sem migration ou SQL novo); revisão independente por leitura aprovada. Evidências informadas, não reexecutadas.
Não verificados: tela e PDF no navegador e em banco real, visual do rodapé “Motivo do acesso” perto da borda e bloco de saúde
em duas colunas, e tempo de download com saúde. Segundo informado, o grupo Saúde do Quadrante segue sem membros: só administrador
geral vê a opção e baixa; membros entram pelo admin técnico (D37). PDF baixado sai do sistema; só o acesso é auditado.
Pendentes: aprovação visual humana (D44), eventual ajuste GE-5c3d (D45), validação institucional e jurídica (D-GE5A-11)
antes do uso real, prazo de guarda de backups, chave própria para produção, rotação de chave, fotos e, no GE-8, build e regressão PostgreSQL completa.
Não há rotação de chave nesta versão.

## Atualização de 2026-12-11 (pós-GE-5c3b)

GE-5c3b `d861306` entrega PDF detalhado com saúde por API; rota, motivos,
auditoria e erros no [domínio](domain/ENCOUNTER_QUADRANTE.md). Sem migration ou
variável nova: a leitura exige `SIA_QUADRANTE_SAUDE_KEY`; sem chave válida, o download retorna 409.
Segundo humano/ARCH, publicado na branch, sem merge na main nem deploy; serviços permaneceram ativos.
Evidências informadas, não reexecutadas: após a única correção (uma falha na rodada 0, defeito do teste),
SQLite focado 181 OK (5 pulados), check e makemigrations sem pendências; PostgreSQL descartável
181 OK, sem falhas ou regressão ante a base de 173. Revisão independente por leitura aprovada;
frontend e BFF não mudaram, e o BFF não repassa o novo formato.
Não verificados: geração em banco real e visual do PDF; o rodapé com “Motivo do acesso” fica
perto da borda e o bloco de saúde em duas colunas pode quebrar mal, para aprovação em GE-5c3c.
Segundo informado, o grupo Saúde do Quadrante segue sem membros: só o administrador geral baixa;
os membros entram pelo admin técnico (D37). Um PDF baixado sai do sistema; só o acesso é auditado.
Pendentes: tela do motivo, BFF e aprovação visual (GE-5c3c); validação institucional e jurídica
(D-GE5A-11) antes de uso real; prazo de guarda de backups, chave própria para produção, rotação
de chave, fotos e, no GE-8, build e regressão PostgreSQL completa.

## Atualização de 2026-12-11 (pós-GE-5c3a)

GE-5c3a `01f2a3d` guarda saúde protegida na versão; detalhes no
[domínio](domain/ENCOUNTER_QUADRANTE.md). Segundo humano/ARCH, publicado na branch,
sem merge na main nem deploy. Evidências informadas: testes executados pelo humano
após a única correção, não reexecutados nesta documentação; SQLite focado 173 OK
(5 pulados), check e makemigrations sem pendências;
PostgreSQL descartável 173 OK, sem falhas ou regressão frente à base de 167.
Revisão independente por leitura aprovada; frontend não mudou.

Segundo humano/ARCH, core `0058_quadrante_saude` aplicada em `sia_homolog` e
`sia_dev`, com backup prévio verificado de cada banco; tabela nova vazia e grupo
“Saúde do Quadrante” sem membros. Restauração dos backups não ensaiada. Serviços
religados; a aba recusou, como esperado, Encontro de modelo legado. Histórico em
Encontro canônico e geração com saúde não foram verificados em banco real.

O ambiente exige `SIA_QUADRANTE_SAUDE_KEY`: sem chave válida, gerar versão retorna
409. Chave exclusiva por ambiente, guardada fora dos backups; sem rotação nesta
versão, perdê-la torna ilegível a saúde já cifrada. Segundo humano/ARCH, a chave
local é compartilhada pelos dois bancos e há cópia guardada pelo humano.
Pendentes: PDF com saúde, motivo, auditoria de acesso à saúde e tela; validação
institucional e jurídica (D-GE5A-11) antes de uso com dados reais; prazo de guarda
de backups, chave própria para produção, fotos e, no GE-8, build e regressão
PostgreSQL completa.

## Atualização de 2026-12-11 (pós-GE-6)

GE-6 `29df8b1` entrega a tela das versões sem saúde; detalhes no
[domínio](domain/ENCOUNTER_QUADRANTE.md). Segundo humano/ARCH, publicado na branch,
sem merge na main nem deploy; homologação visual e funcional passou, sem detalhe
por cenário ou tempos medidos, e revisão independente por leitura foi aprovada.
Evidências informadas, não reexecutadas: backend SQLite focado 120 OK (1 pulado),
check e makemigrations sem pendências, antes de correção apenas no frontend e
documento; frontend final tsc sem erros, Vitest 45 arquivos/641 testes OK e
eslint sem erros e com 2 avisos preexistentes. Sem migration ou mudança nos
contratos da API do Quadrante, PDFs ou permissões da API, conforme informado.
Build de produção e testes PostgreSQL não integram essas evidências.
Pendências: limite de tempo no túnel e proxy desconhecido frente à D22; bloqueio
de geração em memória se perde ao recarregar, com risco de versão duplicada
(sem remover versão sem confirmação); GE-5c3, fotos e, no GE-8, build e
regressão PostgreSQL. Tempos em [D22](workplans/GE_5_QUADRANTE.md).

## Atualização de 2026-12-10 (pós-GE-5c2)

GE-5c2 `8b18b0c` entrega PDFs resumido e detalhado sem saúde na API; contratos
no [domínio](domain/ENCOUNTER_QUADRANTE.md). Segundo humano/ARCH, publicado na
branch, sem merge na main nem deploy. Evidências informadas, não reexecutadas:
SQLite 154 OK (5 pulados), PostgreSQL 154 sem falhas nem regressões, check e
makemigrations sem pendências e revisão independente por leitura aprovada;
frontend não alterado e suíte completa fora dessas evidências.

Segundo humano/ARCH, core `0057_quadrante_pdf` foi aplicada em `sia_homolog` e
`sia_dev`, com backup prévio de cada banco; outros ambientes precisarão aplicá-la.
Depois, um Encontro abriu sem erro. Sem homologação funcional (não há tela) nem
exercício da API de versões ou PDFs nesses bancos. Backups anteriores às
migrations preservados; não apagar sem autorização. Restauração nunca ensaiada.
Pendências: tempo limite da requisição e downloads simultâneos na preparação de
produção; versões anteriores sem PDF retornam 409; fotos não implementadas.
Medição final, aceite e risco de desempenho: [D22](workplans/GE_5_QUADRANTE.md).

## Atualização de 2026-12-10 (pós-GE-5c1)

GE-2C `5d130b5` acrescenta coordenação às funções e a copia do template;
GE-5c1 `e27fb48` entrega versões do Quadrante sem saúde na API. Contratos no
[domínio](domain/ENCOUNTER_QUADRANTE.md) e permissões na [matriz](AUTHORIZATION_MATRIX.md).
Segundo humano/ARCH, ambos foram publicados na branch, sem merge na main nem deploy.

Evidências informadas, não reexecutadas: GE-2C, SQLite 121 OK (5 pulados) e
PostgreSQL 121 sem falhas ou regressões; GE-5c1, SQLite 114 OK (5 pulados) e
PostgreSQL 114 sem falhas ou regressões, incluindo gerações simultâneas.
Check e makemigrations sem pendências; revisão independente por leitura aprovada
em ambos. Frontend não alterado; suíte completa não consta dessas evidências.

Segundo humano/ARCH, migrations core `0055_roles_coordenacao` e
`0056_versoes_quadrante` aplicadas em `sia_homolog` e `sia_dev`, com backup
prévio de cada banco; outros ambientes precisarão aplicá-las. Após 0055 a aba
Equipe abriu sem erro; após 0056 um Encontro abriu sem erro. Não houve
homologação funcional de GE-5c1, pois não há tela, nem exercício da API de
versões nesses bancos; homologação funcional fica para GE-6. Backups pré-0054,
pré-0055 e pré-0056 preservados; não apagar sem autorização. Restauração nunca
ensaiada, conforme informado.

Funções existentes permanecem sem marca de coordenação até definição do catálogo
real e marcação dos dados; o snapshot copia essa marca. Justificativa é texto
livre: orientar operadores no GE-6. Finalidade do contato de emergência sujeita
a D-GE5A-11; decisões anteriores ao GE-5c3 estão no [plano](workplans/GE_5_QUADRANTE.md).

## Atualização de 2026-12-10

GE-5b1 `d050585` e GE-5b2 `2fe9ef1`: grupos por cores implementados;
contratos e regras no [domínio](domain/ENCOUNTER_QUADRANTE.md). Segundo
humano/ARCH, estão publicados na branch, sem merge na main nem deploy; houve
revisão independente aprovada em ambos. Evidências informadas, não reexecutadas:
GE-5b1 backend SQLite 135 OK e PostgreSQL 174 sem falhas; GE-5b2 SQLite 137
OK, PostgreSQL 176 sem falhas nem regressões, Vitest 42 arquivos/601 testes
OK, tsc sem erros e eslint sem erros e com dois avisos. Build de produção não
consta dessas evidências.

Segundo o humano, a migration 0054 foi aplicada com backup prévio em
`sia_homolog` e `sia_dev`; outros ambientes precisarão aplicá-la. Homologação
manual em `sia_homolog`: itens 1 a 12 OK; item 13, concorrência opcional em
duas abas, não exercitado. Em `sia_dev`, a seção apareceu na aba Equipe. Os
backups pré-0054 dos dois bancos estão preservados e não devem ser apagados
sem autorização.

Pendências: concorrência não exercitada; revisão apontou, sem reproduzir, risco
de remoção concorrente retornar 500 em vez de 404: o serviço volta a buscar o
grupo após o bloqueio e a view não captura sua ausência nessa etapa. A aba
Equipe só é montada com `acessar_equipes` ou `acessar_formacao`; sem impacto
nos papéis atuais, revisar se futuro papel tiver apenas grupos. A divergência
de Suporte consta da [matriz](AUTHORIZATION_MATRIX.md).

## Atualização de 2026-12-08

O estado e os commits posteriores ao GE-4A estão em [Estado](PROJECT_STATE.md).
Segundo o humano/ARCH, houve testes automatizados executados pelo humano e
revisão independente aprovada em cada pacote. No DADOS-CAN foram 104 testes
focados, sem falhas, em SQLite (7 pulados) e PostgreSQL (2 pulados).
Segundo o humano, a homologação manual da Formação para Escalada e ESPPA no
banco descartável `sia_homolog` aprovou os itens 1 a 12; duas abas não foram
testadas. Esses relatos não foram reexecutados nesta documentação.

### Backlog de Formação

- B1: na realização sem palestrante, a tela não explica por que Confirmar está desabilitado.
- B2: o seletor de tema não ressincroniza alterações de outro usuário; pela
  leitura do código, pode sobrescrevê-las sem aviso. Não testado.
- B3: não há comando de API ou interface para iniciar preparação, iniciar e
  finalizar Encontro; existem services usados pelos seeds.
- B4: no AVC, o palestrante exige trabalho `ALOCADO`, que exige função de
  equipe. Conforme informado, nenhum seed cria modelo de equipe de AVC;
  verificar como as equipes de AVC são cadastradas no uso real.

### Teste futuro

- T1: com o sistema pronto, usar duas abas na mesma sessão formativa e salvar
  um tema desatualizado.

Conferência: 2026-12-06. HEAD `644024c3f44a0ba20b1b81b0f57cda8a5b28dfc4` (GE-4A).
O restante preserva a conferência histórica; a atualização acima prevalece.

## O que é

SIA 2.0 é o sistema de gestão interna do MEB, com Alpinistas, Encontros,
histórico, papéis e dados sensíveis. O browser usa o BFF Next.js para acessar
Django. Autorização é default deny; JWT permanece em cookies HttpOnly,
CSRF exige double-submit e Origin exata, e summary/full delimita privacidade.
Suporte é papel de negócio; superuser é bypass técnico separado. Mídia
protegida não é publicada por `/media`.

## Onde está o código

O parágrafo seguinte preserva o registro histórico de 2026-11-24; seu HEAD é
`7547ad0807a6cb4518805eb9d26302c5ed685ddf`, não a conferência acima.

`backend/` contém API, domínio e legado; `frontend/`, interface, BFF e sessão.
A branch `sia/roadmap-rebaseline` está publicada no HEAD acima, 57 commits à
frente e zero atrás da main `93818ed323c62968f71084c4a4e2eadd697414b5`
(2026-10-08); `origin/HEAD` aponta à main. Não houve merge na main nem
implantação em produção, conforme evidência fornecida. Registros de
coordenação, pacotes, ledger e evidências ficam fora do repositório.

## Funcionalidades implementadas

GE-2A ativa e consulta a equipe canônica, registra convites e oferece seleção
mínima. GE-2B-1 registra resposta definitiva e inicia trabalho confirmado;
GE-2B-2 permite alocar, realocar e desalocar manualmente e atualiza a
composição. Suporte, Diretoria e Fichas operam essas alocações; Coordenação
Geral contextual apenas consulta. O seed de demonstração é idempotente.
Detalhes e contratos em [GE-2](workplans/GE_2_EQUIPE_CANONICA.md).

## Regras de negócio que não devem ser "melhoradas"

Pessoas montam equipes; o sistema não escolhe, distribui, substitui ou realoca
sozinho. Atualização automática na tela apenas sincroniza dados. Resposta de
convite é definitiva e `sem_resposta` não significa pendente. Função lotada é
bloqueio intencional, sem contorno. Contato é externo ao SIA no GE-2; envio
automático de convites não está ativado.

## Validações

- **VERIFICADO pelo ARCH:** GE-2B-2 por HTTP, cliente → BFF → backend e SQLite
  descartável: 153/154 OK; a exceção aceita é um registro de auditoria
  redundante ao desalocar trabalho já aguardando alocação, com 200 e sem
  mudança de dados. Coordenação Geral leu apenas o próprio Encontro (200),
  recebeu 403 em escritas e outros Encontros, com payloads iguais aos de
  Fichas. Integridade SHA-256 e auditorias Git conferidas.
- **REGISTRADO como executado pelo ARCH:** GE-2B-1 por HTTP, 61/61.
- **RELATADO por DEV/QA, não reexecutado pelo ARCH:** frontend 35 arquivos,
  471 testes aprovados, lint sem erros e dois avisos antigos de imagem,
  TypeScript sem erros; backend check e migration check limpos, suíte SQLite
  em memória com 1116 testes OK e 75 pulados.
- **RELATADO por pessoas:** nove cenários visuais GE-2B-2; C5 B1 em
  PostgreSQL com 67 aprovados e um pulado, conforme operador.
- **NÃO VERIFICADO:** Estratégia de migração dos dados históricos: não homologada; ver seção Banco legado.

## Banco legado

Meta aprovada: substituir o SIA legado preservando os dados históricos. A estratégia de migração ainda não foi homologada: não foram executados nem aprovados inventário, mapeamento, deduplicação, migração experimental, reconciliação, rollback e cutover. Verificado no código: backend/core/legacy é só uma camada anticorrupção (contratos, mapeamentos, normalizadores), sem loader nem ETL. Relato não verificado: um registro de bloco anterior diz que o responsável informou não haver dados legados a inventariar; isso não foi verificado por consulta e não deve ser tomado como fato, nem contradiz a meta de preservar o histórico. Em aberto: a decisão sobre os dados do primeiro piloto, migrados ou novos. O banco legado e o sia_dev não foram acessados nesta revisão.

## Pendências conhecidas

- O Quadrante foi especificado e homologado em GE-5a; grupos por cores,
  versões e PDFs sem saúde, armazenamento protegido e tela e BFF do PDF com saúde
  foram implementados. Eventual ajuste de layout (GE-5c3d, D45) permanece; veja [pós-D44](#atualização-de-2026-12-12-pós-d44). Limite de L-11, motivos de acesso e
  superuser foram decididos em D33, D35 e D36. Permanecem pendentes backup,
  validação institucional e jurídica e conferências técnicas. O visual dos PDFs sem saúde foi aprovado em amostras
  fictícias, conforme informado. Consulte
  [Quadrante](domain/ENCOUNTER_QUADRANTE.md) e
  [plano GE-5](workplans/GE_5_QUADRANTE.md).
- Suíte PostgreSQL completa no HEAD não verificada. No baseline `8f98fdd6`
  houve 27 falhas registradas: 26 envolvendo `FOR UPDATE` em
  `backend/core/services/inscricoes_encontro.py:650-653` e um deadlock em
  `PropostaVioleirosConcurrencyTests`; não se sabe se persistem. Junção externa
  em `select_related` com `FOR UPDATE`, pois `InscricaoEncontro.pessoa` é
  anulável, é apenas hipótese por leitura de código, sem reprodução.
- Build no HEAD, configuração de produção, implantação, backup e homologação
  com usuários reais não verificados. Idempotência de
  `iniciar_trabalho_confirmado` é suspeita não reproduzida; auditoria
  redundante em operações idempotentes é pendência aceita.
- Exposição de campos de encontristas à Coordenação Geral com registros
  preenchidos não verificada; seletor de status e rótulos de estados terminais
  têm prioridade menor. Telas de Formação, MME e preparatórias incompletas.
- Retirar, substituir e registrar resultado de trabalho estão expostos no BFF
  e na interface (GE-3, commit `1bddc1e`, publicado na branch de
  desenvolvimento `sia/gestao-encontros`). Publicar essa branch não é
  disponibilização operacional em produção. Catálogo real de equipes e funções
  não aprovado; demonstração usa fixtures.
- Pendências do GE-3 (G3-P1 a G3-P7 e G3-P11; situação CONCLUÍDO COM RESSALVAS):
  - G3-P1 (ALTA; resolvida no backend por GE-3B, com ressalvas): retirar,
    registrar resultado e substituir trabalho validam no serviço o status do
    Encontro (retirar e substituir: em preparação, em andamento e finalizado;
    resultado: em andamento e finalizado). Evidências: testes focados em
    SQLite executados pelo humano, revisão independente do QA e, em
    PostgreSQL descartável, os testes antes pulados e os focados (G3-P11).
    Permanecem pendentes a nova homologação funcional e a disponibilização
    operacional.
  - G3-P2 (ALTA antes de publicação operacional): build de produção
    inconclusivo; a falha ocorreu em `next/font/google` (Inter) com fonte
    simulada e é provável artefato da simulação, não provado. Um build de
    controle no baseline pode esclarecer se a falha é preexistente ou
    independente do GE-3, mas não substitui um build de produção bem-sucedido,
    necessário para comprovar a capacidade de gerar o artefato de produção.
  - G3-P3 (MÉDIA): isolamento de rede e de caminhos não imposto pelo sistema
    nos ensaios (`systemd --user`; causa não investigada); só conferido em
    código.
  - G3-P4 (MÉDIA): sem Encontro canônico no ambiente de desenvolvimento (7
    legados; nenhum em preparação ou andamento). Os cenários funcionais que
    dependem de Encontros canônicos devem ser validados antes da
    disponibilização operacional das funcionalidades afetadas.
  - G3-P5 (MÉDIA): a homologação pessoal do GE-3 foi aprovada pelo humano, mas
    os cenários executados não foram registrados e não devem ser presumidos.
    Os cenários que dependem de Encontros canônicos (G3-P4) devem ser
    validados e registrados, com resultado, antes da disponibilização
    operacional.
  - G3-P6: testes automatizados (130 focados, 495 na suíte) não substituem o
    build (G3-P2) nem a homologação funcional completa (G3-P5).
  - G3-P7 (BAIXA): dois warnings de ESLint preexistentes em
    `frontend/src/app/(painel)/alpinistas/page.tsx` (uso de `<img>`), fora do
    GE-3.
  - G3-P11 (MÉDIA; gate obrigatório antes da disponibilização operacional;
    validação em PostgreSQL, parcial): o PG-CKPT-1 (HEAD `7b34b46`,
    PostgreSQL 16.15 descartável, só socket Unix, sem rede) executou os 15
    testes antes pulados no GE-3B (5 de trabalho, 2 de formação e 8 de
    concorrência de convite) e os 63 focados: todos aprovados, sem pulos. Não
    cobre a suíte PostgreSQL completa (ver "Pendências conhecidas": 27 falhas
    no baseline `8f98fdd6`, não verificadas no HEAD), o build (G3-P2), a
    homologação funcional (G3-P5) nem a disponibilização operacional.
    Evidências no AUT-LEDGER (entradas 967 e 968).
  - G3-P8 a G3-P10 são registros de coordenação (retificação do ledger,
    controle de escrita cooperativo sem trava técnica, publicação da branch,
    já concluída e conferida), mantidos no AUT-LEDGER (entradas 910 a 914) e
    não duplicados aqui.
- GE-4A (backend da Formação; situação CONCLUÍDO COM RESSALVAS): commit
  `644024c3f44a0ba20b1b81b0f57cda8a5b28dfc4` (pai `ec34539`), publicado na
  branch de desenvolvimento `sia/gestao-encontros`; isso não é
  disponibilização operacional.
  - Sete operações de escrita da Formação passam a validar o status do
    Encontro no service. Criar sessão, alterar tema, adicionar palestrante
    Alpinista, adicionar palestrante externo, remover palestrante e cancelar
    sessão exigem Encontro agendado, em preparação ou em andamento; registrar
    realização exige Encontro em andamento ou finalizado. Encontro em
    agendamento, adiado e cancelado nega as sete. Detalhes em
    [Formação](domain/ENCOUNTER_FORMATION.md).
  - As idempotências já existentes foram preservadas e nenhuma nova foi criada.
  - O workspace expõe a capability `gerenciar_formacao`, separada de
    `acessar_formacao`: Formação, Diretoria, Suporte e superuser gerenciam;
    Fichas só consulta. `roles.py`, `views.py`, models e migrations não foram
    alterados.
  - Evidências: testes focados em SQLite executados pelo humano (137 aprovados;
    7 pulos preexistentes, exclusivos de PostgreSQL); em PostgreSQL descartável,
    s1 com 15 testes e s1b com 137, todos aprovados, sem pulos e sem regressão
    em relação ao baseline derivado (129 + 8 testes novos); revisão independente
    do QA APROVADA na primeira rodada, sem defeitos. Registros no AUT-LEDGER
    (entradas 976 a 986).
  - Ressalvas: a validação em PostgreSQL cobre só os 11 módulos focados e não
    encerra o G3-P11 (suíte completa e as 27 falhas do baseline `8f98fdd6`
    continuam não verificadas); build (G3-P2) e homologação funcional (G3-P5)
    não foram feitos; a interface da Formação ainda não aplica as restrições
    (GE-4B, liberado para planejamento e não iniciado); a evidência humana da
    L-14 (saneamento anterior) é relato não verificado de forma independente;
    o controle de escrita foi cooperativo, sem trava técnica de exclusividade;
    o detector de alterações do pacote não acusa a troca de um arquivo da
    allowlist por symlink (mitigado por auditoria manual; correção prevista
    antes de qualquer novo perfil gravável do DEV).
- Entrega externa de convites (C5): só o B1 (schema) está implementado e não está ativado. Risco identificado por análise estática, não reproduzido: o worker já existente de entrega de convites para participar (`core.processar_outbox_convite`) chama o provedor dentro de uma transação; uma falha entre a aceitação externa e a gravação poderia duplicar o envio. Não afeta o GE-2, cujo contato é externo ao SIA.

## Como rodar e validar

O endereço usado no navegador deve ser idêntico a `SIA_APP_ORIGIN` do
frontend; caso contrário, a proteção CSRF recusa a requisição. Para dados de
homologação, consulte [DEV_SEED](workplans/DEV_SEED.md).

O caminho padrão com PostgreSQL não foi executado nesta revisão. Consulte o
[README](../README.md) para preparo, configuração local e
comandos exatos. Por política, suítes completas e testes PostgreSQL são
executados manualmente em checkpoints; não confunda SQLite com PostgreSQL.

## Onde ler

[Roteador](00_HOME.md) · [Estado](PROJECT_STATE.md) ·
[Arquitetura](ARCHITECTURE.md) · [Autorização](AUTHORIZATION_MATRIX.md) ·
[GE-2](workplans/GE_2_EQUIPE_CANONICA.md) ·
[Seed](workplans/DEV_SEED.md) · [Instruções gerais](../AGENTS.md) ·
[Backend](../backend/AGENTS.md) · [Frontend](../frontend/AGENTS.md).
