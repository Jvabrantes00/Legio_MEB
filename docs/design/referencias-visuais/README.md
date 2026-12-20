# SIA 2.0 — Referências visuais homologadas (15/12/2026)

Pacote de consulta para ARCH, DEV e QA, gerado em 16/12/2026 conforme a decisão IMP-L03, opção A (preservação mais completa possível). **Não é uma nova etapa de design:** nenhum canvas foi alterado para gerar este pacote.

## 1. Origem e versões

Os arquivos vêm dos seis canvases do Claude Design, nas versões homologadas no relatório consolidado de 15/12/2026 (`RELATORIO_FINALIZACAO_LAYOUT_2026-12-15.md`).

| Conjunto | Versão homologada | Versão no ar em 16/12 | Conteúdo |
|---|---|---|---|
| Login | `1797360011-d128` | `1797361135-eb9c` | Idêntico, arquivo a arquivo |
| Início | `1797360263-98e5` | `1797361106-c2bc` | Idêntico, arquivo a arquivo |
| Encontros | `1797360763-c1a3` | `1797361149-2987` | Idêntico, arquivo a arquivo |
| Alpinistas | `1797343750-55c3` | `1797361254-5b1a` | Idêntico, arquivo a arquivo |
| Calendário | `1797360765-fc20` | `1797360765-fc20` | É a própria versão |
| Visual definitivo | `1797360766-3ccb` | `1797360766-3ccb` | É a própria versão |

**Como foi conferido:**
- Quatro canvases tinham um número de versão mais novo que o homologado. O serviço só entrega a versão no ar, por isso cada arquivo baixado foi comparado, pelo SHA-256, com a lista de arquivos registrada na versão homologada.
- Para Encontros e Calendário, a comparação usou também as cópias dos arquivos publicados na própria versão homologada.
- Todos os 145 arquivos de conteúdo coincidiram: 139 artboards e 6 índices `canvas.json`.
- As versões novas vieram só de atualizações do próprio editor, sem mudança no conteúdo dos desenhos.
- Nenhuma versão foi trocada por outra.

## 2. Estrutura

```
SIA_Referencias_Visuais_2026-12-15/
  README.md               este arquivo
  INVENTARIO.md           cada artboard: conjunto, versão, dispositivo, natureza, selos, estados e arquivos
  inventario.csv          o mesmo inventário em planilha, com caminhos e SHA-256
  INDICE_VISUAL.html      galeria de todas as capturas (abre direto no navegador)
  SHA256SUMS.txt          hash de cada arquivo do pacote
  00-fundamentos/
    FUNDAMENTOS.md        tokens homologados, valores observados, sugestões não aprovadas e divergências
    simbolo/              4 SVGs do símbolo
    icones/               18 ícones próprios (SVG)
    canvas-visual-definitivo/  paleta e componentes, ícones, navegações A (homologada), B e C (só registro)
    historico-superado/   boards de 10/12 substituídos pelos canvases atuais (não usar como referência de tela)
  01-login/  02-inicio/  03-alpinistas/  04-encontros/  05-calendario/  06-inscricao-publica/
    html/                 HTML original de cada artboard (.dc.html), sem nenhuma alteração
    capturas/             PNG de cada artboard
    visualizar/           cópia do HTML para abrir no navegador (ver seção 4)
    canvas.json           índice original do canvas (posição, tamanho, título e página de cada artboard)
```

A inscrição pública (`06`) faz parte do canvas Visual definitivo. O índice desse canvas está em `00-fundamentos/canvas-visual-definitivo/canvas.json`.

## 3. Finalidade

- **ARCH:** ler os selos [Existe] / [Backend] / [Proposta] / Desenho-alvo e as notas de capacidade antes de planejar. Cruzar com as pendências técnicas dos relatórios por canvas.
- **DEV:** usar as capturas como alvo visual e o HTML como fonte de medidas, cores e textos. Partir dos tokens de `00-fundamentos/FUNDAMENTOS.md`.
- **QA:** comparar cada tela implementada com a captura do mesmo artboard, inclusive estados, diálogos e folhas inferiores. A coluna "Indícios de estados" do inventário ajuda a encontrá-los.

## 4. Limitações (leia antes de usar)

1. **Protótipo, não código de produção.** Os `.dc.html` são desenhos do Claude Design, com estilos em linha e dados fictícios. Servem de referência visual e de medida; não devem ser copiados para a aplicação.
2. **O runtime do editor não está incluído.**
   - Os artboards carregam `support.js`, o runtime do Claude Design, que pertence ao editor e não é exportável por esta via.
   - Sem ele, os arquivos de `html/` não se montam sozinhos no navegador.
   - Por isso existe `visualizar/`: uma cópia sem essa linha e com o símbolo apontando para `00-fundamentos/simbolo/`.
   - Dois boards do Login (`Main`, `Celular`) usam valores do runtime; em `visualizar/` eles foram preenchidos com o estado inicial (senha oculta, "Mostrar").
   - `historico-superado/Dashboard` usa repetições do runtime e não se monta em `visualizar/`; a captura dele está completa.
   - As fontes em `visualizar/` vêm do Google Fonts e precisam de internet.
3. **Capturas locais.**
   - As capturas foram geradas neste ambiente com Chromium, a partir do HTML de cada artboard, com Inter e Plus Jakarta Sans (pacotes @fontsource) e o símbolo original.
   - Não são capturas do visualizador do Claude Design: pequenas diferenças de quebra de linha são possíveis.
   - Cada captura mostra a página inteira; em `03-alpinistas/Pastas` e `04-encontros/Estados` o conteúdo passa da altura do quadro no canvas.
   - A interação do protótipo (abrir, clicar) não está representada: só o estado desenhado.
4. **Estados são os desenhados.** Cada estado, diálogo e folha inferior está no artboard em que foi desenhado (pranchas de estados, painéis e celular). Nada foi recriado ou acrescentado.
5. **Recurso não exportado:** uma primeira vetorização do símbolo (com fundo) enviada ao canvas Visual definitivo em 10/12. Não é usada por nenhum artboard, por isso ficou de fora.

## 5. Regras de uso

- Desenhos marcados como **Desenho-alvo** ou **Referência de design** (por exemplo, Contas de acesso) são referências: **não autorizam implementação**.
- **Histórico superado**, alternativas **não escolhidas** (Login B, Navegação B e C) e o registro do login atual ("Hoje") não devem orientar telas novas.
- Os dados são fictícios. O pacote não tem dados pessoais reais, credenciais nem segredos.
- Divergências conhecidas e sugestões não aprovadas estão nas seções 3 e 4 de `FUNDAMENTOS.md`. Elas dependem de decisão humana.
- Para conferir a integridade, rode `sha256sum -c SHA256SUMS.txt` na raiz do pacote.
