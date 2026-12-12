# GE-5 — Plano do Quadrante

GE-5a foi homologado; GE-5b implementou grupos por cores e GE-5c1 implementou
versões sem saúde na API. GE-5c2 implementa PDFs sem saúde no backend; GE-5c3a
inclui armazenamento protegido de saúde; GE-5c3b acrescenta PDF com saúde por
API, enquanto fotos permanecem **NÃO IMPLEMENTADAS**; GE-6 implementa a interface
das versões sem saúde, antecipada em relação à sequência D1.
Este plano registra sequência recomendada e gates, sem autorizar pacotes
futuros. Um escritor por vez; paralelismo exige autorização específica e não
permite dois escritores simultâneos.

## Sequência proposta

1. DOC-Q: formalização das decisões no repositório.
2. DADOS-CAN: opcional, dados canônicos fictícios nas três fases; escrita em
   banco exige autorização específica.
3. GE-4: interface de Formação, sessões e palestrantes.
4. GE-3B: restrição de status no backend, antes de GE-5c (G3-P1).
5. GE-2C: **concluído e publicado** (`5d130b5`, informado); atributo explícito
   de coordenação copiado do template. Catálogo real e marcação de dados
   existentes permanecem pendentes.
6. GE-5b: **concluído e publicado**, conforme informado; grupos por cores configuráveis, com atribuição manual; preserva o
   fluxo próprio dos grupos numerados do Pré-Encontro, fora do Quadrante.
7. GE-5c: GE-5c1 **concluído e publicado** (`e27fb48`, informado); GE-5c2
   **concluído e publicado** (`8b18b0c`, informado); GE-5c3a **concluído e publicado** (`01f2a3d`, informado); GE-5c3b **concluído e publicado** (`d861306`, informado); GE-5c3c **concluído e publicado** (`d07a18e`, informado). D44 aprovada em 2026-12-12, conforme informado; nenhum defeito de layout informado, D45/GE-5c3d não aberto.
8. GE-6: **concluído e publicado** (`29df8b1`, informado), interface para histórico, geração e downloads sem saúde;
   GE-5c3c acrescenta a opção de saúde.
9. GE-8: fechamento, homologação nas três fases, regressão PostgreSQL, build
   de produção e tratamento histórico com trilha.

GE-7 relativo à MME está adiado, não cancelado, e não é dependência da
primeira versão (D-GE5A-13). Cada pacote requer autorização própria.

## Decisões humanas de 2026-12-10

As decisões abaixo são aplicadas em GE-5c1 quando pertinentes; os demais
pacotes permanecem pendentes:

- D1: sequência GE-2C, GE-5c1 (versões sem saúde, só API), GE-5c2
  (PDF resumido e detalhado sem saúde), GE-5c3 (saúde), depois GE-6.
- D2: primeiro Escalada e ESPPA.
- D3: geração somente em agendado, em preparação, em andamento e finalizado;
  consulta de versões em qualquer status.
- D4: contato de emergência prioriza responsável; D8 detalha as reservas ESPPA.
  Coleta própria permanece a decidir antes do uso operacional.
- D5: equipe inclui alocado e trabalhou; exclui aguardando alocação, faltou e
  retirado.
- D6: telefone, e-mail e endereço declarados na inscrição da edição; cadastro
  como reserva.
- D7: geração pelo Suporte exige justificativa.
- D8: responsável declarado, depois responsável do cadastro; no ESPPA, na ausência
  de responsável, cônjuge se casado ou referência caso contrário. Sem contato,
  null; o PDF informa a ausência. Finalidade sujeita a D-GE5A-11.
- D9: justificativa livre, até 500 caracteres, sem espaços nas pontas, obrigatória
  para quem não tem Fichas; gravada na versão e auditoria, não exposta na API.
  Operadores não devem incluir dados pessoais ou de saúde; a tela exibe essa orientação quando exige justificativa.
- D10: limites por geração: 500 encontristas, 50 grupos, 100 equipes, 500
  funções, 1000 membros, 100 sessões, 500 palestrantes e 2 MiB de JSON UTF-8;
  excesso retorna 400 sem criação, remoção ou auditoria.
- D11: resumido sem contatos; D12: detalhado confidencial com aviso de ausência
  de saúde; D13: resumido gerado e armazenado com a versão.
- D14: download sem justificativa, sempre auditado; D15: layout institucional;
  D16: somente backend, com aprovação visual antes do commit.
- D17: contatos de equipe e palestrantes internos no detalhado, snapshot 2;
  D18: apelido e espaço de foto sem foto; D19: sem capa.
