# Encontro — Pré-Encontro

**Estado do desenho:** Proposta desktop e celular Fichas/Comunicação; busca Quem chegou decidida.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Atendimento operacional, presença, conferência, foto e cuidado, separado de reuniões preparatórias e grupos por cor.

## Quem vê
Fichas/Diretoria/Suporte operações conforme policy; Coordenação Geral somente contexto permitido; Comunicação foto e projeção mínima sem cuidado, pagamento ou vaga. Cuidado: Fichas, Suporte, CG contextual e superuser; não Diretoria apenas por papel.

## Referências
- [[../IDENTIDADE_VISUAL]] — Encontros — Pré-Encontro; Painéis e estados.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/encontros/page.tsx`.
- `frontend/src/app/(painel)/encontros/[id]/page.tsx`.
- `frontend/src/components/EncounterWorkspace.tsx`.
- `frontend/src/lib/encounter-workspace-contract.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `docs/domain/ENCOUNTER_PARTICIPATION.md`.
- `docs/domain/INSTITUTIONAL_CALENDAR.md`.
- `frontend/src/components/PreEncounterCheckin.tsx`.
- `backend/core/models.py (PreEncontro, DecisaoVagaPreEncontro)`.
- `backend/core/permissions.py`.
- `backend/core/urls.py (pre-encontro)`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Data/horário/local, configurar, PDFs operacional e cuidado autorizados, três buscas e origens de atendimento | PreEncontro e policies | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Busca unificada Quem chegou? por nome/CPF/telefone/número, ação por estado e link avulso | Lookups existentes separados; minimizar exposição CPF | Alto: autorização, integridade ou privacidade | Definir contrato da busca e proteção |
| [Existe] | Presentes/esperados e aptos no resumo; tabela presença, origem, pagamento, aptidão, foto, cuidado | Capabilities por operação | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Contagens pagamento pendente, sem foto e cuidado a conferir; Dados conferidos | Agregados/critério de conferência novos | Médio: dados, navegação ou operação | Homologar proposta e pacote próprio |
| [Proposta] | Grupos 1–6 e Sem grupo, atribuição no painel | Não existem no backend; distintos dos grupos por cor | Alto: autorização, integridade ou privacidade | Pacote de domínio e regras de grupo |
| [Existe] | Regularização, pagamento Pendente/Pago/Isento, foto, ver/conferir cuidado, avulso e configuração inicial | Contratos; cuidado não é aprovação médica | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Aptidão só faixa; remover aguardando decisão; diálogo Não aprovar vaga | DecisaoVagaPreEncontro vigente; não confundir com aptidão | Alto: autorização, integridade ou privacidade | Decidir destino dos estados e exceções; diálogo visual separado |
| [Existe] | Comunicação: busca/foto protegida e associação ao perfil | Policy de foto; sem acesso a saúde/pagamento/vaga | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |

## Estados
[Existe] não configurado (form), avulso, regularização, erro/409, ausência de permissão; [Proposta] desenho e diálogo destrutivo. Sem aprovação médica ou remoção automática.

## Celular
[Proposta] Fichas: busca grande, link avulso, presentes, filtro Ainda não chegaram; painel tela cheia [Existe]. Comunicação: fotos com Sem foto/Com foto, câmera/arquivo e Usar no perfil [Existe] capacidade; validar desenho.

## Perguntas em aberto
Pré-Encontro AVC é alvo; verificar suporte real. Aptidão e decisão de vaga coexistem? Critério de dados conferidos? Grupos numerados: regras e permissões?
