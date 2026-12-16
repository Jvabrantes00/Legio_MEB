# Encontro — Fotos

**Estado do desenho:** Proposta; galeria backend.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Concentrar operações de foto do Encontro e atalho para foto de perfil no Pré-Encontro.

## Quem vê
Comunicação, Diretoria e Suporte (superuser técnico) possuem galeria; Fichas não recebe acesso a galeria. Foto de perfil possui autorização distinta.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Fotos.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `backend/core/views.py (galeria do Encontro)`.
- `backend/core/urls.py`.
- `frontend/src/components/PreEncounterCheckin.tsx`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Atalho funcional para foto do perfil no Pré-Encontro | Media protegida e capabilities de foto | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Listar, adicionar, substituir e remover fotos na galeria | API galeria; validar BFF e acesso de mídia | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | Aba Fotos e UI arrastar/selecionar; remoção em lote não comprovada | Workspace não tem aba Fotos; lote precisa contrato próprio ou decisão | Alto: autorização, integridade ou privacidade | Definir lote e confirmação |
| [Proposta] | Agrupar por dia da foto | Necessita dado dia persistido; não inferir pela data do upload | Alto: autorização, integridade ou privacidade | Homologar proposta e pacote próprio |

## Estados
[Proposta] carregando, vazio, erro, acesso negado e só consulta para nova aba; nenhuma URL pública. Não inventar álbum/revisão/publicação.

## Celular
Não especificado.

## Perguntas em aberto
Agrupar por dia como modelar? Remoção em lote? BFF existente? Aprovar acesso de Fichas permanece negado?
