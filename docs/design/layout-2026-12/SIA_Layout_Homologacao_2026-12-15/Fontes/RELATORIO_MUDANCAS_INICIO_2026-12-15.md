# SIA 2.0 — Relatório consolidado de mudanças · canvas "Início por pasta"

Data: 15/12/2026 · Canvas: https://claude.ai/artifact/3vHeEhRp5JXZHoC8stsZ1p · versão atual `1797337270-97e1`
Status: **para homologação humana.** Nenhuma tela é declarada homologada por este relatório.
Escopo: tudo o que mudou no canvas desde a criação (10/12) até hoje. Nenhuma alteração foi feita para produzir este relatório. Nada foi feito em código, repositório, banco ou deploy.

## 0. Conferência de hoje (15/12)

- A versão subiu de `1797122118-c745` (fim dos ajustes do Prompt 2) para `1797337270-97e1`.
- Os 17 arquivos de conteúdo (`project/*.dc.html` e `canvas.json`) têm **o mesmo hash** de `c745`. A mudança de versão vem só da atualização dos arquivos do próprio tipo Design (editor), não de conteúdo.
- Conclusão: **nenhuma tela mudou depois do relatório `RELATORIO_AJUSTES_INICIO_2026-12-12.md`.**

## 1. Linha do tempo das mudanças

### 1.1 Criação · 10/12/2026

- Telas criadas: Fichas (desktop e celular), Diretoria e a prancha "O que cada pasta vê no Início". No mesmo dia, o Início das outras 8 pastas: Suporte, Formação, MME, Comunicação, Secretaria, Liturgia, Ação Social e Eventos.
- Estrutura inicial: contagem do próximo Encontro + "Precisa de você" (pendências e tarefas manuais) → números → bloco da pasta → datas + atalhos.
- Faixa navy do topo: passou a mostrar **só o próximo Encontro** (nome, datas, dias que faltam) e **perdeu o "Trocar Encontro"**, a pedido do Vinicius.

### 1.2 Revisão da Fichas · 12/12/2026 (manhã)

- Canvas dividido em **uma página por setor**: Visão geral, Fichas, Diretoria, Suporte, Formação, MME, Comunicação, Secretaria, Liturgia, Ação Social e Eventos.
- Mapa de capacidade feito no repositório (Dashboard, resumo do Workspace, inscrições, convites). Nota azul ao lado da Fichas com [Existe] / [Backend] / [Proposta].
- Na Fichas, **"Precisa de você" virou "Quadro das fichas"**: só contagens com data de referência, sem chips de prazo e sem tarefas.
- **"Inscrições por semana de entrada"**, com barra por semana.
- **Saiu "Aguardando decisão"** (do quadro e dos cartões): a aptidão é só a faixa etária.
- **Entrou "Fora da faixa etária"** no quadro.
- **Saiu "Nova tarefa"**.
- O número **"Fichas pendentes" (triagem)** ficou fora do Início. Ele conta Alpinistas "pendentes" no cadastro antigo, não inscrições. O aviso de inativo ou atividade não determinada já existe na montagem da equipe.
- Fichas aprovada pelo Vinicius.

### 1.3 Retorno das demais pastas · 12/12/2026 (manhã)

- **Regra geral:** saiu o "Precisa de você", as pendências, as tarefas manuais e o "Nova tarefa" de **todas** as pastas. A contagem do Encontro virou uma **faixa horizontal** em largura total.
- **Diretoria:** saiu a tabela de pendências por pasta. Ficaram os números consolidados e as datas do Movimento. Entrou o seletor **"Ver: Todas as pastas"** e uma tela nova com o seletor aberto (`SeletorDiretoria`).
- **Suporte:** o "Agir como pasta" ficou **só com o redirecionamento**, sem contagens. Os cartões que dependiam de pendências trocaram para Alpinistas e Em produção.
- **Secretaria:** **dois inventários**. O do Encontro usa a quantidade do Encontro como limite e mostra o separado, a equipe que recebe e a situação. O geral do Movimento mostra o estoque, o reservado e o disponível. Saiu "Compras pendentes".
- **Formação, MME, Comunicação, Ação Social e Eventos:** só a regra geral. Ação Social e Eventos mantiveram a contagem da próxima ação e do próximo evento.
- **Liturgia:** faixa do Encontro + aviso "em produção".
- Todas as pastas aprovadas pelo Vinicius.

### 1.4 Ajustes da homologação · 12/12/2026 (noite, sessão do Prompt 2)

Detalhe completo em `RELATORIO_AJUSTES_INICIO_2026-12-12.md`. Resumo:

- **Identificação:** o chip passou a mostrar **pessoa + pasta**, como "Mariana Lopes · Pasta Fichas". A prancha passou a falar em contas individuais, com a pasta como ambiente compartilhado. No Suporte, o cartão virou "Contas de acesso · 34".
- **Telas novas:**
  - `SuporteAgindo`: faixa fixa "Modo Suporte · Você está agindo como Fichas", com o aviso de auditoria e o botão "Voltar ao Suporte".
  - `DiretoriaConsulta`: a Diretoria consulta o Início da Fichas e continua como Diretoria, sem herdar as permissões da pasta.
  - `SeletorVinculos`: seletor para quem tem mais de um vínculo.
