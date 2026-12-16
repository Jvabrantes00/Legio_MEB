# SIA/MEB — Matriz de Autorização

## Convenções

- **Full**: contrato completo autorizado para o domínio atual.
- **Summary**: contrato mínimo, sem campos sensíveis do perfil completo.
- **R**: leitura.
- **RW**: leitura e escrita permitidas pelos métodos/actions do recurso.
- **—**: acesso negado.
- Superuser é bypass técnico; **Suporte** é um papel de negócio distinto.
- Suporte ativo e autenticado administra operações funcionais de negócio,
  preservando validações, transições e aprovações explícitas. Não administra
  grupos ou papéis nem recebe acesso à administração técnica.

Esta matriz descreve somente o que está implementado. Capabilities do
frontend orientam a interface, mas o backend é a autoridade final.

O Calendário Institucional está implementado como projeção allowlist e
comandos explícitos sobre o domínio canônico de Encontros.

## Matriz

| Papel | API root | Admin | Alpinista | Escrita Alpinista | Foto perfil | Música | Propostas MME | Formação em Encontros | Encontros | Calendário | Galeria | Funções / participações | Eventos / participações | Materiais / entregas | Dashboard | Logs |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Superuser técnico | R | RW | Full | RW | RW | RW | RW | RW | Full/RW | RW | RW | RW | RW | RW | R | R |
| Suporte | — | — | Full | RW | RW | RW | RW | RW | Full/RW | RW | RW | RW | RW | RW | R | R |
| Diretoria | — | — | Full | RW | RW | RW | RW | RW | Full/RW | RW | RW | RW | RW | RW | R | R |
| Fichas | — | — | Full | RW | RW | RW | R | R | Full/RW | R | — | RW | — | — | R | — |
| MME | — | — | Summary | — | R | RW | RW | — | — | R | — | — | — | — | — | — |
| Formação | — | — | Summary | — | R | — | — | RW | Summary/R | R | — | — | — | — | — | — |
| Secretaria | — | — | Summary | — | R | — | — | — | — | R | — | — | — | RW | — | — |
| Ação Social | — | — | Summary | — | R | — | — | — | — | R | — | — | — | — | — | — |
| Liturgia | — | — | Summary | — | R | — | — | — | — | R | — | — | — | — | — | — |
| Eventos | — | — | Summary | — | R | — | — | — | — | R | — | — | RW | — | — | — |
| Comunicação | — | — | Summary | — | RW | — | — | — | Summary/R | R | RW | — | — | — | — | — |
| Usuário sem role | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — |

## Detalhes importantes

### Fronteiras técnicas

- `/api/` é reservado a superuser autenticado.
- `/admin/` exige superuser Django ativo; `is_staff` isoladamente não basta.
- O endpoint de identidade `/api/auth/me/` exige autenticação, mas pode
  representar usuário sem role para que o BFF preserve a distinção entre
  sessão válida e autorização de negócio.

### Alpinistas

- Todos os papéis reconhecidos podem ler o summary.
- Suporte, Diretoria e Fichas recebem full e CRUD.
- O arquivo da foto de perfil pode ser lido por todos os papéis reconhecidos.
- Gestão da foto cabe a Suporte, Diretoria, Fichas e Comunicação.
- Música e histórico de Violeiro cabem a Suporte, Diretoria, Fichas e MME.
- Histórico de palestras cabe a Suporte, Diretoria, Fichas e Formação.
- Filtros, busca e ordenação também são limitados por papel.

### Encontros e galeria

- Suporte, Diretoria e Fichas recebem full, CRUD, funções, participações e
  actions de efetivar/remover encontristas.
- Comunicação recebe somente identificação summary do Encontro.
- A galeria é um subrecurso separado: Suporte, Diretoria e Comunicação podem
  listar, adicionar, substituir, remover e ler arquivos.
