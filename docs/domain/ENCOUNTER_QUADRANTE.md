# Quadrante de Encontro

**Situação:** grupos por cores, versões sem saúde e PDFs sem saúde na API
implementados em GE-5b, GE-5c1 e GE-5c2; GE-6 implementa a interface das
versões sem saúde, homologada e publicada segundo humano/ARCH. GE-5c3a publicado
na branch (`01f2a3d`, informado) inclui armazenamento protegido de saúde, grupo
e função de permissão; GE-5c3b publicado na branch (`d861306`, informado) implementa o PDF com saúde na API; GE-5c3c publicado na branch (`d07a18e`, informado) implementa a interface; fotos
seguem não implementadas.
Evidências estão no [Handoff](../HANDOFF.md).
Para o que não está implementado, este documento registra decisões e não
comprova funcionalidades ou verificações.
O Quadrante é a memória oficial de uma edição de Encontro (D-Q1..D-Q10).
A primeira versão abrange somente Encontros canônicos; o legado pertence à
frente posterior de migração (Q-P12). O uso previsto abrange antes, durante e
depois do Encontro (Q-P4, D-GE5A-14).

## Interface GE-6

GE-5c3c implementa a opção de PDF detalhado com saúde na interface e no BFF.
A capability `acessar_saude_quadrante` combina acesso à aba e permissão de
saúde. O diálogo exige um dos motivos `cuidado_encontro`,
`preparacao_encontro`, `emergencia` ou `suporte_tecnico`; o BFF aceita GET
em `quadrante-versoes/{id}/pdf/detalhado-saude/?motivo=CODIGO` com um único
motivo válido. A aprovação visual humana do PDF permanece pendente (D44);
defeitos de layout serão tratados em GE-5c3d (D45).

A aba Quadrante apresenta somente histórico, geração e downloads; os grupos
por cores permanecem na aba Equipe. O BFF aceita apenas GET da lista com
`encontro`, POST de geração sem consulta e GET dos PDFs resumido ou detalhado,
sem consulta; não encaminha o detalhe nem o snapshot. A lista mostra até duas
versões. A remoção por retenção requer confirmação identificando a versão.
A justificativa aparece apenas quando exigida, sem dados pessoais ou de saúde.
O PDF detalhado exibe aviso de confidencialidade e baixa em um clique. Durante
a geração a ação permanece bloqueada; resultado desconhecido exige consulta do
histórico e, sem nova versão, aguarda 120 segundos e nova consulta bem-sucedida.

Decisões: D23 aba própria; D24 histórico, geração e downloads; D25 justificativa
somente quando obrigatória; D26 geração sem segundo plano e botão travado;
D27 aviso de confidencialidade e um clique; D28 bloqueio de 120 segundos após
resultado desconhecido; D29 antecipou GE-6 em relação a D1, antes de GE-5c3.

## Composição e grupos

CA-02 e D-GE5A-05 incluem encontristas confirmados sem resultado registrado e
os que concluíram. Inscrições sem confirmação, faltas e desistências ficam
fora das novas versões; snapshots anteriores permanecem enquanto retidos.
A fonte da confirmação e o mapeamento de estados dependem de conferência.

Equipes, funções e coordenações vêm das alocações existentes, sem cadastro
duplicado (Q-P6). D-GE5A-06 exige atributo explícito para identificar funções
de coordenação, sem inferência pelo nome. O atributo existe no template e é
copiado para a função do Encontro; catálogo real e marcação dos dados
existentes permanecem pendentes.

Q-P9 e L-14 opção A abrangem palestrantes internos e externos e sessões
planejadas, realizadas e canceladas, com seus estados. Palestrantes previstos
ou que não ministraram são identificados; somente «ministrou» em sessão
«realizada» conta como experiência. Os estados são congelados no snapshot;
mudanças posteriores exigem nova geração manual.

## Grupos por cores (implementado)

Q-P5 e D-GE5A-07 limitam os grupos do Quadrante às cores dos três dias, em
quantidade e cores configuráveis por edição. Dirigentes dividem previamente;
Fichas registra e ajusta manualmente, inclusive por ausências ou desistências;
Suporte intervém excepcionalmente. A divergência na implementação está na
[matriz](../AUTHORIZATION_MATRIX.md). Não há distribuição automática.
Os grupos numerados do Pré-Encontro permanecem no fluxo próprio, cuja existência
deve ser conferida; os grupos pós-Encontro pertencem a domínio ainda não
implementado. Ambos ficam fora do Quadrante e não há correspondência
obrigatória entre os três agrupamentos.

