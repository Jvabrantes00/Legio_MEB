# ADR-003 — Identidade visual e layout definitivo

- Status: aceita para as decisões globais; telas específicas seguem em
  especificação incremental
- Data: 12 de dezembro de 2026 (decisões tomadas entre 10 e 12/12/2026)
- Etapa: "Adoção do layout definitivo". É o item 2 da sequência registrada em
  [[../HANDOFF#atualização-de-2026-12-12-roadmap|Handoff — roadmap]]; o
  relatório funcional do GE-8 lista a mesma etapa como item 3, depois da
  consolidação da memória institucional no Obsidian. A ordem entre as duas
  listas deve ser confirmada pelo humano; este ADR não a altera.

## Contexto

O frontend convive com duas identidades. O Calendário Institucional usa a
paleta aprovada na D.6D, com tokens escopados em `.institutional-calendar`. O
restante do sistema mantém o tema anterior: `escalada.azul #0071BC`,
`escalada.vermelho #ED1C24`, sidebar azul sólida "SIA.MEB" e ícones genéricos
de `lucide-react`. A D.6 registrou como fora de escopo a "aplicação antecipada
de nova paleta".

O humano definiu, em sessão de design paralela ao desenvolvimento, a
identidade visual definitiva do SIA 2.0. As decisões abaixo foram aprovadas por
ele, conforme informado.

## Decisão

1. **Uma identidade única.** A linguagem aprovada no Calendário passa a valer
   para o sistema inteiro. O tema anterior está aposentado e não deve ser
   reintroduzido em telas novas. Fica superada a restrição da D.6 sobre a
   paleta.
2. **Paleta.** Navy `#001C38` para estrutura e texto, azul `#005EE9` só para
   ação, vermelho `#FD1E2E` só para erro, exclusão e alerta forte, e
   superfícies `#FFFFFF`, `#F6FAFD`, `#EAF1F7` e `#DCE4EC`. Derivadas aprovadas:
   texto secundário `#4A5B6E`, sucesso `#0E7A4D` e atenção `#A85600`.
3. **Tipografia.** Plus Jakarta Sans em títulos e números, Inter no texto.
4. **Navegação.** Alternativa A: faixa navy fina com o próximo Encontro e
   barra superior branca com Início, Alpinistas, Encontros e Calendário. A
   sidebar lateral é aposentada. No celular, barra inferior com os 4 módulos.
5. **Símbolo.** O oficial é o símbolo do pé nas cores originais, com fundo
   transparente fora do círculo. O negativo fica reservado para o futuro tema
   escuro. A recoloração com a paleta nova foi descartada.
6. **Ícones próprios.** Uma família própria do SIA (v1) substitui os ícones
   genéricos na navegação e nas áreas. Regras e geometria estão na
   especificação.
7. **Pasta primeiro.** A interface é organizada pela pasta que está usando o
   sistema. O Início mostra primeiro o trabalho da pasta.
8. **Superfície pública.** A ficha de inscrição é visualmente isolada da área
   logada, sem menu, com tom acolhedor.

A especificação completa, com tokens, componentes, geometria dos ícones e o
estado de cada tela, está em
[[../design/IDENTIDADE_VISUAL|Identidade visual — especificação]].

## Limites

- Este ADR não autoriza pacote de implementação. A adoção no código segue o
  roadmap, de forma incremental e preservando as funcionalidades homologadas
  no GE-8.
- Decisões de interface sobre o que cada pasta vê não alteram a autorização
  implementada. [[../AUTHORIZATION_MATRIX]] continua sendo a referência do que
  existe. Onde a especificação diverge da matriz, como no acesso único por
  pasta e no "agir como pasta" do Suporte, a mudança exige decisão de
  arquitetura e pacote próprios.
- Os tokens do Calendário (`.institutional-calendar`) e os PDFs da D.6
  permanecem válidos. Os PDFs continuam usando o símbolo oficial em
  `backend/core/static/core/branding/logo-escalada.svg`.

## Consequências

- `frontend/tailwind.config.ts`, `Sidebar.tsx`, layout do painel e ícones
  precisarão migrar para os novos tokens e componentes quando houver pacote.
- Os SVGs limpos do símbolo (cor, monocromático e negativo) ainda não estão no
  repositório.

> Errata de 2026-12-15: os três SVGs do símbolo (cor, mono navy e negativo)
> foram adicionados ao repositório, em `frontend/public/brand/`, pelo commit
> `c99eaed` (12/12/2026), posterior ao registro original deste ADR. A frase
> acima é preservada como histórico. A existência dos arquivos não comprova
> a integração no frontend.
- Telas ainda sem especificação não devem ser redesenhadas por inferência: a
  lista de telas e o estado de cada uma ficam na especificação.

## Nota de status (2026-12-15)

A identidade visual definida neste ADR foi homologada visualmente pelo humano
em 15/12/2026, no conjunto dos seis canvases do Claude Design (ver
[Layout — homologação e decisões](../design/LAYOUT_HOMOLOGACAO_2026-12-15.md)).
Esta nota não altera a decisão e não autoriza implementação.

- Onde a seção "Limites" trata o acesso único por pasta e o "agir como pasta" do
  Suporte como divergências em aberto, vigoram as decisões ROD-DL-01 (contas
  individuais, com a pasta como espaço de trabalho compartilhado), ROD-DL-02
  (atuação contextual do Suporte, com identidade real preservada e auditoria),
  ROD-DL-03 e ROD-DL-03.1 (alternância entre vínculos autorizados; Diretoria
  com consulta por pasta sem herdar permissões). Elas continuam sem
  implementação e dependem de decisão de arquitetura e de pacote próprios.
- A ressalva sobre a ordem do roadmap (item 2 ou item 3) foi superada pela
  ordem vigente homologada pelo humano, registrada em [Handoff](../HANDOFF.md)
  (atualização de 2026-12-15).
- Os documentos históricos preservados não substituem as decisões vigentes.