- Fichas não recebe acesso à galeria no contrato atual.
- Foto associada a outro Encontro retorna `404`, não acesso cruzado.

### Campanha de convites de Encontro

- Suporte, Diretoria e Fichas podem consultar a campanha e suas projeções.
- Fichas e Suporte executam os comandos de negócio de início, processamento de
  prazo, prorrogação, encerramento, recusa, reabertura manual e reposição.
- Diretoria permanece somente leitura neste domínio. O superuser
  permanece como bypass técnico separado.
- Os demais papéis permanecem negados por default. A gestão da campanha não
  concede acesso a endpoint público nem amplia permissões sobre cadastros.
- As respostas internas são minimizadas: não expõem token, digest, e-mail,
  telefone ou outros dados pessoais do candidato.

### Configuração de inscrições de Encontro

- Diretoria, Fichas e Suporte podem consultar, criar e editar a configuração
  de inscrições; o superuser permanece como bypass técnico separado.
- A permissão abrange somente capacidade, faixa etária e janela de inscrições.
  Ela não concede a Fichas comandos exclusivos da Diretoria em outros fluxos.
- O `public_id` é automático e somente leitura. A existência da configuração
  disponibiliza o formulário público, cuja abertura continua determinada pela
  janela, sem estado adicional de publicação.
- Os demais papéis permanecem negados por default.

### Presença preparatória contextual

- Suporte, Diretoria e Fichas podem registrar e corrigir presença preparatória
  como parte da administração de Encontros. O superuser permanece como bypass
  técnico separado.
- Um usuário ativo sem papel administrativo pode registrar ou corrigir
  presença somente quando possui vínculo explícito com a `Pessoa` alocada em
  role snapshot habilitada para presença naquele mesmo Encontro.
- Essa capability contextual termina quando o trabalho deixa de estar
  `ALOCADO` ou quando o Encontro fica `FINALIZADO`/`CANCELADO`.
- A capability não concede leitura global de Encontros ou Alpinistas, gestão
  de equipes/participantes, acesso a saúde nem qualquer papel global.
- A API contextual oferece apenas criação e correção; ausência de regra
  explícita permanece negada.

### Pré-Encontro operacional

- A configuração inicial do `PreEncontro` é um command explícito de Fichas,
  Diretoria ou Suporte; o superuser permanece bypass técnico. Comunicação e
  Coordenação Geral contextual não recebem essa ação.
- Suporte, Diretoria e Fichas consultam a lista, a busca e o detalhe
  operacional. A Coordenação Geral alocada consulta somente no próprio
  Encontro; Comunicação recebe a mesma projeção mínima para localizar o
  atendimento e operar a foto.
- Comunicação pode enviar, substituir e visualizar a foto privada, sem obter
  check-in, regularização, pagamento, cuidados, decisão de vaga ou capacidade.
- Check-in e regularização pertencem a Suporte, Diretoria e Fichas, conforme
  as policies administrativas já aplicadas pelo domínio.
- Pagamento e conferência operacional seguem as policies de gestão existentes.
  A consulta ao conteúdo de cuidado é mais restrita: Suporte, Fichas, Coordenação Geral
  do mesmo Encontro e superuser técnico. O conteúdo fica em endpoint e PDF
  separados e nunca integra lista, busca ou detalhe comum; Comunicação e
  Diretoria não recebem essa consulta apenas por seus papéis.
- Suporte também pode visualizar, alterar e associar a foto do Pré-Encontro;
  as permissões de foto da Diretoria permanecem inalteradas.
  O adiamento por si só não impede operações de foto; check-in e decisão de
  vaga dependem da data e permanecem bloqueados em `ADIADO`.
- A decisão excepcional de vaga pertence à Diretoria e ao Suporte. Aumento de capacidade
  pertence a Suporte, Diretoria e Fichas pelo command canônico da configuração
  de inscrições. O superuser permanece bypass técnico separado.
