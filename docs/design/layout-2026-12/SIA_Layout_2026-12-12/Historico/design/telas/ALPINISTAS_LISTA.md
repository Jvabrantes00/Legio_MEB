# Alpinistas — lista

**Estado do desenho:** Proposta, aguardando ajustes.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Consultar cadastros com filtros, paginação e acesso à ficha adequada ao papel.

## Quem vê
Papéis reconhecidos: summary; Fichas, Diretoria, Suporte e superuser: full e gestão. MME tem música/histórico violeiro; Formação histórico formativo; Comunicação gestão de foto. Usar contratos e permissões por operação; não mostrar full por design.

## Referências
- [[../IDENTIDADE_VISUAL]] — Alpinistas — Lista e Painéis e estados.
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
| [Existe] | Total, Novo Alpinista autorizado, busca servidor, anterior/próxima | AlpinistaQueryPolicy; paginação | Médio: dados, navegação ou operação | Nenhuma regra nova; validar visual |
| [Backend] | Filtros situação, música, formação e ordenação no servidor | Hoje situação/ordem na página carregada segundo especificação; parâmetros permitidos | Médio: dados, navegação ou operação | Autorizar ligação/contrato e testes |
| [Proposta] | Colunas novas: Caminho no Movimento, chips, linha inteira abre ficha, números de página | Contrato full; summary reduzido; não inferir histórico | Médio: dados, navegação ou operação | Validar desenho e fonte |
| [Proposta] | Retirar Confirmado do seletor de situação | Alpinista.Status ainda aceita confirmado; destino dos registros não definido | Alto: autorização, integridade ou privacidade | Decidir mapeamento dos registros antes da remoção |
| [Existe] | Lista summary com campos autorizados e restrições de busca por papel | summary/full; evitar email e situação indevidos | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |

## Estados
[Existe] carregando, sem resultado e erro em texto; [Proposta] esqueletos, limpar busca, ver todas situações e manter filtros; sem autorização não consultar full.

## Celular
[Proposta] chips roláveis, lista compacta, Carregar mais 20, Novo flutuante; folha de filtros [Backend] para opções permitidas.

## Perguntas em aberto
Quais opções de ordenação são suportadas em cada papel? Destino de confirmado? Validar colunas e ações no summary.
