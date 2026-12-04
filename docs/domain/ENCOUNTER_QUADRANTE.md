# Quadrante de Encontro

**Situação: decidido e homologado em GE-5a; NÃO IMPLEMENTADO.** Este
documento registra decisões, não comprova funcionalidades ou verificações.
O Quadrante é a memória oficial de uma edição de Encontro (D-Q1..D-Q10).
A primeira versão abrange somente Encontros canônicos; o legado pertence à
frente posterior de migração (Q-P12). O uso previsto abrange antes, durante e
depois do Encontro (Q-P4, D-GE5A-14).

## Composição e grupos

CA-02 e D-GE5A-05 incluem encontristas confirmados sem resultado registrado e
os que concluíram. Inscrições sem confirmação, faltas e desistências ficam
fora das novas versões; snapshots anteriores permanecem enquanto retidos.
A fonte da confirmação e o mapeamento de estados dependem de conferência.

Equipes, funções e coordenações vêm das alocações existentes, sem cadastro
duplicado (Q-P6). D-GE5A-06 exige atributo explícito para identificar funções
de coordenação, sem inferência pelo nome; catálogo, mapeamento e migration
expansiva dependem de trabalho futuro.

Q-P9 e L-14 opção A abrangem palestrantes internos e externos e sessões
planejadas, realizadas e canceladas, com seus estados. Palestrantes previstos
ou que não ministraram são identificados; somente «ministrou» em sessão
«realizada» conta como experiência. Os estados são congelados no snapshot;
mudanças posteriores exigem nova geração manual.

Q-P5 e D-GE5A-07 limitam os grupos do Quadrante às cores dos três dias, em
quantidade e cores configuráveis por edição. Dirigentes dividem previamente;
Fichas registra e ajusta manualmente, inclusive por ausências ou desistências;
Suporte intervém excepcionalmente. Não há distribuição automática nem
correspondência obrigatória entre agrupamentos independentes. Os grupos
numerados permanecem no fluxo próprio do Pré-Encontro, cuja existência deve
ser conferida; não integram o Quadrante.

## Campos e documentos

A idade é calculada na data de início dos três dias e congelada no snapshot
(D-GE5A-08); a disponibilidade dessa data no modelo requer conferência. Nome
completo e idade constam dos dois PDFs. Data de nascimento, telefone, e-mail
e endereço constam somente do detalhado. CPF, RG e histórico médico completo
ficam fora dos dois formatos e devem ser excluídos do snapshot.

O contato de emergência é dado pessoal: nome, parentesco ou vínculo e
telefone, somente no detalhado, inclusive para quem não tem permissão de
saúde, desde que autorizado ao documento. O acesso é protegido e auditado;
a origem e a identificação cadastral dependem de conferência (D-GE5A-02).

O resumido não contém saúde. No detalhado, saúde fica restrita a quem tem
acesso autorizado: alergias, restrições alimentares, medicamentos de uso
contínuo, condições relevantes, necessidades especiais e observações
pertinentes (Q-P8.2, SAN-Q-02). L-11 opção A prevê lista fechada por essas
categorias, mapeamento humano dos campos não classificados, orientação de
minimização, ausência de texto livre em logs e revisão humana opcional antes
da geração. O limite de 300 caracteres é sugestão pendente de confirmação;
finalidade, necessidade e tratamento de menores dependem de D-GE5A-11.

Ambos os PDFs preveem espaços para anotações individuais por encontrista e
coletivas por grupo, em papel, sem anotação digital (Q-P8.4). O layout, a
lista exata adicional de campos do resumido e a referência visual
`QUADRANTE ESPPA.pdf` aguardam homologação e conferência.

## Versões, retenção e acesso

Fichas gera versões manualmente; Suporte pode fazê-lo excepcionalmente
(Q-P2). Cada versão é snapshot imutável; alterações na origem não mudam
versões anteriores. Há histórico único por edição, comum aos dois PDFs, com
retenção da versão atual e da imediatamente anterior (Q-P1, Q-P3, SAN-Q-01).
Correções, inclusive após o encerramento do Encontro, exigem nova geração
manual, que se torna a versão atual (Q-P10).

Ao gerar versão que elimine a mais antiga, deve haver aviso prévio; a remoção
auditada elimina os PDFs sob controle do sistema e o snapshot, inclusive saúde.
Documentos já baixados não podem ser presumidos revogados (D-GE5A-10). Os
backups seguem a política geral do SIA, com criptografia, controle de acesso,
expiração automática e reaplicação da retenção após restauração antes de
liberar dados; o prazo numérico depende de aprovação (D-GE5A-10.1).

Somente o PDF resumido será armazenado; o detalhado será gerado sob demanda
do mesmo snapshot, preservando a versão do template (D-GE5A-12). Sem
permissão de saúde, o mesmo detalhado omite saúde com aviso inequívoco; o
backend decide os campos a cada download e não embute os dados omitidos
(D-GE5A-01). Não há terceiro formato ou histórico separado.

O Quadrante é restrito a Fichas, Diretoria e Suporte; demais papéis, inclusive
Coordenação Geral, são negados por omissão (D-GE5A-04). Grupo complementar de
permissão de saúde administrado por Suporte não amplia os papéis elegíveis;
consulta ou download de saúde exige justificativa por motivo padronizado,
sem conteúdo médico. Suporte tem acesso excepcional justificado e auditado
(D-GE5A-03, SAN-Q-02). As operações e negações devem ser auditadas sem dados
médicos nos logs; detalhado confidencial, sem exposição pública, validação no
backend e proteção da saúde no snapshot são requisitos decididos. A matriz
detalhada está em [Autorização](../AUTHORIZATION_MATRIX.md).

## Fora do escopo e pendências

Paróquia e comunidade não integram o Quadrante no sistema ou nos PDFs, nem
terão campo novo ou espaço manual para esse fim (D-GE5A-09). Grupos numerados
do Pré-Encontro e grupos pós-Encontro ficam fora do Quadrante. Mostrar o grupo
pós-Encontro apenas na consulta no sistema, sem exportação, é possibilidade
futura **NÃO HOMOLOGADA**. MME fica fora da primeira versão (D-GE5A-13).

Restam catálogo de motivos, decisão sobre superuser e saúde, prazo de backup,
limite de L-11, conferências técnicas e layout. D-GE5A-11 exige validação
institucional e jurídica formal de finalidade, base legal, necessidade e
minimização, inclusive para menores, antes da disponibilização operacional;
não impede desenvolvimento autorizado com dados fictícios. G3-P1..P7 e a
proposta GE-2C permanecem pendentes conforme o
[plano](../workplans/GE_5_QUADRANTE.md). O histórico de decisões D-Q1..D-Q10,
Q-P1..Q-P13 e SAN-Q-01/02, a Revisão 4 e o registro de homologação estão nos
registros externos, fora do repositório.