- Todos os subrecursos são escopados pelo Encontro; vínculo com outro Encontro
  resulta em `404`. Ausência de papel ou vínculo explícito permanece negada.
- A UI recebe apenas capabilities operacionais calculadas pelas mesmas
  policies do backend; roles, grupos e vínculo contextual não são projetados
  como substitutos de autorização.

### Equipes e trabalho em Encontro

- Suporte, Diretoria e Fichas podem consultar snapshots por Encontro e
  executar os comandos canônicos de convite, início, alocação, realocação,
  retirada, substituição e resultado de trabalho. O superuser permanece como
  bypass técnico separado.
- No BFF, além do início aprovado, apenas `alocar`, `realocar` e
  `desalocar` são expostos: os corpos são estritos, com função e confirmação
  booleana opcional nas duas primeiras ações e objeto vazio na última.
  Retirar, substituir e resultado permanecem fora do BFF. A interface exibe
  controles somente para Suporte, Diretoria e Fichas; a Coordenação Geral
  contextual apenas consulta a composição.
- As consultas exigem escopo explícito de Encontro e os comandos não expõem
  update ou delete genéricos de `TrabalhoEncontro`.
- A action `responder-trabalho` aplica as mesmas permissões e aceita apenas
  convite cuja finalidade persistida seja trabalhar; participação retorna 404.
- Avisos de elegibilidade exigem confirmação explícita; bloqueios estruturais
  permanecem impeditivos. Essa gestão não concede acesso a dados de saúde.
- Usuários sem uma das roles administrativas não recebem gestão de equipes. A
  capability contextual da Coordenação Geral continua limitada ao registro de
  presença preparatória e não amplia esses comandos.

### Formação em Encontros

- Suporte, Diretoria e Formação podem criar e configurar sessões, gerir
  palestrantes, cancelar e registrar realização. O superuser permanece como
  bypass técnico separado.
- Fichas pode consultar catálogo, sessões, palestrantes e históricos, mas não
  recebe gestão. Os demais papéis permanecem negados por default.
- O `seletor-palestrantes` é acessível a Formação, Diretoria e Suporte, com
  bypass técnico do superuser; Fichas não acessa esse seletor.
- Formação acessa a identificação resumida de Encontros e, no Workspace, as
  capabilities e o contexto necessários à Formação. Isso não concede acesso
  ao resumo operacional, encontristas ou equipes por esse papel isoladamente.
- A gestão de Formação não concede escrita de Alpinista, TrabalhoEncontro,
  equipes, Frequência ou saúde. Regras por tipo e a invariante do AVC são
  aplicadas pelos services canônicos.
- O histórico formativo canônico é separado do histórico de equipes. A leitura
  do endpoint legado de palestras permanece disponível durante a
  compatibilidade, sem dual-write ou backfill automático.

### MME e Propostas de Violeiros

- Suporte, Diretoria e MME podem criar, editar, preencher, substituir, retirar
  e encerrar propostas. O superuser permanece bypass técnico separado.
- Fichas pode listar, consultar resumo e disponibilidade e aproveitar um
  candidato pelo fluxo oficial de convite de trabalho, mas não altera a
  proposta diretamente.
- A seleção pela proposta cria somente `ConviteEncontro(TRABALHAR)` e pode
  indicar uma role oficial diferente da sugestão. Confirmação, trabalho e
  alocação continuam nos comandos canônicos da D.3.
- MME não recebe CRUD geral de Encontro, equipe ou trabalho. A sugestão de
  coordenação não concede autorização contextual.
- Os demais papéis permanecem negados por default. Situação e completude são
  derivadas, sem dual-write na proposta.

### Domínios especializados

- Eventos: Suporte, Diretoria e Eventos têm CRUD de Evento e Participação de
  Evento.
- Materiais: Suporte, Diretoria e Secretaria gerem materiais e registram
  entregas; Entrega oferece criar, listar e recuperar, não update/delete.
