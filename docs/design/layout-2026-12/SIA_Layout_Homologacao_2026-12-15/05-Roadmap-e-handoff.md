# Roadmap e handoff — após homologação visual

[[00-Homologacao-visual]] · [[04-Pendencias-ARCH]]

ROD-DL-25 B (incremental) e ROD-DL-26 A (roadmap) permanecem. O DEC-005 do vault é citado pelo Claude como homologado em 12/12; fonte direta do vault ainda precisa de conferência. A presente organização separa design homologado de implementação não iniciada, sem reordenar o roadmap de produto.

| Etapa | Estado |
|---|---|
| GE-1 a GE-8 | Encerrada com ressalvas anteriores (não rehomologada aqui) |
| Consolidação inicial e decisões de layout | Rodada e cinco complementares aprovadas |
| Design definitivo | Homologado visualmente em 15/12 |
| Consolidação final da documentação | Em andamento; adendo pronto, vault/ledger/repo pendentes |
| Planejamento técnico do layout | Próxima frente após gate documental e autorização |
| Implementação incremental do layout | NÃO AUTORIZADA |
| Refinamento canônico | Futuro: Escalada, ESPPA, AVC, Acampamento; retirar opções legadas operacionais sem apagar história |
| Estabilização | Futuro: regressão, segurança, privacidade, backup/restore, prontidão operacional |
| Migração histórica | Futuro: inventário, mapeamento, limpeza, ensaios, reconciliação, rollback/cutover; estado da base legada a verificar |
| Gestão de Eventos | Após migração |
| Expansão | Secretaria, Liturgia, Ação Social e demais; prioridade específica a definir |

Pacotes candidatos do documento 05 da base: P00 documental, P01 fundações visuais, P02 identidade/contexto, P03 Início, P04 Alpinistas, P05 Encontros, P06 Calendário, P07 inscrição pública, P08 homologação integrada. São sugestões, não ordem de execução aprovada. ARCH proporá DAG e subdivisão quando autorizado; QA revisará independentemente, humano aprovará escopo antes de DEV. Cada pacote deve preservar testes e ter critérios, evidências, rollback e autorização de operações de publicação conforme governança.

## Gate imediatamente seguinte

Importar adendo sem sobrescrever notas; conferir AUT-LEDGER e versões oficiais; propor atualização documental rastreável, registrar homologação e retificações, obter parecer QA documental e aprovação humana antes de qualquer publicação. Não iniciar planejamento de implementação automaticamente nem autorizar DEV, migrations, commits/push/merge/deploy. Nenhuma alteração de banco ou aplicação nesta frente.