`GrupoCorEncontro` referencia o Encontro com proteção contra exclusão, nome de
até 40 caracteres sem espaços nas pontas e cor hexadecimal `#RRGGBB` em
maiúsculas. Nome, sem distinguir maiúsculas de minúsculas, e cor são únicos
por Encontro. `AtribuicaoGrupoCor` referencia Encontro, grupo e pessoa com
proteção contra exclusão e limita a uma atribuição por pessoa e Encontro; o
serviço verifica que o grupo pertence ao Encontro. Ambos registram criação e
atualização. A migration aditiva `core 0054_grupos_cores_encontro` cria os
modelos e restrições.

O serviço aceita Encontros canônicos de Escalada e ESPPA; escrita exige status
agendado, em preparação, em andamento ou finalizado. São elegíveis pessoas com
convite para participar confirmado, exceto quem faltou ou desistiu, ou com
participação concluída. Ao perder elegibilidade, a atribuição permanece, mas a
pessoa deixa de aparecer na lista e na contagem; se voltar a ser elegível,
ela reaparece com a atribuição. Pode-se criar, editar e remover grupos e
atribuir, trocar ou retirar uma pessoa; a remoção é impedida se houver pessoa
elegível e retira as atribuições restantes de pessoas inelegíveis.

Em `core/views.py`, `GET /grupos-cores/?encontro=ID` lista grupos e totais
e `GET /grupos-cores/encontristas/?encontro=ID` lista elegíveis e suas
atribuições. `POST /grupos-cores/` recebe `encontro_id`, `nome` e `cor`;
`PATCH /grupos-cores/ID/` altera nome ou cor, `DELETE` remove o grupo e
`POST /grupos-cores/atribuir/` recebe `encontro_id`, `pessoa_id` e `grupo_id`
(`null` retira). O BFF em `frontend/src/lib/server` restringe rotas, métodos,
consulta e corpos, validando IDs, nome e cor antes do encaminhamento.
Na API, o sucesso retorna 200 para consulta, edição e atribuição, 201 para
criação e 204 para remoção; 400 indica dados ou operação inválidos, inclusive
tipo sem grupos por cores também na leitura; 401 indica ausência de
autenticação, 403 falta de permissão, 404 recurso inexistente e 409 Encontro
não canônico.

A auditoria registra `grupo_cor.criado`, `grupo_cor.editado`,
`grupo_cor.removido`, `grupo_cor.atribuicao` e `grupo_cor.retirado`, com
Encontro, ator, entidade, identificador e valores anterior e novo limitados a
`grupo_id`, `pessoa_id`, `nome` e `cor`. Não há evento para alteração sem efeito.
As capabilities `acessar_grupos_cores` e `gerenciar_grupos_cores` controlam a
seção na aba Equipe, que apresenta grupos, contagens e encontristas e permite
operações conforme o contexto. Autorização: [matriz](../AUTHORIZATION_MATRIX.md).

GE-5c1 considera os grupos por cores e seus encontristas elegíveis
(D-GE5A-07, D-GE5A-05); GE-5c2 inclui espaços de anotação nos PDFs.
As versões são snapshots imutáveis, gerados manualmente, e
alterações posteriores exigem nova geração; retenção e PDFs seguem as decisões
deste documento e da [ADR-002](../decisions/ADR-002-quadrante-snapshots-saude.md).

## Campos e documentos

GE-5c3b oferece `GET /quadrante-versoes/{id}/pdf/detalhado-saude/?motivo=CODIGO`.
Fichas e Diretoria precisam do grupo Saúde do Quadrante; Suporte e superuser
acessam como administradores gerais. Os motivos são `cuidado_encontro`,
`preparacao_encontro`, `emergencia` e `suporte_tecnico`. O download registra
`quadrante.pdf_saude_baixado` antes da entrega; negação identificável registra
`quadrante.saude_negada` em melhor esforço, sem conteúdo de saúde.
Erros: 403 `saude_sem_permissao`, 400 `motivo_invalido`, 409
`versao_sem_saude`, `saude_indisponivel` ou `versao_sem_pdf`, 503
`pdf_indisponivel`; o limite de PDF mantém o erro existente. A autorização
geral do ViewSet continua anterior a esses controles. Não há tela, BFF,
aprovação visual, disponibilização operacional nem rotação de chave nesta
etapa. D-GE5A-11 e prazo de backup seguem pendentes.

A idade é calculada na data de início dos três dias e congelada no snapshot
(D-GE5A-08); a disponibilidade dessa data no modelo requer conferência. Nome
completo e idade constam dos dois PDFs. Dia e mês de aniversário, telefone,
e-mail e endereço constam somente do detalhado. CPF, RG e histórico médico completo
ficam fora dos dois formatos e devem ser excluídos do snapshot.

