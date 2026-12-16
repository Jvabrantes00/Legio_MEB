# Conferência de cobertura — catálogo original x rodada homologada

## Resultado

O catálogo original foi localizado nos arquivos históricos anexados, não no commit remoto. A rodada usou os mesmos números para assuntos diferentes a partir de DL-15 (com coincidências em DL-18, DL-20 e DL-26). Não sobrescrever IDs antigos, nem declarar todas as divergências encerradas. Usar prefixos **CAT** (catálogo original) e **ROD** (decisões nesta conversa). Os arquivos históricos são cópias preservadas; não são a especificação vigente.

A cobertura abaixo é temática e documental, não um teste de implementação. “Direção aprovada” indica uma decisão de produto suficiente para orientar análise, não resolução integral de dependências ou aceitação técnica.

| CAT original | ROD correspondente | Classificação | Resultado / lacuna |
|---|---|---|---|
| CAT-DL-01 | ROD-DL-01 | Direção aprovada | Substituir proposta de acesso compartilhado por identidade individual; detalhes técnicos em aberto. |
| CAT-DL-02 | ROD-DL-02, 03 | Direção aprovada | Atuação contextual do Suporte aprovada; seletor de consulta da Diretoria e escopo efetivo não totalmente especificados. |
| CAT-DL-03 | ROD-DL-03, 08, 21 | Direção aprovada | Matriz de operações, contexto e fontes precisam de reconciliação; MME não ganha leitura geral. |
| CAT-DL-04 | ROD-DL-04 | Direção aprovada | Não converter históricos automaticamente; destino efetivo dos registros Confirmado fica na migração. |
| CAT-DL-05 | ROD-DL-05 | Direção aprovada | Separação e referência de idade aprovadas; regra de vaga, exceção e transições a detalhar. |
| CAT-DL-06 | ROD-DL-06 | Direção aprovada | Indicação preferencial sem efeito oficial automático. |
| CAT-DL-07 | ROD-DL-07 | Direção aprovada | Restrição de criação em todos os canais; manter demais operações independentes. |
| CAT-DL-08 | ROD-DL-08, 16 | Direção aprovada | Matriz de áreas não substitui autorização por operação/campo. |
| CAT-DL-09 | ROD-DL-09 | Direção aprovada | AVC exige validação específica, Acampamento não tem Pré. |
| CAT-DL-10 | ROD-DL-10 | Direção aprovada | Convite manual; estados e métricas a especificar. |
| CAT-DL-11 | ROD-DL-11 | Direção aprovada | Grupos 1–6 manuais; elegibilidade e fase pendentes. |
| CAT-DL-12 | ROD-DL-12.1, 12.2, 12.3 | Direção aprovada | Busca, conferência, seis indicadores; contratos ainda não definidos. |
| CAT-DL-13 | ROD-DL-13 | Direção aprovada | Mover sem alterar política; divergência de justificativa do Suporte ainda pendente. |
| CAT-DL-14 | ROD-DL-14.1, 14.2, 14.3 | Parcial | Etapas, lote, galeria interna homologados. Revisão/álbuns internos (rascunho/publicado) não especificados; não confundir publicação interna com externa. |
| CAT-DL-15 | — | Pendente de decisão complementar | Histórico só finalizados já consta como aprovado na especificação; falta decidir como consultar adiados/cancelados sem perder acesso operacional autorizado. ROD-DL-15 é outro assunto. |
| CAT-DL-16 | ROD-DL-22 | Direção aprovada | Pendências automáticas na visão geral, sem tarefas manuais; Início continua sem esse bloco. |
| CAT-DL-17 | ROD-DL-15, 16, 17, 18.1, 18.3 | Parcial | Perfil, proteção, histórico e completude aprovados. Filtros/ordenação server-side, colunas, paginação e seção Agora ainda requerem conferência específica do desenho e contrato. |
| CAT-DL-18 | ROD-DL-18.2 | Direção aprovada | Link/titular só se autorizado, sem enumeração; validar política antes de implementar. |
| CAT-DL-19 | — | Pendente de decisão complementar | Diálogo e sugestão Inativo já aprovados visualmente; efeitos do DELETE nos vínculos não verificados; política de exclusão/arquivamento não homologada nesta rodada. ROD-DL-19 trata de Calendário. |
| CAT-DL-20 | ROD-DL-20 | Direção aprovada | Ambientes preparados; módulos específicos futuros; sem autorização para novas capacidades. |
| CAT-DL-21 | ROD-DL-01, 24 | Direção aprovada | Login individual, proteção e sessão; política técnica em aberto. |
| CAT-DL-22 | ROD-DL-19 | Direção aprovada | Deep link e ordem da agenda, D.6 preservada. |
| CAT-DL-23 | — | Pendente de saneamento documental | Assets SVG registrados no commit c99eaed; reconciliar referências antigas sem inferir integração no frontend. ROD-DL-23 trata de inscrição pública. |
| CAT-DL-24 | — | Pendente de saneamento documental | Conferir quadro final da especificação versus Handoff e aprovações posteriores. Não inferir homologação de todas as telas. ROD-DL-24 trata de login. |
| CAT-DL-25 | ROD-DL-23 | Direção aprovada | Manter R3C, tri-state e opção de não informar nos campos aplicáveis; etapas visuais restantes pendentes. |
| CAT-DL-26 | ROD-DL-26 | Direção aprovada | Obsidian como checkpoint antes do layout; migração e Eventos posteriormente. |

## Backlog anterior

O [[Historico/design/BACKLOG_LAYOUT]] permanece integralmente preservado (95 itens: 32 Existe, 13 Backend, 50 Proposta). Nenhum item é marcado implementado por causa da homologação. A matriz de correspondência por item em [[03-Backlog-e-pendencias]] é triagem preliminar, não backlog executável.

## Lacunas de fontes

O arquivo `IDENTIDADE_VISUAL.md` do commit de referência foi reaberto; os canvases privados originais do Claude não foram acessados. A matriz de autorização, ADR-003, Handoff, Project State, R3C e MME foram consultados. Não foi feita auditoria nova do código completo, testes, nem consulta ao AUT-LEDGER local. Texto literal de alternativas ROD-DL-01 a 03 não está integralmente disponível nesta conversa; preservar essa lacuna, solicitar fonte e não inventar.
