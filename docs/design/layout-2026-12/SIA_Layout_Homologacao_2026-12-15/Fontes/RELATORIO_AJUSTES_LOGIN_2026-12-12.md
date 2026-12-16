# Relatório de ajustes · Login (sessão do Prompt 1)

Canvas: **SIA 2.0 — Login** (https://claude.ai/artifact/NGkmTPq3JCNAt42KJRkeUr). A retificação foi publicada na versão `1797120110-1ae5`, com base `1797100428-5075`, em 12/12/2026 às 21h (horário de Brasília).

Conferência de 15/12/2026: a versão no ar é `1797337280-edd2`. Os 7 arquivos de conteúdo (5 artboards ajustados, `Hoje` e `canvas.json`) são idênticos, hash a hash, aos publicados na retificação. A troca de versão veio só da atualização dos arquivos do próprio editor de design. Não houve edição no canvas depois do ajuste.

Escopo: ajustes de texto autorizados na homologação de 12/12/2026: item 1 da seção 9 do relatório de conferência, ROD-DL-01 e ROD-DL-24. Antes de editar, conferi que os 7 arquivos no ar eram idênticos à cópia do último envio, hash a hash. Não havia edição manual a preservar.

Nada foi feito em código, repositório, banco ou deploy. Nenhuma tela é declarada homologada: a homologação visual é do responsável humano.

## Histórico do canvas (para contexto)

| Data | O que aconteceu | Origem |
|---|---|---|
| 12/12/2026, tarde | Canvas criado. Tela A (painel dividido), tela B (centralizada), Celular, Celular com sessão terminada, recriação do login atual (`Hoje`), prancha com 8 estados e nota do mapa de capacidade | Conversa do Login, a partir de `frontend/src/app/login/page.tsx` (branch `sia/gestao-encontros`, commit `9f375c6`) |
| 12/12/2026, tarde | Vinicius escolheu a tela A. A ilustração da montanha ficou marcada como provisória, em nota laranja. A tela B ficou como "não escolhida, só registro" | Decisão de Vinicius nesta conversa |
| 12/12/2026, 21h | Retificação de texto para conta pessoal (este relatório) | Homologação de 12/12: ROD-DL-01 e ROD-DL-24 |

## 1. Canvases e componentes alterados

**Artboards editados (5):** Main (tela A), DesktopB (tela B), Celular, CelularSessao e Estados.

**Também alterado:** a nota do mapa de capacidade, em `canvas.json`. Ela ganhou um bloco "Retificação" no fim; o texto original foi mantido como histórico.

**Sem alteração:** `Hoje` (login atual), posições e tamanhos dos artboards, títulos, a nota da montanha, cores, tipografia, símbolo, ícones e layout. Nos 5 artboards, o diff contém só texto: placeholders, valores preenchidos e frases.

## 2. Antes / depois

| Onde | Antes | Depois |
|---|---|---|
| Subtítulo (Main, DesktopB, Celular, CelularSessao) | Use o acesso da sua pasta. | Entre com a sua conta pessoal. |
| "Esqueceu a senha?" (os mesmos 4) | Peça ao Suporte para redefinir o acesso da sua pasta. | Peça ao Suporte para redefinir a sua senha. |
| Rodapé (os mesmos 4) | Uso restrito às pastas do Movimento. | Uso restrito aos coordenadores, cada um com a sua conta. |
| Placeholder do usuário (os mesmos 4) | ex.: fichas | Seu usuário |
| Estados 2, 3, 4 e 7: usuário preenchido | fichas | ana.lima |
| Estado 6, legenda | Depois de Sair na conta da pasta. O token já é invalidado no backend. | Depois de Sair da conta pessoal. O token já é invalidado no backend. |
| Estado 8, título | 8. Acesso sem pasta | 8. Conta sem pasta |
| Estado 8, aviso âmbar | Este acesso ainda não está ligado a uma pasta. Fale com o Suporte. | Esta conta ainda não está ligada a uma pasta. Fale com o Suporte. |
| Estado 8, legenda | Usuário e senha certos, mas sem papel no SIA (403). Diferencia falta de login de falta de permissão. | Usuário e senha certos, mas a conta individual ainda não tem vínculo com uma pasta (403). Diferencia falta de login de falta de permissão. |
| Estado 8, usuário preenchido | novoacesso | joao.pereira |
| Nota do mapa de capacidade | Sem retificação | Bloco "Retificação · homologação de 12/12/2026", com o texto anterior preservado como histórico |

**Mantido de propósito:** "Encontros, alpinistas e o trabalho de cada pasta, num só lugar.", no painel da tela A. A frase trata a pasta como ambiente de trabalho, que é o que a ROD-DL-01 preserva.

**Fora da lista do pedido, mas pela mesma razão:** os usuários preenchidos nos estados ("fichas" e "novoacesso") sugeriam usuário = pasta, como o placeholder. Por isso foram trocados.

## 3. Rastreabilidade

| Alteração ou conferência | Decisão |
|---|---|
| Subtítulo, rodapé, placeholder e usuários preenchidos | ROD-DL-01 (retificada: contas individuais para os coordenadores; a pasta é o ambiente de trabalho, não uma conta compartilhada). Item 1 da seção 9, aprovado |
| Estados 6 e 8 em termos de conta individual sem vínculo com pasta | ROD-DL-01 (ajuste 2 do Prompt 1) |
| "Peça ao Suporte para redefinir a sua senha"; nada de MFA ou recuperação de senha sem o Suporte | ROD-DL-24 (avaliar em pacote próprio antes da produção) |
| Retificação acrescentada à nota de capacidade, sem apagar o texto antigo | ROD-DL-01 e ROD-DL-24, com a regra de não sobrescrever registros históricos |
| Conferência: os 8 estados presentes, na mesma ordem, com as mesmas cores (vermelho para erro da pessoa, âmbar quando o problema não é dela) | Ajuste 2 do Prompt 1. Conferido por comparação automática: estrutura, estilos e a lista de cores de cada arquivo ficaram iguais |
| Conferência: identidade visual intacta (paleta, Plus Jakarta Sans + Inter, símbolo oficial, ícones da família) | Restrições do bloco comum dos prompts |

## 4. Telas pendentes (listadas, sem requisitos inventados)

- **Celular:** estados do formulário. Só "Sessão terminou" tem versão de celular (CelularSessao). Os outros 7 estados (campos vazios, incorretos, entrando, SIA indisponível, você saiu, muitas tentativas e conta sem pasta) não estão desenhados para o celular.
- **Tela A:** a ilustração da montanha no painel navy continua provisória e deve ser trocada (decisão de Vinicius em 12/12/2026).
- A tela B não tem versão de celular, mas não foi escolhida. Não entra como pendência.

## 5. Divergências para decisão humana (não decididas)

1. **Formato do usuário pessoal.** Nenhuma decisão define o formato (nome.sobrenome, e-mail, CPF ou outro). O placeholder ficou neutro, "Seu usuário". Os nomes "ana.lima" e "joao.pereira" nos estados são só exemplos e não definem formato.
2. **Estado 8 e o 403.** Hoje o backend responde 403 quando a identidade é válida mas não tem papel no SIA. O canvas passou a tratar esse papel como o vínculo da conta com uma pasta. Essa equivalência depende da decisão de arquitetura das contas individuais. Confirmar se o aviso fala de "pasta" ou de "permissão". A ROD-DL-03, sobre quem tem mais de um vínculo, não muda a mensagem.
3. **Rótulos de aprovação anteriores à retificação.** O título do artboard ("A · Painel dividido (aprovada em 12/12/2026)") e a nota laranja ("O resto do painel A está aprovado") registram a aprovação visual de antes desta retificação. Não foram alterados. Decidir se passam a indicar "aguardando homologação".
4. **`IDENTIDADE_VISUAL.md` deste Projeto com o texto antigo.** A seção "Login" ainda traz "Use o acesso da sua pasta", "ex.: fichas", "Peça ao Suporte para redefinir o acesso da sua pasta", "Acesso sem pasta (403)" e "o acesso é da pasta". A seção "Pasta primeiro" ainda fala em acesso único compartilhado por pasta. O documento não foi alterado nesta sessão, porque o registro documental é feito à parte.

## 6. Para homologação humana

Conferir no canvas, nesta ordem:

1. Tela A (Main): subtítulo, placeholder, "Esqueceu a senha?" e rodapé do painel navy.
2. Celular e CelularSessao: os mesmos textos. Em CelularSessao, o aviso "Sua sessão terminou" continua igual.
3. Prancha Estados: os 8 cartões, com atenção ao 6 ("Você saiu") e ao 8 ("Conta sem pasta"). As cores não mudaram.
4. Nota do mapa de capacidade: o bloco de retificação no fim.
5. Que `Hoje` (login atual) e a composição da tela A ficaram intactos.
6. As 4 divergências acima, para decidir quais viram ajuste em outra rodada.

Registro documental no Obsidian: fica para a nota separada, que preserva as decisões anteriores e identifica as retificações. O `IDENTIDADE_VISUAL.md` deste Projeto não foi alterado nesta sessão.
