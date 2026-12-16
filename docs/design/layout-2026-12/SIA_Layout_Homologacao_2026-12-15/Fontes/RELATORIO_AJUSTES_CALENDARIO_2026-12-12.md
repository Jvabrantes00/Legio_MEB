# Relatório de ajustes · Calendário (sessão do Prompt 5)

Canvas: **SIA 2.0 — Calendário** (https://claude.ai/artifact/6YnAVLp7DMeCrmXKdvbxKs) · versão publicada `1797127110-38e8` (base `1797102595-801e`).
Escopo: sessão de conferência. A única alteração permitida era o chip do cabeçalho (pessoa + pasta). Antes de editar, conferi que os 7 arquivos no ar eram idênticos à cópia lida, hash a hash. Não havia edição manual recente para preservar.
Nada foi feito em código, repositório, banco ou deploy. Nenhuma tela é declarada homologada: a homologação visual é do responsável humano.

## 1. Canvases e componentes alterados

**Artboards editados (6):** Main (mês, desktop), Ano, Drawer, Exportar, NovoCompromisso e Celular.

**Componente alterado:** só o chip de conta do cabeçalho, copiado do Início da Diretoria (canvas Início por pasta, versão `1797122118-c745`).

**Sem alteração:** `canvas.json`, posições, notas e todo o resto de cada artboard. O diff de cada arquivo contém só as linhas do chip.

## 2. Antes / depois

| Onde | Antes | Depois |
|---|---|---|
| Cabeçalho desktop (Main, Ano, Drawer, Exportar, NovoCompromisso) | Círculo "DI", rótulo acessível "Conta da pasta Diretoria" | Chip "Ricardo Alves · Diretoria": iniciais RA, nome, pasta e seta, rótulo "Conta de Ricardo Alves, Diretoria". Mesma pessoa fictícia e mesmo componente do Início da Diretoria |
| Cabeçalho celular (Celular) | Círculo "DI", "Conta da pasta Diretoria" | Círculo "RA", "Conta de Ricardo Alves, Diretoria", como o Início no celular |

O seletor "Ver: Todas as pastas" continua no cabeçalho, sem mudança (ROD-DL-03.1).

## 3. Rastreabilidade

| Alteração ou conferência | Decisão |
|---|---|
| Chip pessoa + pasta nos 6 artboards | ROD-DL-01 (retificada: contas individuais; a pasta é o ambiente de trabalho compartilhado) |
| "Ver: Todas as pastas" mantido para a Diretoria | ROD-DL-03.1 (Opção B) |
| Conferência: Calendário preservado, deep link e ordenação | ROD-DL-19 (sem alteração; ver seção 5) |
| Conferência: sem "Precisa de você", pendências ou agrupamento Atrasada/Esta semana/Próxima. Nenhuma ocorrência nos 6 artboards | ROD-DL-22 (retificada) |
| Conferência: datas do Escalada 2027.1 | Item 3 do Prompt 5 (coerente; nenhuma data mudou) |

## 4. Telas pendentes (listadas, sem requisitos inventados)

- **Celular:** drawer do Encontro (no celular o drawer ocupa a tela inteira, pela D.6; não está desenhado).
- **Celular:** visão do ano.
- **Celular:** exportar e publicar PDF.
- **Celular:** novo compromisso.
- **Celular:** editor da agenda ("Editar calendário").
- **Desktop:** editor da agenda ("Editar calendário"), que não foi redesenhado.
- **Variante:** Novo compromisso com o tipo Acampamento (sem o campo de Pré-Encontro). Ainda não desenhada.
- **Estado:** chegada pelo "Ver no Calendário" (deep link). O Drawer mostra o resultado, mas não há prancha marcada como esse estado.
- **Variante:** o Calendário visto por uma pasta sem gestão (sem Exportar, Novo compromisso e o "+"). Hoje está só descrita na nota azul.

## 5. Divergências para decisão humana (não decididas)

1. **Ordem das seções da agenda no drawer (ROD-DL-19, "ordenação").** O canvas mostra Preparação → Pré-Encontro → Dias → Pós-Encontro, marcado como [Proposta]. O código atual (`EncounterAgendaSection.tsx`) usa Pré-Encontro → Dias → Preparação → Pós-Encontro. Os itens de cada seção estão em ordem de data nos dois. Não tenho o texto literal do ROD-DL-19. Se ele pede preservar o Calendário como está, a proposta diverge. Se pede ordem cronológica, a proposta atende.
2. **Deep link marcado como "[Proposta]".** Se o ROD-DL-19 homologa o deep link, a etiqueta deveria dizer decisão homologada com implementação pendente, ou "Desenho-alvo" (ROD-DL-20). A etiqueta não foi trocada, porque o Prompt 5 só autoriza o chip.
3. **Pré-Encontro × Acampamento.** Os dados do canvas seguem a regra: o Acampamento 2027, na visão do ano, não tem Pré-Encontro. Mas a nota do painel "Novo compromisso" chama de "[Proposta]" o ato de esconder o campo, e o código atual mostra o campo para todos os tipos. A regra existe; falta decidir a etiqueta e registrar o ajuste de implementação.
4. **Filtros "Eventos" e "Outros" desabilitados, com "em breve" (ROD-DL-20).** Pela retificação, a aplicação real não terá botão inoperante. A D.6 implementou esses dois filtros visíveis e desabilitados ([Existe] no código). Decidir: manter como estão, esconder até os módulos existirem, ou só marcar como desenho-alvo no canvas.
5. **Autoria no histórico de publicações (Exportar) × ROD-DL-01.** A coluna "Por" mostra a pasta ("Diretoria", "Suporte"). Com contas individuais, a autoria deveria mostrar a pessoa, ou a pessoa e a pasta? O backend registra o usuário que publicou. Não alterado.
6. **Datas das preparatórias do Escalada 2027.1, entre canvases.** O Calendário traz 20/02, 27/02 e 06/03 (sábados, 3 preparatórias, a última com "Missa de Entrega"). O canvas de Encontros (Presença nas reuniões e Visão geral) traz 18/01, 01/02\*, 15/02\* e 01/03\* (segundas, 4 reuniões). O item 3 do Prompt 5 cita só os dias do Encontro e o Pré-Encontro, e esses estão iguais. Por isso as preparatórias não foram tocadas. Para padronizar, falta escolher a fonte, o dia da semana e a quantidade.
7. **Data provisória × oficial.** No canvas de Encontros, a Visão geral marca "7 de março\*" e "12 a 14 mar \*" como provisórias, com o status "Em preparação". O Calendário e o Início mostram as mesmas datas como oficiais (sem \*). Pela D.6, "Oficializar agenda" só aparece em agendamento, então "Em preparação" sugere agenda oficial. A correção, se for o caso, cabe à sessão de Encontros.
8. **Nome das reuniões.** Encontros usa "Nª reunião"; o Calendário usa "Nª Preparatória", nome adotado no Calendário pela D.6F. Confirmar se o nome deve ser único no sistema.
9. **Seletor "Ver" (cosmético).** No Início, o rótulo "VER" ficou em caixa alta pequena; no Calendário continua "Ver:". É o mesmo componente com duas grafias. Não alterado.

## 6. Para homologação humana

Conferir no canvas, nesta ordem:
1. O chip "Ricardo Alves · Diretoria" no cabeçalho do mês (Main), do Drawer, do Exportar, do NovoCompromisso e do Ano, e o círculo "RA" no Celular.
2. Que nada mais mudou nessas telas (a composição aprovada ficou intacta).
3. As 9 divergências acima, para decidir quais viram ajuste em outra rodada.

Registro documental no Obsidian: fica para a nota separada, que preserva as decisões anteriores e identifica as retificações. O `IDENTIDADE_VISUAL.md` deste Projeto não foi alterado nesta sessão.
