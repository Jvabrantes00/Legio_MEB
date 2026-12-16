# AGENTS do repositório

Este arquivo é um mapa de escopo. Ele não substitui nem replica as instruções
dos `AGENTS.md`.

## `/AGENTS.md`

Aplica-se ao projeto inteiro. Contém as regras gerais do SIA/MEB, invariantes
de segurança e arquitetura, fluxo Git, validações e orientação de contexto.
Deve ser lido antes dos guias específicos aplicáveis.

## `/backend/AGENTS.md`

Aplica-se ao diretório `backend/`. Consulte-o para tarefas envolvendo Django,
DRF, models, migrations, services, permissions, dados, legado ou testes
backend.

## `/frontend/AGENTS.md`

Aplica-se ao diretório `frontend/`. Consulte-o para tarefas envolvendo
Next.js, React, BFF, autenticação no browser, contratos de apresentação, UI ou
testes frontend.

## Roteamento documental

Depois de aplicar os AGENTS pertinentes, use [[00_HOME]] para selecionar
somente a documentação necessária à tarefa atual.

Para Quadrante, com grupos por cores, versões, PDFs sem saúde e armazenamento
protegido, o PDF com saúde está disponível na API e na tela; aprovação visual informada (D44);
outras partes ainda não foram implementadas. Consulte
[domínio](domain/ENCOUNTER_QUADRANTE.md),
[plano GE-5](workplans/GE_5_QUADRANTE.md) e
[ADR-002](decisions/ADR-002-quadrante-snapshots-saude.md).

Para identidade visual e layout definitivo (homologado visualmente em
15/12/2026; implementação não autorizada), consulte o
[registro de decisões do layout](design/LAYOUT_HOMOLOGACAO_2026-12-15.md), o
[ADR-003](decisions/ADR-003-identidade-visual.md) e a
[especificação visual](design/IDENTIDADE_VISUAL.md). A proveniência dos
pacotes de 12/12 e 15/12/2026 está em
[layout-2026-12](design/layout-2026-12/README.md) (somente leitura).
