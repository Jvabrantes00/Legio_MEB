# Relatório de finalização · Login (Prompt 5, 15/12/2026)

Canvas: **SIA 2.0 — Login** (https://claude.ai/artifact/NGkmTPq3JCNAt42KJRkeUr).
Escopo: completar os estados do login no celular. O trabalho foi só de UI/UX. Nada foi feito em código, repositório, banco ou deploy. Nenhuma tela é declarada homologada: quem homologa é o responsável humano.

Antes de desenhar, conferi o canvas no ar (versão `1797359902-1da2`): os 7 arquivos de conteúdo eram idênticos, hash a hash, aos publicados na retificação de 12/12 (ver `claude/RELATORIO_AJUSTES_LOGIN_2026-12-12.md`). Não havia edição manual a preservar. As trocas de versão desde então vieram só da atualização do próprio editor de design.

## 1. Artboards novos e alterados

**Novo (1):** `CelularEstados.dc.html`, com o título de canvas "Celular · estados do login (prancha compartilhada)". Fica ao lado da prancha de estados do desktop (x 1880, y 2584, 1776 × 1560).

**Alterado:** só o `canvas.json`. Ganhou a entrada da prancha nova, a vaga dela na ordem dos artboards e o título de seção "Celular — Estados do login" (nota `t4`, acima da prancha). Nenhum artboard, nota ou posição existente mudou.

## 2. Pranchas e componentes compartilhados

- **Prancha compartilhada de estados no celular.** Todas as telas são o Celular de 390 px aprovado: topo navy com o símbolo, cartão sobreposto, mesmos campos de 50 px, botão de 50 px, "Esqueceu a senha? Peça ao Suporte" e o rodapé da conta individual. Só o miolo do cartão muda.
- **Tela-modelo dos avisos** (estado 2). O aviso fica no topo do cartão, acima de "Entrar no SIA", na mesma posição do aviso de "Sessão terminou" no artboard `CelularSessao`. Os estados 4, 6, 7 e 8 usam essa tela e aparecem como variantes (aviso + botão), sem repetir a tela inteira.
- **Aviso:** caixa com borda e fundo claros, texto em negrito + frase. As cores são as do desktop: vermelho só para erro da pessoa (estado 2), âmbar quando o problema não é dela (4, 7 e 8) e verde na confirmação (6). Cada aviso tem texto, nunca só cor. O aviso de erro usa `role="alert"`; os outros, `role="status"`.
- **Erro de campo:** borda vermelha, texto vermelho `#C8000F` embaixo do campo, ligado por `aria-describedby`.
- **Travado:** campos em névoa, "Mostrar" acinzentado e botão azul claro. O estado "Entrando" tem o indicador giratório.
- **Rótulos de estado:** o número segue a prancha do desktop, e a etiqueta [Existe], [Proposta] ou [Existe + Proposta] também.

## 3. Versões desktop e mobile contempladas

| Função | Desktop | Celular |
|---|---|---|
| Login (tela A) | Main | Celular |
| 1 · Campos vazios | Estados | CelularEstados (tela própria: o formulário muda) |
| 2 · Usuário ou senha incorretos | Estados | CelularEstados (tela-modelo dos avisos) |
| 3 · Entrando | Estados | CelularEstados (tela própria: o formulário fica travado) |
| 4 · SIA indisponível | Estados | CelularEstados (variante da tela-modelo, botão "Tentar de novo") |
| 5 · Sessão terminou | Estados | CelularSessao (preservado) |
| 6 · Você saiu (confirmação de saída) | Estados | CelularEstados (variante) |
| 7 · Muitas tentativas | Estados | CelularEstados (variante; campos e botão travados) |
| 8 · Conta sem pasta (conta sem acesso autorizado, 403) | Estados | CelularEstados (variante) |
| Login atual, para comparar | Hoje | — (registro do login de hoje) |
| Alternativa B | DesktopB (não escolhida, só registro) | — (sem versão de celular, por instrução) |

Os 7 estados pedidos no Prompt 5 estão cobertos, e o estado 5 já tinha versão de celular.

## 4. Telas existentes preservadas

Main, DesktopB, Celular, CelularSessao, Estados e Hoje continuam com o mesmo conteúdo. Conferi por hash depois da publicação. Também ficaram como estavam:
- os títulos dos artboards, incluindo "A · Painel dividido (aprovada em 12/12/2026)" e "B · Centralizada (não escolhida, só registro)";
- a nota do mapa de capacidade, com a retificação de 12/12;
- a nota laranja da montanha provisória.

A identidade visual não mudou: paleta, Plus Jakarta Sans + Inter, símbolo oficial e ícones da família. O login é público e não tem cabeçalho de pessoa + pasta nem navegação.

## 5. Telas que ficaram pendentes e o motivo

- **Ilustração da montanha (tela A):** continua provisória e identificada assim na nota laranja ao lado do mapa de capacidade, como o Prompt 5 permite. A troca depende de uma ilustração nova.
- **Alternativa B no celular:** não feita, por instrução (a B não foi escolhida).
- Nenhuma outra tela do login ficou sem versão de celular.

Itens que continuam abertos desde o relatório de 12/12 (não são telas): os rótulos "aprovada" no título da tela A e na nota laranja, e o texto antigo do login no `IDENTIDADE_VISUAL.md`. Ficam para a decisão e o registro documental à parte.

## 6. Pendências para o ARCH

Registradas para ARCH, DEV e QA. Não bloquearam o desenho.

1. **Formato do usuário pessoal** (nome.sobrenome, e-mail, CPF ou outro). As telas usam o placeholder neutro "Seu usuário"; "ana.lima" é só exemplo.
2. **Conta sem acesso autorizado (403).** Hoje o 403 quer dizer "identidade válida sem papel no SIA". As telas tratam isso como uma conta sem vínculo com pasta. Falta definir essa relação e se o aviso fala de "pasta" ou de "permissão".
3. **Limite de tentativas.** Hoje o `/token/` não tem limite. Falta definir quantas tentativas, a janela, o tempo de espera ("5 minutos" é só exemplo), se o limite é por usuário, por IP ou pelos dois, e se a tela mostra uma contagem.
4. **Avisos "Sessão terminou" e "Você saiu".** O redirecionamento para `/login` precisa levar o motivo e, na sessão vencida, a tela de origem, sem expor dados na URL.
5. **Validação dos campos vazios.** O desenho mostra um erro em cada campo e o foco indo para o primeiro vazio; a confirmação desse comportamento fica com DEV e QA.
6. **MFA e recuperação de senha sem o Suporte:** fora destas telas, a ser avaliados em pacote próprio antes da produção (ROD-DL-24).

## 7. Versão final do canvas

`1797360011-d128` (15/12/2026, 15h40, horário de Brasília). Houve duas publicações nesta sessão: `1797359996-3b9c` (prancha nova) e `1797360011-d128` (altura da prancha ajustada para caber com folga).

## 8. Roteiro de conferência visual para o humano

1. Abrir a prancha nova: https://claude.ai/artifact/NGkmTPq3JCNAt42KJRkeUr#artboard-CelularEstados
2. Comparar a prancha com o Celular (`#artboard-Celular`): o topo navy, o cartão, os campos, o botão e o rodapé devem ser os mesmos.
3. Estado 1: os dois erros embaixo dos campos, em vermelho, com borda vermelha.
4. Estado 3: campos, "Mostrar" e botão travados, com "Entrando…".
5. Estado 2 (tela-modelo): aviso vermelho no topo do cartão, na mesma posição do aviso de `CelularSessao`.
6. Variantes 4, 6, 7 e 8: cores (âmbar, verde, âmbar, âmbar) e botões ("Tentar de novo"; "Entrar"; "Entrar" travado; "Entrar").
7. Conferir com a prancha do desktop (`#artboard-Estados`), logo à esquerda, que os textos dos avisos são os mesmos.
8. Confirmar que `CelularSessao`, a tela A, a B e "Hoje" não mudaram.
9. Ler as pendências para o ARCH (seção 6) e decidir quando encaminhá-las.
