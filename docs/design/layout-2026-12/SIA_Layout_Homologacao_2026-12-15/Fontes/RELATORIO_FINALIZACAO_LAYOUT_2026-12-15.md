# SIA 2.0 — Relatório final da finalização do layout

Data: 15/12/2026 · Base: prompt "Finalização das telas pendentes do layout definitivo" e prompts por aba (`PROMPTS_FINALIZACAO_POR_ABA_2026-12-15.md`).
Status: **para homologação visual humana.** Nenhuma tela é declarada homologada.
Escopo: só UI/UX. Nada foi feito em código, repositório, banco, migrations, commits ou deploy, e nenhuma regra de negócio foi redefinida.

Relatórios por canvas, com o detalhe de cada tela:
- `RELATORIO_FINALIZACAO_ENCONTROS_2026-12-15.md`
- `RELATORIO_FINALIZACAO_ALPINISTAS_2026-12-15.md`
- `RELATORIO_FINALIZACAO_INICIO_2026-12-15.md`
- `RELATORIO_FINALIZACAO_CALENDARIO_2026-12-15.md`
- `RELATORIO_FINALIZACAO_LOGIN_2026-12-15.md`
- a seção 9 deste documento, para a inscrição pública (canvas Visual definitivo).

## 1. Canvases complementados e versões finais

| Canvas | Versão final | Artboards novos | O que entrou |
|---|---|---|---|
| Login | `1797360011-d128` | 1 | Prancha de estados no celular: campos vazios, usuário ou senha errados, entrando, sistema indisponível, você saiu, muitas tentativas, conta sem acesso |
| Início por pasta | `1797360263-98e5` | 15 | Celular de 9 pastas; seletores de vínculos e da Diretoria; Diretoria consultando; faixa do Suporte; Contas de acesso como referência (desktop e celular) |
| Encontros | `1797360763-c1a3` | 13 | Celular de Encontristas, Pré-Encontro (grupos, autorização, dados faltantes), Equipe e Formação, Propostas do MME, Quadrante, Fotos, estrutura e estados; desktop da autorização excepcional |
| Alpinistas | `1797343750-55c3` | 10 | Consulta rápida e perfil resumido no celular; Formação no desktop; cadastro, duplicidade, ações, acesso protegido e estados no celular |
| Calendário | `1797360765-fc20` | 9 | Celular do ano, painel, editor, novo compromisso e exportação; desktop do editor, consulta por pasta, Acampamento e chegada pelo "Ver no Calendário" |
| Visual definitivo (inscrição pública) | `1797360766-3ccb` | 8 | Etapas 1, 2, 3 e 5, confirmação, variante ESPPA, estados e desktop |

Total: **56 artboards novos.** As versões acima já incluem as correções de consistência da seção 3.

## 2. Componentes compartilhados (padrão comum dos canvases)

- **Celular a 390 px** e alvos de toque de 44 px ou mais em todas as telas novas.
- **Navegação inferior** (Início · Alpinistas · Encontros · Calendário): conferida em 76 telas. Altura, ícones, cores e estado ativo são iguais em todos os canvases, e o módulo ativo é o certo em cada um.
- **Cabeçalho do celular** com SIA, busca e círculo com as iniciais. A identificação segue o mesmo formato em todos os canvases: "Conta de [Nome], Pasta [X]". As pessoas fictícias por pasta também são as mesmas:
  - Mariana Lopes · Fichas;
  - Ricardo Alves · Diretoria;
  - Helena Costa · Formação;
  - Tiago Rocha · MME;
  - Paulo Henrique · Suporte.
- **Cabeçalho de volta** (seta de 44 px + título) dentro de um Encontro ou de uma ficha.
- **Folha inferior:** véu navy a 32%, cantos de 20 px, alça de 40 × 4 px, título e Fechar de 44 px. Usada em filtros, seletores, consulta rápida, ações e formulários curtos.
- **Diálogo centralizado:** usado para confirmações simples. A variante destrutiva tem filete vermelho no topo e o botão vermelho cheio em cima. Quando a confirmação precisa de um campo (por exemplo, o motivo da exclusão), ela vira folha inferior.
- **Painel em tela cheia** com rodapé fixo, usado no editor, no novo compromisso e na exportação do Calendário.
- **Etiquetas de situação** sempre com texto:
  - sucesso: verde sobre verde claro;
  - atenção: âmbar sobre âmbar claro;
  - neutra: cinza.
- **Selos:**
  - [Existe]: verde;
  - [Proposta]: âmbar;
  - Desenho-alvo e Referência de design: âmbar.