O contato de emergência é dado pessoal: nome, parentesco ou vínculo e
telefone, somente no detalhado, inclusive para quem não tem permissão de
saúde, desde que autorizado ao documento. O acesso é protegido e auditado
(D-GE5A-02). D8 prioriza responsável declarado na inscrição, depois responsável
do cadastro; no ESPPA, na ausência destes, cônjuge se casado ou referência caso
contrário. Sem contato o snapshot contém null e o PDF informa “não informado”.
A finalidade está sujeita a D-GE5A-11; coleta própria depende de decisão.

## API de versões sem saúde (GE-5c1)

`GET /quadrante-versoes/?encontro=ID` lista metadados; `GET /quadrante-versoes/ID/`
inclui o snapshot e audita a consulta. `POST /quadrante-versoes/` recebe
`encontro_id`, `justificativa` opcional e `confirmar_remocao_id` opcional, e
retorna metadados. Outras escritas não são disponibilizadas. Respostas usam
`Cache-Control: no-store`. Fichas e Diretoria leem; Fichas gera, com Suporte e
superuser também autorizados. O Encontro deve ser canônico; geração exige
Escalada ou ESPPA e status agendado, em preparação, em andamento ou finalizado.
Consulta aceita qualquer status. A terceira geração exige confirmar o id da
versão mais antiga; geração, remoção e auditoria são transacionais.

O snapshot versão 2 acrescenta apelido e dados cadastrais de equipe e
palestrantes internos ao conteúdo da versão 1; inclui encontro, encontristas
elegíveis, grupos, equipes, funções, trabalhadores, sessões e palestrantes.
Exclui CPF, RG, saúde, paróquia, comunidade, foto, outros grupos e MME.
Versões 1 já gravadas não são alteradas. São auditadas geração, remoção,
consulta de detalhe, download e negação identificável,
sem copiar dados pessoais para eventos. A justificativa livre é gravada na versão
e nos eventos de geração e remoção, mas não é retornada pela API nem integra o
snapshot. O operador não deve incluir dados pessoais ou de saúde nela (D9); a
tela exibe essa orientação quando exige justificativa.

D10 limita cada geração a 500 encontristas, 50 grupos, 100 equipes, 500 funções,
1000 membros, 100 sessões, 500 palestrantes e 2 MiB de JSON UTF-8. Ao exceder,
a API retorna 400 com `codigo`, `limite` e `maximo`, sem escrita ou auditoria.
D20 limita a 10 dias de calendário, com a mesma resposta de limite. D21 limita
a leitura na geração a três versões: mais de duas retorna 409
`retencao_inconsistente`; a listagem retorna no máximo as duas mais recentes.

GE-5c2 adiciona `GET /quadrante-versoes/ID/pdf/resumido/` e
`GET /quadrante-versoes/ID/pdf/detalhado/` para Fichas, Diretoria, Suporte e
superuser, sem justificativa no download. O resumido é armazenado com hash e
versão de template; o detalhado é gerado sob demanda. Os dois têm limite de
10 MiB. Versões anteriores sem PDF retornam 409 `versao_sem_pdf`.
Downloads são auditados sem dados pessoais; falha de auditoria impede entrega.
O detalhado contém contatos e aviso de confidencialidade e ausência de saúde;
o resumido não contém contatos. Ambos reservam espaço de foto sem imagem e
anotações em papel. D22 registra medição com dados fictícios: caso típico de
6 s no resumido e 9 s no detalhado; caso máximo nos limites D10 de 58 s e 98 s,
respectivamente. Os tempos foram aceitos sem mudança de código; o tempo limite
da requisição permanece pendente para a preparação de produção. Downloads
simultâneos não têm limite neste pacote.
Na medição final informada, típico 10,5 s e 12,2 s, máximo 59 s e 102 s;
aceite e ressalvas em [D22](../workplans/GE_5_QUADRANTE.md).

O resumido não contém saúde. A futura inclusão de saúde no detalhado fica
restrita a quem tem acesso autorizado: alergias, restrições alimentares, medicamentos de uso
contínuo, condições relevantes, necessidades especiais e observações
pertinentes (Q-P8.2, SAN-Q-02). L-11 opção A prevê lista fechada por essas
categorias, mapeamento humano dos campos não classificados, orientação de
minimização e ausência de texto livre em logs. D33 substitui o limite sugerido
de 300 caracteres: textos são mantidos integralmente; D39 dispensa nova revisão.
Finalidade, necessidade e tratamento de menores dependem de D-GE5A-11.

Ambos os PDFs incluem espaços para anotações individuais por encontrista e
coletivas por grupo em papel (Q-P8.4). Segundo informado, o humano aprovou o
visual dos PDFs sem saúde em amostras com dados fictícios.

## Versões, retenção e acesso

