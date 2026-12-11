# ADR-002 — Quadrante: snapshots e saúde

- Status: aceita para as decisões homologadas
- Data: 4 de dezembro de 2026
- Etapa: GE-5a

## Contexto

O Quadrante será memória oficial de uma edição de Encontro e requer versões
estáveis e proteção de dados pessoais e de saúde. GE-5a foi homologado; parte de
suas capacidades foi implementada em etapas posteriores. O histórico detalhado e o registro de
homologação estão fora do repositório.

## Decisão

Cada geração manual cria snapshot imutável. O histórico é único por edição;
retêm-se a versão atual e a imediatamente anterior. Ao gerar uma versão que
elimine a mais antiga, haverá aviso prévio e remoção auditada dos PDFs sob
controle do sistema e do snapshot, inclusive saúde. Não se presume revogar
arquivos já baixados (Q-P1..Q-P3, SAN-Q-01, D-GE5A-10).

Somente o PDF resumido será armazenado; o detalhado será gerado sob demanda
do mesmo snapshot, com versão do template preservada (D-GE5A-12). Para quem
tem acesso ao detalhado sem autorização de saúde, o documento omite saúde e
exibe aviso inequívoco; os dados omitidos não ficam embutidos (D-GE5A-01).

Saúde deve ser protegida e segregada em tabela própria vinculada à versão; acesso requer o grupo de
permissão complementar e justificativa padronizada por consulta ou download,
com Suporte excepcional e auditado (SAN-Q-02, D-GE5A-03). Os elegíveis não
são ampliados pelo grupo. Logs não reproduzem conteúdo médico. O catálogo de
motivos e o papel do superuser foram definidos em D35 e D36.

Backups seguem a política geral do SIA com criptografia, controle de acesso,
expiração automática e reaplicação da retenção após restauração antes de
liberar dados; o prazo numérico aguarda decisão (D-GE5A-10.1). A validação
institucional e jurídica formal de finalidade, base legal, necessidade e
minimização, inclusive menores, é condição para disponibilização operacional
(D-GE5A-11), sem impedir desenvolvimento autorizado com dados fictícios.

## Consequências

- A retenção pode eliminar o retrato inicial após novas versões; o aviso não
  revoga cópias anteriormente baixadas.
- A versão contém saúde protegida fora do snapshot para geração sob demanda;
  cópias em backup persistem até a expiração conforme a política.
- Foram rejeitadas as alternativas de negar o detalhado a quem não tem
  permissão de saúde ou apresentar campos de saúde em branco; adotou-se a
  omissão com aviso. Também não se armazena o detalhado.
- L-11 opção A mantém observações pertinentes com minimização; a alternativa
  de excluir texto livre não foi adotada. D33 substitui o limite sugerido de
  300 caracteres: o texto é integral.
- MME fica fora da primeira versão; GE-7 foi adiado, não cancelado.

GE-5c3a implementa armazenamento protegido, grupo e função de permissão;
GE-5c3b implementa PDF com saúde por API, motivo e auditoria, sem armazenar o
PDF. Tela, BFF, aprovação visual, uso operacional e rotação de chave não fazem
parte da etapa. D-GE5A-11 e prazo de backup seguem pendentes. A
[especificação](../domain/ENCOUNTER_QUADRANTE.md) e o
[plano](../workplans/GE_5_QUADRANTE.md) registram escopo e pendências.
