# GE-5 — Plano do Quadrante

GE-5a foi homologado; GE-5b implementou grupos por cores. Snapshots, PDFs e
demais capacidades do Quadrante estão **NÃO IMPLEMENTADOS**.
Este plano registra sequência recomendada e gates, sem autorizar pacotes
futuros. Um escritor por vez; paralelismo exige autorização específica e não
permite dois escritores simultâneos.

## Sequência proposta

1. DOC-Q: formalização das decisões no repositório.
2. DADOS-CAN: opcional, dados canônicos fictícios nas três fases; escrita em
   banco exige autorização específica.
3. GE-4: interface de Formação, sessões e palestrantes.
4. GE-3B: restrição de status no backend, antes de GE-5c (G3-P1).
5. GE-2C: **proposto, aguardando decisão humana**; atributo explícito de
   coordenação, catálogo e migration expansiva. Pode ser fundido ao GE-5c
   mediante decisão humana.
6. GE-5b: **concluído e publicado**, conforme informado; grupos por cores configuráveis, com atribuição manual; preserva o
   fluxo próprio dos grupos numerados do Pré-Encontro, fora do Quadrante.
7. GE-5c: **próximo, não iniciado nem autorizado**; backend, projeção, snapshots, retenção, autorizações, auditoria e
   PDFs. Depende das decisões e pré-requisitos dos itens anteriores aplicáveis.
8. GE-6: interface, histórico, downloads, justificativas e layout dos PDFs.
9. GE-8: fechamento, homologação nas três fases, regressão PostgreSQL, build
   de produção e tratamento histórico com trilha.

GE-7 relativo à MME está adiado, não cancelado, e não é dependência da
primeira versão (D-GE5A-13). Cada pacote requer autorização própria.

## Gates

- **Desenvolvimento:** antes da projeção, conferir confirmação e estados,
  origem do contato de emergência e data de início; aplicar L-14 homologada.
  O modelo de cores foi implementado em GE-5b; antes de GE-5c, resolver G3-P1, atributo e catálogo de
  coordenação e allowlist de L-11. A policy de saúde depende de catálogo de
  motivos e decisão sobre superuser. O limite de 300 caracteres de L-11
  continua pendente de confirmação. Nenhuma dessas decisões autoriza execução.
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
