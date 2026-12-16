# Roadmap e planejamento preliminar

Aprovado em ROD-DL-26 A; implementação incremental em ROD-DL-25 B. Nenhuma execução autorizada.

| Etapa | Situação | Escopo |
|---|---|---|
| 01 GE-1 a GE-8 | Encerrada com ressalvas | Base de Encontros e Quadrante; evidências Handoff |
| 02 Consolidação documental | Em andamento | Obsidian, AUT-LEDGER, decisões, cobertura, saneamento |
| 03 Layout definitivo | Não iniciada | Planejamento ARCH, identidade e pacotes incrementais |
| 04 Refinamento canônico | Futuro | Escalada, ESPPA, AVC, Acampamento; retirada operacional planejada do legado sem perda histórica |
| 05 Estabilização | Futuro | Regressão, homologação, segurança, backups, privacidade, preparação operacional |
| 06 Migração histórica | Futuro; base não recebida | Inventário, mapeamento, limpeza, ETL, ensaio isolado, reconciliação, rollback/cutover |
| 07 Eventos | Futuro | Requisitos e desenvolvimento após migração |
| 08 Expansão | Futuro | Secretaria, Liturgia, Ação Social; prioridades específicas ainda abertas |

## Proposta para ARCH — não é ordem de execução

| Pacote candidato | Dependências | Gate mínimo |
|---|---|---|
| P00 documental | Resolver cobertura CAT/ROD e conferir ledger | QA documental, humano aprova versão e destino |
| P01 fundação visual | ADR-003, tokens, símbolo, ícones, estados, acessibilidade | Comparação visual e regressão, sem alterar regras |
| P02 identidade/contexto | P01 quando UI; ROD 01–03, 07–08, 24, ADR próprio | Threat model, matriz endpoint/campo, revogação, auditoria, testes 401/403 e cross-pasta |
| P03 Início | P02, fontes de indicadores 05/06/10/12/21 | Contratos reais; mostrar apenas disponível; testes de agregação |
| P04 Alpinistas | P02, 04/15–18; CAT-17/19 | Privacy, integridade, filtro global, histórico, exclusão auditada se aprovada |
| P05 Encontros | P02, canônico, 05–14/22; CAT-15 | Dividir por submódulo e backend/UI; testes de lifecycle, grupos, permissão, PDF e mídia |
| P06 Calendário | P01/02, 07/09/19 | D.6 sem regressão, deep link autorizado; BUG-CAL-01 separado |
| P07 Inscrição pública | P01, 23, R3C | Sem regressão de payload, trivalência, menores, antiabuso e privacidade |
| P08 Integrada | Pacotes homologados | Regressão e cenários humanos, incluindo exceções e negativos |

ARCH deve propor DAG/dependências e reordenar se tecnicamente necessário (ex.: indicadores dependem de domínios ainda não entregues; não inventar dados). Pacotes acima são sugestões, não decisões de execução. Separar alterações visuais, funcionais, corretivas e estruturais. Cada pacote exige tarefa/escopo/CA, baseline, plano de rollback, DEV autorizado, QA independente, relatório e aprovação humana antes de commit/push ou avanço. Preservar testes existentes; não relaxar testes para passar.

## Evidência de GE-8 (Handoff 12/12/2026)

Baseline reportado 35831c6, dados fictícios: SQLite 1204 testes / 76 pulados, PostgreSQL descartável 1204 / 3 pulados, sem falhas; combinado cobertura reportada de todos os testes; frontend 659 em 45 arquivos, tipos OK, lint 0 erros/2 avisos anteriores, build de produção reportado aprovado. Humano reportou roteiro OK sem evidências granulares; ARCH/QA não viram telas/PDFs. Não executar novamente neste trabalho. Não homologados pela tela: lifecycle, resolução cadastral, convite/confirmação/resultado de participação, consulta auditoria. Fora do aceite: BUG-CAL-01, AVC, Acampamento, campanha/entrega de convites e layout. Gates de produção em [[03-Backlog-e-pendencias]].
