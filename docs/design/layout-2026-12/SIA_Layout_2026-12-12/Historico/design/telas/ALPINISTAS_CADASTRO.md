# Alpinistas — cadastro

**Estado do desenho:** Proposta.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Criar/editar cadastro com validação e seções; novo começa Pendente.

## Quem vê
Fichas, Diretoria, Suporte e superuser gerenciam; foto e música têm políticas separadas. Não usar formulário full para outros papéis.

## Referências
- [[../IDENTIDADE_VISUAL]] — Alpinistas — Cadastro.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/(painel)/alpinistas/page.tsx`.
- `frontend/src/components/AlpinistaSummaryPanel.tsx`.
- `frontend/src/lib/sia-profile-contracts.ts`.
- `frontend/src/lib/sia-capabilities.ts`.
- `backend/core/models.py (Alpinista.Status)`.
- `backend/core/permissions.py (AlpinistaQueryPolicy)`.
- `backend/core/serializers.py e views.py`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Novo e editar em janela, campos atuais e recusa CPF/email duplicado | Serializer; obrigatoriedade email/telefone; CPF opcional normalizado | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Página com índice lateral e rodapé fixo Cancelar/Salvar | Rota, navegação, não mudar payload | Médio: dados, navegação ou operação | Validar desenho |
| [Existe] | Identificação, contato, filiação, sacramentos tri-state, grupo texto livre, como conheceu e situação na edição | Contrato existente; grupo pós-Encontro pendente | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Backend] | Música Violeiro/Canta e operações de foto fora do formulário atual | Endpoints especializados; não ampliar role | Alto: autorização, integridade ou privacidade | Autorizar ligação/contrato e testes |
| [Proposta] | Erro por campo/topo; email duplicado mostra de quem e link Abrir cadastro | Mapeamento de erros; divulgação de identidade exige decisão | Alto: autorização, integridade ou privacidade | Validar proteção contra exposição/enumeração |
| [Proposta] | Remover Confirmado; cuidado protegido com apresentação nova | Status e dados sensíveis; divergências | Alto: autorização, integridade ou privacidade | Resolver registros confirmado e política de cuidado |

## Estados
[Existe] validação e alertas; [Proposta] erros inline, foco, salvando/erro mantendo dados e sem permissão conforme contrato; não criar estado novo de cadastro.

## Celular
Não informado desenho específico completo do cadastro móvel; manter alvos 44px e validar antes de desenhar.

## Perguntas em aberto
Comportamento de email duplicado pode expor pessoa? Campos e ordem exatos? Confirmação de status e efeito da exclusão?
