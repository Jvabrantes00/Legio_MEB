# layout-2026-12 — proveniência do layout definitivo

Esta pasta guarda, **sem alteração de bytes**, os dois pacotes documentais que sustentam as decisões do layout definitivo do SIA 2.0:

| Pasta | Conteúdo | Verificação |
|---|---|---|
| `SIA_Layout_2026-12-12/` | Pacote original da rodada de 12/12/2026: 32 decisões elementares (ROD-DL), cobertura, backlog de 95 itens, matriz, roadmap e histórico (inclui `Historico/design/`) | `cd SIA_Layout_2026-12-12 && sha256sum -c SHA256SUMS.txt` → 56 OK |
| `SIA_Layout_Homologacao_2026-12-15/` | Adendo de homologação visual de 15/12/2026: baseline, decisões complementares e retificações, pendências e 13 relatórios do Claude Design em `Fontes/` | `cd SIA_Layout_Homologacao_2026-12-15 && sha256sum -c SHA256SUMS.txt` → 21 OK |

## Como usar

- A fonte oficial das decisões do layout é o registro [LAYOUT_HOMOLOGACAO_2026-12-15](../LAYOUT_HOMOLOGACAO_2026-12-15.md). Esta pasta é evidência histórica e de proveniência.
- **Não edite** os arquivos desta pasta. Correções, retificações e esclarecimentos entram no registro oficial, nunca nos pacotes.
- Os documentos históricos não substituem as decisões vigentes. Em conflito, valem a decisão humana homologada e as retificações explícitas registradas no registro oficial.
- CAT-DL (catálogo original) e ROD-DL (rodada de 12/12/2026) são identificadores distintos.
- Os links `[[...]]` e as referências relativas dos pacotes foram mantidos como no original e podem não resolver neste repositório.
- A implementação do layout não está autorizada; nada nesta pasta autoriza implementação.

## Organização das fontes de informação do projeto

- Obsidian: memória, discussões, histórico e evolução do projeto.
- Git (este repositório): documentação oficial e evidências históricas versionadas.
- AUT-LEDGER: rastreabilidade operacional.
- Claude Design: referência visual homologada (canvases).