- Logs: Suporte e Diretoria têm leitura; o ViewSet é read-only.

### Calendário Institucional

- Todas as roles funcionais reconhecidas visualizam a projeção allowlist do
  Calendário Institucional. Ela não contém participantes, equipes, saúde,
  inscrições, convites, formação ou observações internas.
- Suporte e Diretoria podem criar Encontro, alterar dados básicos e
  planejamento, oficializar, reprogramar, adiar, iniciar novo planejamento e
  cancelar por comandos explícitos. Não existe CRUD direto de agenda ou dia.
- Suporte e Diretoria podem gerar previews transitórios e publicar PDFs
  públicos ou internos. Preview não publica nem cria histórico.
- Todas as roles funcionais reconhecidas podem listar e baixar publicações
  públicas. Publicações internas permanecem restritas a Suporte, Diretoria e
  ao bypass técnico do superuser.
- As demais roles funcionais permanecem somente leitura. A capability de
  gestão deriva da mesma política aplicada aos comandos.
- O superuser permanece como bypass técnico separado.
- Visualizar um item no calendário não concede permissão de gestão sobre o
  objeto de origem.
- Encontros, Eventos, equipes e demais recursos continuarão sujeitos às
  permissões de seus próprios módulos.

## Pendências

- Antes da implementação das ações C5, revisar expressamente a participação
  de Suporte na reconciliação incerta: a regra de que apenas Fichas concede
  autorização conflita com a autoridade geral de Suporte. Preservar as
  aprovações humanas e não revogar direitos silenciosamente.
- Antes da operação real, resolver a pendência de segurança e privacidade da
  auditoria de leitura dos dados de cuidado.
- Atualizar no momento apropriado as descrições operacionais obsoletas de
  `PROJECT_STATE.md` sobre as permissões anteriores de Suporte.

## Semântica de negação

- `401 Unauthorized`: credencial ausente, inválida ou expirada.
- `403 Forbidden`: identidade válida, mas papel/capacidade insuficiente.
- `404 Not Found`: recurso ausente ou nested mismatch; não revelar associação
  pertencente a outro pai.
- A ausência de uma permissão explícita resulta em negação: **default deny**.

Mudanças nesta matriz exigem evidência de regra de negócio, alteração
correspondente no backend e testes de autorização. Não derive novas
permissões apenas a partir da navegação do frontend.
# GE-2A — consulta e preparação de equipes

Suporte ativo e Diretoria ativam o modelo canônico mediante justificativa.
Suporte ativo, Diretoria e Fichas preparam equipes e registram convites de
trabalho. O seletor de trabalho é restrito aos mesmos perfis e retorna somente
`id`, `pessoa_id`, `nome` e `grupo`. A listagem de convites de trabalho exige
`encontro` (ausente ou vazio: 405; não numérico: 400), limita a finalidade a `trabalhar` e é restrita aos mesmos perfis;
Encontro inexistente resulta em lista vazia. Superusuário é bypass técnico.

## Quadrante (grupos por cores e API de versões sem saúde)

Grupos por cores estão implementados no backend e na tela; GE-5c1 implementa
versões e GE-5c2 PDFs sem saúde na API. GE-6 implementa a aba de versões;
GE-5c3a acrescenta armazenamento protegido, grupo e função de permissão;
GE-5c3b oferece PDF com saúde por API, mediante motivo e auditoria.
Não modificam as permissões de outras funcionalidades (D-GE5A-04).

GE-5c1: Fichas e Diretoria consultam versões do Quadrante; Fichas gera.
Suporte e superuser também acessam e geram; quem não tem Fichas deve justificar.
Consulta de detalhe e acesso negado identificável são auditados, assim como
geração e remoção por retenção. A justificativa livre não é retornada pela API;
o operador não deve incluir nela dados pessoais ou de saúde (D9).
GE-5c2 permite a Fichas, Diretoria, Suporte e superuser baixar ambos os PDFs
sem justificativa; cada download é auditado antes da entrega, sem dados pessoais.