- **Seletor da Diretoria:** texto novo, "continua como Diretoria, sem as permissões da pasta".
- **Selo "Desenho-alvo"** nos blocos que ainda não existem. Na Comunicação, a revisão e os álbuns ficaram marcados "fora da primeira entrega".
- **Dados padronizados:** Escalada 2027.1 · 12 a 14 de março · faltam 90 dias. A Formação separa palestras de palestrantes.
- Confirmado que nenhum Início tem "Precisa de você", tarefas ou pontuação.

## 2. Estado atual por tela

| Página | Artboards | O que a tela mostra hoje |
|---|---|---|
| Visão geral | Pastas | Regras comuns, um cartão por pasta, selos Desenho-alvo, nota amarela |
| Fichas | Main, Celular, SeletorVinculos | Contagem + Quadro das fichas (4 cartões + semanas); Inscrições, Lista de espera, Convites; datas; atalhos |
| Diretoria | Diretoria, SeletorDiretoria, DiretoriaConsulta | Faixa; números consolidados; datas do Movimento; seletor "Ver"; tela de consulta |
| Suporte | Suporte, SuporteAgindo | Faixa; Contas de acesso, Alpinistas, Em produção; "Agir como pasta" (Desenho-alvo); faixa "agindo como" |
| Formação | Formacao | Palestras com palestrante, Palestrantes confirmados, Convites; tabela de palestras |
| MME | MME | Violeiros, Equipes prontas, Indicados; equipes pré-definidas |
| Comunicação | Comunicacao | Galeria; revisão e álbuns "fora da primeira entrega" |
| Secretaria | Secretaria | Inventário do Encontro + inventário geral |
| Liturgia | Liturgia | Faixa + "em produção" |
| Ação Social | AcaoSocial | Faixa com a próxima ação; ações e equipes |
| Eventos | Eventos | Faixa com o próximo evento; eventos e equipes |

## 3. Rastreabilidade

| Mudança | Origem |
|---|---|
| Faixa só com o próximo Encontro, sem "Trocar Encontro" | Vinicius, 10/12 |
| Páginas por setor; Quadro das fichas; semanas de entrada | Vinicius, 12/12 |
| Saída de "Aguardando decisão"; aptidão só por idade | Vinicius, 12/12 |
| "Fora da faixa etária" | Vinicius, 12/12 (sugestão 2 aceita) |
| Triagem fora do Início; aviso na montagem da equipe | Vinicius, 12/12 |
| Sem "Precisa de você" em todas as pastas | Vinicius, 12/12; depois ROD-DL-22 (retificada) |
| Seletor "Ver" da Diretoria; Suporte só redireciona | Vinicius, 12/12; depois ROD-DL-03.1 (Opção B) e ROD-DL-02 |
| Dois inventários da Secretaria | Vinicius, 12/12 |
| Pessoa + pasta; contas individuais | ROD-DL-01 (retificada) |
| Seletor de vínculos | ROD-DL-03 |
| Selos Desenho-alvo | ROD-DL-20 |
| Comunicação "fora da primeira entrega" | CAT-DL-14 A |
| Dados padronizados; palestras × palestrantes | Item 8 do Prompt 2 |

## 4. Pendências para implementação (registradas)

- Backend somar as inscrições por semana de entrada e o "nesta semana".
- Rever e tirar o `AGUARDANDO_DECISAO_DIRETORIA` da aptidão do Pré-Encontro (aptidão = faixa etária).
- Inventário por Encontro com limite, reserva e entrega por equipe: [Proposta]. Hoje existem `Material` e `EntregaMaterial` no backend, sem tela.

## 5. Telas pendentes (listadas, sem requisitos inventados)

- Celular: faixa "agindo como" do Suporte.
- Celular: Diretoria consultando e seletor "Ver".
- Celular: seletor de vínculos.
- Celular: Início das pastas com bloco próprio (só a Fichas tem versão de celular).
- Tela "Contas de acesso" do Suporte.
- Conteúdo da Liturgia (ainda não decidido).

## 6. Divergências em aberto (para decisão humana)

1. Critério do indicador "Contas de acesso" do Suporte (o 34 é ilustrativo).
2. Quais pastas entram no seletor da Diretoria (hoje lista todas, inclusive Suporte).
3. Saudação "Olá, [pasta]" ou o nome da pessoa, com contas individuais.
4. Fonte única dos números de violeiros: 6/8 no Início e 2/5 no canvas Encontros.
5. Convites: 57 no Início e 54 no canvas Encontros.
6. Se "Em preparação" com inscrições abertas existe no ciclo de vida real.
7. Se o seletor "Ver" da Diretoria leva o selo Desenho-alvo.
8. **Nova, vista hoje:** o `IDENTIDADE_VISUAL.md` (seção "Pasta primeiro") ainda diz "Cada pasta tem **um único acesso**, compartilhado pelos seus coordenadores". O texto ficou desatualizado em relação à retificação ROD-DL-01 (contas individuais), que o canvas já segue. O documento não foi alterado; fica a decisão de atualizá-lo, de preferência registrando a retificação sem apagar o histórico.

## 7. Para homologação humana

Conferir no canvas, nesta ordem: Visão geral (prancha) → Fichas (desktop, celular, seletor de vínculos) → Diretoria (tela, seletor, consulta) → Suporte (tela e "agindo como") → as 7 pastas com Desenho-alvo.
