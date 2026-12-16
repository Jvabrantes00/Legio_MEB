# Encontro — Quadrante

**Estado do desenho:** Proposta; mover grupos por cor é direção de design registrada.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Consultar, gerar e baixar versões, organizar grupos por cor dos três dias sem editar snapshots.

## Quem vê
Fichas, Diretoria, Suporte e superuser; Diretoria consulta. Fichas gera, Suporte/superuser justificam quando não Fichas. Saúde requer grupo adicional para Fichas/Diretoria ou admin geral e motivo padronizado; CG não recebe acesso.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Quadrante; Painéis e estados.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `frontend/src/components/encounter-quadrante/EncounterQuadranteSection.tsx`.
- `frontend/src/components/encounter-color-groups/EncounterColorGroupsSection.tsx`.
- `docs/domain/ENCOUNTER_QUADRANTE.md`.
- `docs/decisions/ADR-002-quadrante-snapshots-saude.md`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Proposta] | Cards O que entra no Quadrante com contagens por domínio | Resumo/origens; sem prontidão percentual | Médio: dados, navegação ou operação | Definir fontes e minimização |
| [Existe] | Gestão de grupos por cor: criar/editar/remover, atribuir/trocar/retirar; atualmente em Equipe | Capabilities acessar/gerenciar_grupos_cores; Escalada/ESPPA canônicos | Alto: autorização, integridade ou privacidade | Mover só apresentação; manter permissões específicas |
| [Proposta] | Colunas por cor, Sem grupo e ações no Quadrante | Relocação visual; não criar nova API de grupo | Médio: dados, navegação ou operação | Validar desenho e visibilidade |
| [Existe] | Histórico atual/anterior, gerar, confirmação retenção, PDFs resumido/detalhado/saúde | Snapshots imutáveis, armazenar só resumido; API auditada | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Existe] | Diálogo saúde sem pré-seleção, motivos padronizados, confidencialidade; justificativa geração quando exigida | acessar_saude_quadrante; motivo e auditoria | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Existe] | Gerando botão travado e resultado desconhecido: consultar histórico; 120 s e nova consulta sem versão | D26/D28; não simular progresso | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |

## Estados
[Existe] vazio, carregamento, erro, 403, legado 409, tipo/status, retenção e geração bloqueada; [Proposta] apresentação. Não alterar PDFs nem expor snapshot/saúde na tela.

## Celular
Não especificado.

## Perguntas em aberto
Como preservar capabilities de grupos após mudança de aba? Fonte de contagens? Aprovar desenho; pendência Suporte escreve grupos sem justificativa documentada, não corrigir aqui.