Fichas gera versões manualmente; Suporte pode fazê-lo excepcionalmente
(Q-P2). Cada versão é snapshot imutável; alterações na origem não mudam
versões anteriores. Há histórico único por edição, comum aos dois PDFs, com
retenção da versão atual e da imediatamente anterior (Q-P1, Q-P3, SAN-Q-01).
Correções, inclusive após o encerramento do Encontro, exigem nova geração
manual, que se torna a versão atual (Q-P10).

Ao gerar versão que elimine a mais antiga, deve haver aviso prévio; a remoção
auditada elimina os PDFs sob controle do sistema, o snapshot e a saúde protegida.
Documentos já baixados não podem ser presumidos revogados (D-GE5A-10). Os
backups seguem a política geral do SIA, com criptografia, controle de acesso,
expiração automática e reaplicação da retenção após restauração antes de
liberar dados; o prazo numérico depende de aprovação (D-GE5A-10.1).

Somente o PDF resumido é armazenado; o detalhado é gerado sob demanda
do mesmo snapshot, preservando a versão do template (D-GE5A-12). Sem
permissão de saúde, o detalhado omite saúde com aviso inequívoco e não embute
os dados omitidos (D-GE5A-01). D38 prevê opção separada de detalhado com saúde,
que pede o motivo; GE-5c3b implementa essa opção na API e GE-5c3c na interface.

O Quadrante é restrito a Fichas, Diretoria e Suporte; demais papéis, inclusive
Coordenação Geral, são negados por omissão (D-GE5A-04). Grupo complementar de
permissão de saúde administrado pelo superuser no admin técnico não amplia os papéis elegíveis;
consulta ou download de saúde exige justificativa por motivo padronizado,
sem conteúdo médico. Suporte tem acesso excepcional justificado e auditado
(D-GE5A-03, SAN-Q-02). As operações e negações devem ser auditadas sem dados
médicos nos logs; detalhado confidencial, sem exposição pública, validação no
backend e proteção da saúde na versão são requisitos decididos. A matriz
detalhada está em [Autorização](../AUTHORIZATION_MATRIX.md).

## Saúde protegida (GE-5c3a)

Decisões D30–D39 homologadas em 2026-12-11: D30 inclui exclusivamente
`possui_alergias`, `alergias`, `possui_restricoes_intolerancias`,
`restricoes_intolerancias`, `usa_medicamentos`, `medicamentos`,
`horarios_medicamentos`, `observacoes_medicamentos`, `neurodivergencia_apoio`,
`neurodivergencia_condicao`, `necessidades_apoio`, `sensibilidades_desconfortos`,
`o_que_ajuda` e `outras_informacoes`; `observacoes` fica fora. D31 usa só a
inscrição da edição; D32 só encontristas; D33 preserva texto integral. D34 usa
tabela separada cifrada com chave própria. D35 define os motivos Cuidado durante
o Encontro, Preparação do Encontro, Emergência e Suporte técnico. D36 trata
superuser como Suporte, com motivo e auditoria; D37 reserva a administração do
grupo ao superuser no admin técnico. D38 prevê opção separada de detalhado com
saúde e motivo; D39 dispensa nova etapa de revisão.

GE-5c3a implementa armazenamento protegido, grupo e função de permissão; GE-5c3b
acrescenta PDF com saúde e auditoria por API. Ambiente
com chave ausente ou inválida retorna 409 `saude_indisponivel` na geração.
Uma chave válida diferente não impede gerar; a leitura de versão cifrada com a
chave anterior retorna erro controlado. Saúde acima de 2 MiB retorna 400
`limite_excedido`, com limite `saude_bytes`. Não há rotação de chave nesta
versão e versões anteriores não têm saúde. O snapshot e as respostas continuam
sem saúde.

## Fora do escopo e pendências

Paróquia e comunidade não integram o Quadrante no sistema ou nos PDFs, nem
terão campo novo ou espaço manual para esse fim (D-GE5A-09). Grupos numerados
do Pré-Encontro e grupos pós-Encontro ficam fora do Quadrante. Mostrar o grupo
pós-Encontro apenas na consulta no sistema, sem exportação, é possibilidade
futura **NÃO HOMOLOGADA**. MME fica fora da primeira versão (D-GE5A-13).

Restam prazo de backup, conferências técnicas e layout. D-GE5A-11 exige validação
institucional e jurídica formal de finalidade, base legal, necessidade e
minimização, inclusive para menores, antes da disponibilização operacional;
não impede desenvolvimento autorizado com dados fictícios. As pendências
G3-P1..P7 e o catálogo real de equipes permanecem conforme o
[plano](../workplans/GE_5_QUADRANTE.md). O histórico de decisões D-Q1..D-Q10,
Q-P1..Q-P13 e SAN-Q-01/02, a Revisão 4 e o registro de homologação estão nos
registros externos, fora do repositório.
