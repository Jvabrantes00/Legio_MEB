# Pendências técnicas para ARCH — inventário de encaminhamento

[[00-Homologacao-visual]] · [[05-Roadmap-e-handoff]]

Triagem por tema a partir do relatório consolidado §7 e relatórios individuais §6, complementada pelas decisões vigentes. Não é backlog executável e não autoriza DEV. Preservar o backlog de 95 itens da base e cruzar sem eliminar registros. Distinguir (a) regra já homologada mas ainda não implementada, (b) dúvida de arquitetura, (c) decisão humana faltante, (d) evidência a confirmar, (e) escopo futuro. A alegação de comportamento atual do código deve ser revalidada no baseline real. Não transformar tudo em nova rodada de design.

| Grupo | Itens a reconciliar | Referências principais |
|---|---|---|
| Identidade e sessão | Contas individuais; formato de usuário; 403; rate limit; expiração/saída/redirecionamento; recuperação e MFA antes de produção; criação/edição/revogação de contas; múltiplos vínculos; contexto ativo; consulta Diretoria sem herança; Suporte auditado com entrada/saída; sessão longa no Pré; capabilities por endpoint/campo; permissões iguais no mobile. | ROD-01–03, 03.1, 24; Login e Início |
| Privacidade | Saúde por autorização específica, quando motivo e quais motivos; CPF/RG mascarados e revelação auditada; não enviar dado sem autorização, inclusive na edição; aviso duplicado sem enumeração; auditoria sem conteúdo sensível; preservar políticas próprias do Quadrante. | ROD-08, 16, 18.2; Alpinistas |
| Alpinistas | Exclusão controlada e vínculos/cascata/retenção; inativação e motivo; campos faltantes; destino histórico de Confirmado; histórico formativo sem Pessoa; foto/câmera; filtro/ordenação/paginação servidor; carga mobile; consulta rápida por perfil e contrato; permissões por coluna. | CAT-17,19; ROD-04,15–18; Alpinistas |
| Encontros — participação e Pré | Idade no início, conferir divergência da regra atual; autorização excepcional separada de decisão de vaga, autoria/retirada/motivo; origem; busca unificada e conferência cadastral; salvar dados faltantes; grupo 1–6 sem presença; nenhum lote nesta entrega; seis indicadores; Acampamento sem Pré; critérios e lifecycle; sessão no atendimento. | ROD-05,07–12; Encontros |
| Encontros — Equipe e Formação | Propostas MME pessoa a pessoa, aproveitamento sem automatismos; situação de análise; convite/contato manual, resposta/sessão/realização independentes; contagens de palestras vs pessoas; presença; alocação canônica e status. | ROD-06,10; Encontros |
| Quadrante e Fotos | Nome/cor e unicidade de grupos; política da geração manual, snapshot imutável, retenção atual + anterior, saúde separada; permissões/auditoria e justificativa de Suporte; PDFs intactos; FotoEncontro por etapa, sem classificação, manutenção da etapa na substituição, limites, falha parcial e mídia protegida; revisão/álbuns futuros. | ROD-13–14.3,16; CAT-14; GE5a |
| Início | Agregados semanais, fora da faixa, inventário por Encontro (futuro conforme escopo), violeiros, convites; fonte única; etapa com inscrições abertas; saudação; métricas de contas; consulta por pasta; sem tarefas e equivalentes. | ROD-20–22, 03.1; Início |
| Calendário | Deep link autorizado, ordem Preparação→Pré→Dias→Pós; Acampamento sem Pré; confirmação adiar/cancelar; dias travados/leitura; dirty/contagem; autoria pessoa/pasta; filtros futuros; PDF mobile protegido; BUG-CAL-01 separado. | ROD-07,09,19; CAT-15; Calendário |
| Inscrição pública | R3C: estado civil, menor/idade, responsável ESPPA, parentesco, CEP/máscaras, consentimento, erros, antiabuso/Captcha, respostas de saúde sem pré-marcação; revisão, envio, edição/cancelamento por mecanismo a decidir; não criar automaticamente Pessoa/Alpinista, nem portal. | ROD-23; R3C; relatório consolidado §9 |
| Design system | Contraste cinza, tokens pressed/hover, verde e etiquetas, título de folha, responsividade, foco e teclado, ilustração provisória; padrões compartilhados; checar símbolo/SVG e ícones. | Baseline visual; ROD-25; relatório consolidado §§2–3 |
| Gates anteriores | GE-8 ressalvas, catálogo real, homologações específicas de tipos/fluxos, produção (privacidade/menores, segurança, backup/retenção e restauração, chaves), migração histórica separada. | Base 12/12, Handoff, roadmap |

## Entrega esperada na etapa técnica (a autorizar depois)

Inventário verificável por arquivo/contrato, matriz decisão → evidência → lacuna → pacote → critérios de aceite, dependências, riscos, plano de testes e rollback, separação visual/funcional/corretiva/estrutural, perguntas humanas apenas para pontos realmente abertos. QA independente antes de autorização de execução. Não inferir que os indicadores, regras ou estados do protótipo já existem. Não usar este inventário para abrir tarefas DEV agora.

Fontes integrais em `Fontes/`, incluindo divergências anteriores, para rastreabilidade dos detalhes não repetidos nesta triagem.