- **Faixas de contexto:** "Modo Suporte · Agindo como [pasta]" (navy com filete âmbar) e "Diretoria consultando [pasta]" (azul suave). Têm o mesmo texto no Início e nos Encontros.
- **Estados** (carregando, vazio, erro, somente consulta, indisponível): pranchas `CelEstados` (Encontros) e `EstadosCelular` (Alpinistas). Valem também para o Início e o Calendário.
- **Paleta, tipografia e ícones:** todas as telas novas usam Plus Jakarta Sans e Inter, a paleta aprovada e os ícones próprios. Nenhuma tela vigente tem "Precisa de você", tarefas, "acesso compartilhado" ou o status "Confirmado" no cadastro.

## 3. Conferência de consistência entre os canvases

### Corrigido nesta conferência

| Divergência | Correção | Onde |
|---|---|---|
| Véu das folhas e diálogos mais escuro (42%) e cantos de 22 px, diferentes da folha de filtros já aprovada em Alpinistas (32%, 20 px) | Tudo passou a 32% e 20 px | Encontros (11 pranchas de celular) e Calendário (`CelEditor`, `CelExportar`) |
| Diálogo destrutivo do Calendário com borda fina vermelha, botões lado a lado e "Cancelar Encontro" só contornado | Mesmo padrão dos Encontros: filete vermelho no topo, ação destrutiva em vermelho cheio em cima e "Voltar" embaixo. O texto não mudou | Calendário · `CelEditor` |
| AVC com datas diferentes: Calendário em 26 a 28 de março ("AVC 2027.1"), Encontros em 23 a 25 de abril ("AVC 2027") | Encontros alinhado ao Calendário: "AVC 2027.1", 26 a 28 de março, 104 dias | Encontros · `Main`, `ListaCelular`, `CelEstrutura` |
| Verde claro da confirmação da inscrição levemente diferente (#E3F3EC) | Passou ao verde claro comum (#E3F3EB) | Visual definitivo · `InscricaoFim` |

### Conferido e consistente

- Navegação inferior e módulo ativo.
- Formato de pessoa + pasta e nomes fictícios.
- Datas do Escalada 2027.1 (12 a 14 de março, Nova Betânia, 90 dias) e da ESPPA 2027 (11 a 13 de junho).
- Os outros prazos ("faltam 43 dias" e "faltam 70 dias") contam a partir do mesmo dia de referência, 12/12.
- Etiquetas de sucesso e atenção.
- Selo Desenho-alvo.
- Fontes.

### Registrado, sem correção (pequeno ou exige decisão)

1. **Cinza terciário:** há quatro tons parecidos para texto desativado ou de apoio (#8A9AAD, #9AAABB, #8496A9, #8A9AAB), e alguns ficam abaixo do contraste 4.5:1. Sugestão: um único tom derivado na paleta, para texto de apoio que passe no contraste.
2. **Azul de hover/pressionado:** #0047B3 na maioria; o Calendário usa #00449F e o Login #004BC0. Sugestão: fixar #0047B3.
3. **Verde do texto de sucesso no Login:** #0E6B44, contra #0E7A4D nos demais. Fica para o Login, que já foi homologado em 12/12.
4. **Etiqueta neutra:** #EEF2F6 sobre #4A5B6E em Encontros e Alpinistas; Início usa névoa e o Calendário tem um caso em #EEF1F4.
5. **Título das folhas:** 18 px em Alpinistas e Início, 19 px em Encontros.
6. **Situação do AVC:** "Agendado" na lista de Encontros, mas com data provisória (asterisco) no Calendário. As datas já batem; falta escolher a situação de exemplo.
7. **[Proposta] no Calendário:** a etiqueta das telas novas aparece em azul suave (`CelEditor`, `CelNovo`), enquanto Encontros e Login usam âmbar. Ficou para a próxima passada do Calendário, porque também aparece em quadros de desktop que esta conferência não reabriu.

## 4. Versões desktop e mobile por módulo

| Módulo | Desktop | Celular |
|---|---|---|
| Login | Tela A e estados | Tela, sessão encerrada e prancha de estados |
| Início | Fichas, Diretoria, Suporte e as 7 demais pastas; seletores; consulta; Suporte agindo; contas (referência) | Os mesmos, todos com versão de celular |
| Encontros | Lista, Visão geral, Encontristas, Pré-Encontro (com autorização e dados faltantes), Equipe e Formação, Propostas MME, Quadrante, Fotos, painéis, estados | Todos, em 13 pranchas novas e 5 existentes |
| Alpinistas | Lista completa e resumida, consulta rápida (incluindo Formação), ficha completa e resumida (incluindo Formação), cadastro, duplicidade, ações, exclusão, estados | Todos |
| Calendário | Mês, ano, painel, editor, novo compromisso (incluindo Acampamento), exportação, consulta por pasta, chegada | Todos |
| Inscrição pública | Padrão desktop (vale para todas as etapas) | Etapas 1 a 5, confirmação, ESPPA e estados |

## 5. Telas existentes preservadas

Todas as telas aprovadas até 12/12 continuam no lugar. Algumas mudaram só para padronizar dados fictícios ou de forma mínima, com o motivo registrado:
- Encontros: `PreEncontro` (botão "Completar dados") e AVC em `Main` e `ListaCelular`.
- Alpinistas: `Cadastro` (campos protegidos na edição) e um nome de palestra em `Ficha` e `PainelRapido`.
- Calendário: ESPPA e Acampamento nas grades; "Por" com pessoa · pasta na exportação.
- Visual definitivo: etapa 4 voltou ao Sim/Não da R3C.

Os boards antigos do Visual definitivo (Dashboard, Workspace, Alpinistas, Dashboard no celular) estão marcados como **histórico**, com o canvas que os substituiu. Nada foi apagado. Os PDFs do Quadrante e do Calendário não foram tocados.

## 6. Telas que ficaram pendentes e o motivo

- **Login:**
  - a ilustração da montanha continua provisória (depende de arte nova);
  - a alternativa B não tem celular (não foi escolhida).
- **Início:**
  - detalhe, edição e "Nova conta" nas Contas de acesso dependem das regras de contas;
  - a Liturgia continua em preparação;
  - os estados seguem as pranchas compartilhadas.
- **Encontros:**
  - o formulário de nome e cor do grupo depende da lista de cores;
  - a configuração das inscrições, cancelar sessão, retirar do trabalho e a versão anterior do Quadrante no celular seguem padrões já desenhados.
- **Alpinistas:** a duplicidade por CPF e a consulta rápida da Formação no celular seguem telas equivalentes.
- **Calendário:** a chegada no celular, as variantes ESPPA e AVC do formulário e o editor em agendamento seguem padrões já desenhados.
- **Inscrição pública:**
  - a edição e o cancelamento pela própria pessoa estão previstos na R3C, mas sem mecanismo de acesso definido;
  - o texto final de consentimento ainda está pendente.

## 7. Pendências para o ARCH (só técnicas e de regra)

A lista completa, com detalhes, está em cada relatório por canvas. Aqui vai o agrupamento por tema, para encaminhar de uma vez.

**Acesso, contas e permissões**
- Formato do usuário pessoal.
- Relação entre 403 e conta sem pasta.
- Limite de tentativas.
- Motivo de saída e sessão vencida no redirecionamento.
- MFA.
- Regras das contas de acesso.
- Pastas que a Diretoria pode consultar.
- Consulta sem herdar permissões.
- "Agir como" com auditoria.
- Troca de vínculo na sessão.
- Permissões por pasta no celular.
- Sessão longa no Pré-Encontro.

**Dados protegidos**
- Autorização específica de saúde.
- Quando o motivo é exigido e qual lista de motivos vale.
- Auditoria do "Mostrar" do CPF.
- Como revelar dados na edição sem expor o contrato.
- Quem vê o cadastro duplicado.

**Cadastro de Alpinista**
- Exclusão definitiva: vínculos, cascata e retenção.
- Se inativar pede motivo.
- Campos de "Dados que faltam".
- Destino dos cadastros com "Confirmado".
- Histórico formativo sem pessoa.
- Foto pela câmera.
- Filtros, ordenação e paginação no servidor.
- "Carregar mais" no lugar de páginas.

**Encontros**
- Registro da autorização excepcional e a idade de referência.
- Gravar dados faltantes a partir do Pré-Encontro.
- Grupo sem presença.
- Contato com palestrante separado da sessão.
- Situação "indicação aproveitada" do MME.
- Fotos por etapa: etapa, sem classificação, substituição e limites.
- Cores dos grupos.
- Valores do filtro Origem.

**Início:** agregados que ainda não existem:
- contagens semanais;
- fora da faixa;
- inventário por Encontro;
- violeiros indicados.

Falta confirmar também a etapa "Em preparação" com inscrições abertas e a saudação "Olá, [pasta]".

**Calendário**
- Link direto do "Ver no Calendário".
- Ordem das seções da agenda.
- Esconder o Pré-Encontro no Acampamento.
- Confirmação ao cancelar e adiar.
- Dias travados no contrato.
- Contagem de alterações não salvas.
- Autoria das publicações.
- Filtros "em breve".
- Prévia do PDF no celular.

**Inscrição pública**
- Estado civil (só solteiro e casado no backend).
- Idade de referência para menor.
- Responsável no ESPPA.
- Parentesco como lista ou texto.
- CEP, máscaras e consentimento.
- Erros de envio distintos.
- Captcha.
- Nenhuma resposta de saúde pré-marcada.

**Documentação:** `IDENTIDADE_VISUAL.md` ainda descreve o acesso único por pasta e o texto antigo do login (registro à parte, sem reescrever o histórico).

## 8. Roteiro de homologação visual por módulo

Sugestão: um módulo por vez, nesta ordem, marcando aprovado ou ajustar em cada item.

1. **Fundamentos (Visual definitivo):**
   - paleta, tipografia, ícones e Navegação A;
   - conferir que os boards antigos estão marcados como histórico.
2. **Login:**
   - tela A;
   - prancha de estados no desktop e, ao lado, no celular: mesmos textos, mesmas cores de aviso;
   - sessão encerrada preservada.
3. **Início:**
   - Visão geral e a nota "modelo comum do celular";
   - Fichas (referência);
   - Diretoria (seletor e consulta com faixa azul);
   - Suporte (faixa "Modo Suporte" e Contas de acesso como referência);
   - as 7 pastas, desktop ao lado do celular, conferindo os selos Desenho-alvo.
4. **Encontros:**
   - lista e Visão geral;
   - Encontristas;
   - Pré-Encontro (grupos antes do dia, autorização excepcional e dados faltantes);
   - Equipe e Formação (equipes → convites → formação e presença → propostas do MME);
   - Quadrante;
   - Fotos;
   - painéis, estrutura e estados.
   - Conferir o véu das folhas (agora igual ao dos outros canvases) e o AVC em 26 a 28 de março.
5. **Alpinistas:**
   - Lista (completa, resumida, consulta rápida e Formação);
   - Ficha (completa, resumida, Formação, exclusões);
   - Cadastro (seções, validação, campos protegidos, duplicidade);
   - Painéis e estados.
6. **Calendário:**
   - mês e ano (ESPPA em junho, Acampamento em outubro);
   - painel (consulta por pasta e chegada);
   - editor (o diálogo de cancelar agora no padrão destrutivo comum);
   - novo compromisso (Acampamento sem Pré-Encontro);
   - exportação no celular.
7. **Inscrição pública:** etapa 1 → 2 → 3 → 4 → revisão → confirmação; depois ESPPA, estados e desktop.
8. **Por último:** a navegação inferior e o cabeçalho de pessoa + pasta em uma tela de celular de cada canvas, lado a lado.

## 9. Anexo — inscrição pública (canvas Visual definitivo)

### Retificação de 15/12

No ajuste da manhã, eu tinha incluído "Prefiro não informar" em alergia, intolerância e medicamento. A R3C define essas três como Sim/Não; só a pergunta de neurodivergência tem "Prefiro não informar". A inclusão foi desfeita. O relatório `RELATORIO_AJUSTES_VISUAL_DEFINITIVO_2026-12-12.md` ganhou uma nota de retificação e continua como registro.

### Artboards novos

| Artboard | Conteúdo |
|---|---|
| Etapa 1 — Sobre você | Nome, apelido (opcional), nascimento, CPF (opcional); WhatsApp e e-mail, com pelo menos um |
| Etapa 2 — Endereço e responsável | Endereço completo; seção Responsável legal, só para menores, com o CPF do responsável separado do participante |
| Etapa 3 — Sacramentos e origem | Batismo, Primeira Comunhão e Crisma com Sim/Não/Não sei; "Como conheceu", com "Outro" pedindo texto |
| Etapa 5 — Revisão | Seções com "Editar", cuidado com cadeado, espaço do consentimento, "Voltar e editar" e "Finalizar inscrição" |
| Confirmação | "Inscrição enviada com sucesso.", sem identificador interno |
| ESPPA · Etapa 2 | Casado(a) com cônjuge; solteiro(a) com pessoa de referência; sem CPF nem e-mail |
| Estados | Validação com resumo e erro no campo; envio em andamento; erro no envio com os dados mantidos; inscrições encerradas |
| Desktop | Etapas numeradas à esquerda e formulário em duas colunas; empilha em telas estreitas |

A etapa 4 foi preservada, com Sim/Não nas três perguntas binárias.