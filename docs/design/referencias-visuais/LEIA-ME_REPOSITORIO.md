# Referências visuais homologadas do SIA 2.0 (versão leve para o repositório)

Esta pasta guarda o que ARCH, DEV e QA consultam dos desenhos homologados, sem depender do Claude Design.
Origem: pacote `SIA_Referencias_Visuais_2026-12-15` (decisão IMP-L03, opção A, caminho "dividido").

## O que está aqui
- `README.md`, `INVENTARIO.md`, `inventario.csv`: guia do pacote e inventário de cada artboard (versão, dispositivo, natureza, estados).
- `00-fundamentos/FUNDAMENTOS.md`: tokens, componentes e regras de responsividade (homologado × observado × sugestão).
- `00-fundamentos/simbolo/` e `icones/`: símbolo oficial (4 SVGs) e os 18 ícones próprios.
- `01-login` a `06-inscricao-publica`: `html/` (arquivo original de cada artboard, sem alteração), `visualizar/` (cópia para abrir no navegador) e `canvas.json`.
- `SHA256SUMS.txt`: hash dos arquivos desta pasta. Conferir com `sha256sum -c SHA256SUMS.txt` dentro desta pasta.
- `SHA256SUMS_PACOTE_COMPLETO.txt`: hash de todos os 486 arquivos do pacote completo, inclusive as capturas.

## O que NÃO está aqui
- As 139 capturas PNG (`capturas/`, cerca de 25 MB) e o `INDICE_VISUAL.html`. Ficam fora do repositório, no pacote completo `SIA_Referencias_Visuais_2026-12-15.zip`.
- Local do pacote completo: **a definir (arquivo de release do GitHub ou Git LFS) — registrar o link aqui quando existir.**
- Por isso, as referências a `capturas/` em `README.md` e `INVENTARIO.md` só valem dentro do pacote completo.

## Avisos
- Desenhos marcados como futuros ou desenho-alvo são referência e **não autorizam implementação**.
- O HTML dos artboards é protótipo do Claude Design, não código de produção. O motor de execução do canvas não é exportável: o HTML original não abre sozinho; use `visualizar/`.
- Dados nos desenhos são fictícios.