- D20: máximo de 10 dias por geração, excedente retorna 400 sem efeitos.
- D21: geração lê até três versões e recusa mais de duas com 409; lista exibe
  até duas. PDFs têm limite de 10 MiB. Tempo de renderização e downloads
  simultâneos não têm limite neste pacote.
- D22: medição com dados fictícios: caso típico 6 s no resumido e 9 s no
  detalhado; caso máximo nos limites D10 58 s e 98 s, respectivamente. Aceito
  sem mudança de código; o tempo limite da requisição fica pendente para a
  preparação de produção.
  Medição final informada após ajuste de cabeçalho: típico 10,5 s e 12,2 s;
  máximo 59 s e 102 s, respectivamente. O resumido típico superou o critério
  de 10 s; o humano aceitou junto à pendência de produção. Causa não investigada.

Decisões D30–D39 de 2026-12-11 e escopo GE-5c3a estão registrados na
[especificação](../domain/ENCOUNTER_QUADRANTE.md#saúde-protegida-ge-5c3a).
GE-5c3a implementa armazenamento protegido, grupo e função de permissão;
GE-5c3b acrescenta PDF com saúde, motivo e auditoria por API; uso operacional
permanece pendente.
GE-5c3c **concluído e publicado** (`d07a18e`, informado) implementa a capability `acessar_saude_quadrante`, diálogo com os
motivos `cuidado_encontro`, `preparacao_encontro`, `emergencia` e
`suporte_tecnico`, e GET BFF `quadrante-versoes/{id}/pdf/detalhado-saude/`
com um único parâmetro `motivo`. Aprovação visual D44 informada no [Handoff](../HANDOFF.md#atualização-de-2026-12-12-pós-d44);
D45 encaminha defeitos de layout a GE-5c3d.
Sem chave não se gera versão; não há rotação de chave nesta versão e versões
anteriores não têm saúde. D-GE5A-11 e prazo de backup seguem pendentes.

## Gates

- **Desenvolvimento:** antes da projeção, conferir confirmação e estados,
  aplicação do contato de emergência e data de início; aplicar L-14 homologada.
  O modelo de cores foi implementado em GE-5b. G3-P1 foi resolvido no backend
  por GE-3B, com ressalvas: permanecem pendentes a nova homologação funcional
  e a disponibilização operacional. A allowlist, o limite de L-11, o catálogo
  de motivos e a decisão sobre superuser foram resolvidos por D30, D33, D35 e
  D36, respectivamente. O catálogo real de equipes e funções não
  bloqueia o desenvolvimento e é exigido antes da homologação operacional.
  Nenhuma dessas decisões autoriza execução.
- **Homologação:** dados canônicos fictícios nas três fases, catálogo real de
  equipes e funções para homologação operacional, layout dos PDFs e aceite
  humano por cenário; resolver G3-P1 e registrar cenários G3-P4/P5.
- **Disponibilização operacional:** validação institucional e jurídica de
  D-GE5A-11, prazo de backup e política geral, catálogo real, layout e
  homologação; G3-P1..P5, incluindo build de produção e isolamento, devem
  ser tratados. G3-P6 e G3-P7 e demais pendências históricas permanecem
  registradas. Esses gates não impedem desenvolvimento autorizado com dados
  fictícios quando seus próprios pré-requisitos estiverem atendidos.

## Critérios de aceite vigentes (Q-P13)

- CA-01: grupos por cores configuráveis por edição, distribuição manual e
  independência dos demais agrupamentos; grupos numerados do Pré-Encontro e
  grupos pós-Encontro fora do Quadrante (D-GE5A-07).
- CA-02: encontristas conforme D-GE5A-05, equipes, funções, coordenações e
  palestrantes internos e externos, com estados conforme L-14.
- CA-03: geração manual, snapshots imutáveis, retenção atual e anterior e
  consulta das versões disponíveis.
- CA-04: PDFs resumido e detalhado, campos autorizados e espaços de anotação
  em papel; retenção e geração conforme D-GE5A-10 e 12.
- CA-05: permissões homologadas, auditoria, proteção dos dados pessoais e
  sensíveis e validação das permissões no backend.
- CA-06: testes automatizados, validação PostgreSQL, revisão independente de
  QA e ausência de defeitos bloqueantes.
- CA-07: validação visual e funcional humana, conferência dos dois PDFs e
  aprovação expressa, abrangendo antes, durante e depois (D-GE5A-14).

Esses critérios registram requisitos de aceite, não evidência de execução integral. Fontes e
histórico detalhado constam dos registros GE-5a fora do repositório. Veja a
[especificação](../domain/ENCOUNTER_QUADRANTE.md) e a
[ADR-002](../decisions/ADR-002-quadrante-snapshots-saude.md).