| Ação | Fichas | Diretoria | Suporte | Demais papéis |
|---|---|---|---|---|
| Consultar Quadrante e histórico | Sim | Sim | Sim | Negado por omissão |
| Baixar resumido | Sim | Sim | Sim | Negado |
| Baixar detalhado sem saúde | Sim | Sim | Sim | Negado |
| PDF detalhado com saúde por API | Grupo e motivo | Grupo e motivo | Motivo | Negado |
| Gerar versão | Sim | Não | Excepcional | Negado |
| Montar ou alterar grupos por cores | Sim | Não | Excepcional | Negado |
| Editar snapshot ou excluir versão manualmente | Não | Não | Não | Não |
| Administrar grupo de saúde | Não | Não | Não | Negado; somente superuser no admin técnico |

No workspace, `acessar_grupos_cores` permite consulta a Fichas, Diretoria,
Suporte e superuser; `gerenciar_grupos_cores` permite gestão a Fichas,
Suporte e superuser, sujeita ao tipo e ao status do Encontro.
As capabilities `acessar_quadrante`, `gerar_quadrante` e
`exigir_justificativa_quadrante` projetam as permissões da API: leitura para
Fichas, Diretoria, Suporte e superuser; geração para Fichas, Suporte e
superuser; justificativa para quem gera sem papel Fichas. Usuário inativo recebe
as três como falsas. Elas não alteram a autorização da API.
`acessar_saude_quadrante` projeta a conjunção do acesso ao Quadrante no
workspace com a permissão de saúde; usuário inativo recebe falso. Não altera
a autorização da API.
Na API, Fichas, Diretoria e Suporte leem; Fichas e Suporte escrevem, assim
como o superuser por bypass técnico. Os demais papéis são negados.
**PENDÊNCIA:** a tabela decidida prevê Suporte excepcional para montar ou
alterar grupos, mas a implementação permite sua escrita sem justificativa.

O detalhado sem saúde inclui contato de emergência, dado pessoal protegido;
saúde é omitida com aviso, sem dados omitidos embutidos. O grupo de saúde não
substitui o papel nem amplia os elegíveis; cada consulta ou download de saúde
exige motivo padronizado, sem conteúdo médico. Negação, consulta, download,
geração e remoção devem ser auditados. D35 define motivos e D36 inclui o
superuser como administrador geral, com motivo e auditoria. O PDF com saúde é
gerado por API sob essas condições; o PDF detalhado sem permissão de saúde
continua sem dados de saúde. Não há tela ou BFF para esse download.

A policy de cuidados do Pré-Encontro em `permissions.py:267` é distinta: ela
abrange Suporte, Fichas, Coordenação Geral do mesmo Encontro e superuser.
Não se aplica ao Quadrante; a autorização de versões GE-5c1 é própria e as
consulta de saúde permanece pendente. Ver
[especificação](domain/ENCOUNTER_QUADRANTE.md).

## Nota de 2026-12-15 — decisões de layout homologadas e não implementadas

Esta matriz descreve apenas a autorização **implementada**. As decisões do layout definitivo homologadas visualmente em 15/12/2026 não alteram esta matriz e não estão implementadas: contas individuais com a pasta como espaço de trabalho (ROD-DL-01); atuação contextual do Suporte com auditoria (ROD-DL-02); alternância entre vínculos autorizados (ROD-DL-03); Diretoria com consulta por pasta sem herdar permissões (ROD-DL-03.1); criação de Encontros somente por Diretoria e Suporte (ROD-DL-07); matriz de acesso por área e operação (ROD-DL-08); proteção de dados por categoria (ROD-DL-16). A mudança de qualquer permissão exige decisão de arquitetura, pacote próprio e autorização humana. Ver [Layout — homologação e decisões](design/LAYOUT_HOMOLOGACAO_2026-12-15.md).
