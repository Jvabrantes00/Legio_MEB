# SIA/MEB — Agent Guide

## Projeto

- Sistema de gestão interna do MEB.
- O nome oficial da pessoa no domínio é **Alpinista**.
- Não trate o sistema como um CRUD simples: há histórico, encontros, funções,
  autorização por papel e dados pessoais sensíveis.

## Stack

Backend:

- Python 3.12
- Django 5.2
- Django REST Framework
- PostgreSQL
- SimpleJWT

Frontend:

- Next.js 16 com App Router
- React 19
- TypeScript
- Tailwind CSS
- Vitest

## Estrutura

- `backend/`: API, domínio, autorização, auditoria e camada de legado.
- `frontend/`: interface, BFF, sessão e contratos de apresentação.
- `docs/`: estado, arquitetura e matriz de autorização.

## Estado atual

- A Fase 0 está concluída e a implementação R.3I do Roadmap
  Re-baseline está em andamento.
- Antes de propor ou executar novos blocos, consulte
  `docs/PROJECT_STATE.md` e o plano detalhado correspondente.
- Pendências e prioridades não devem ser inferidas a partir de snapshots
  históricos. Não replique o roadmap inteiro neste arquivo.

> Nota de 2026-12-16: o texto acima descreve o estado de uma fase anterior e é
> preservado como registro histórico. O estado vigente está em
> `docs/HANDOFF.md` e `docs/PROJECT_STATE.md` (atualizações de 2026-12-15). A
> Gestão de Encontros (GE-1 a GE-8) está encerrada com as ressalvas ali
> registradas. O layout definitivo foi homologado visualmente em 15/12/2026 e
> **a implementação do layout não está autorizada**. Decisões, retificações e
> pendências do layout: `docs/design/LAYOUT_HOMOLOGACAO_2026-12-15.md`; norma
> visual: `docs/decisions/ADR-003-identidade-visual.md` e
> `docs/design/IDENTIDADE_VISUAL.md`.

## Regras críticas

- Autorização é **default deny**.
- Suporte é papel de negócio; superuser Django é bypass técnico separado.
- JWT nunca deve ser lido pelo client.
- O browser acessa Django por meio do BFF do Next.js.
- Access e refresh ficam em cookies HttpOnly.
- CSRF usa double-submit e comparação exata de Origin.
- Nunca relaxe CSRF para acomodar DevTunnel.
- Nunca hardcode URL de DevTunnel.
- `.env` e `.env.local` nunca entram no Git.
- Mídia protegida não pode ser publicada diretamente por `/media`.
- Contratos summary/full são fronteiras de privacidade, não conveniência de UI.
- Semântica HTTP preservada:
  - `400`: validação ou contrato inválido;
  - `401`: não autenticado;
  - `403`: autenticado sem permissão;
  - `404`: recurso ausente ou nested mismatch;
  - `405`: método não permitido.

## Fluxo de trabalho

Antes de qualquer tarefa, execute:

```bash
git status --short
git branch --show-current
git log -1 --oneline
```

- Não faça commit sem solicitação e revisão.
- Preserve mudanças existentes que não pertençam à tarefa.
- Evite `git add .`.
- Evite refatoração ampla fora do escopo.
- Não reabra decisões estabilizadas sem bug reproduzível ou nova evidência.
- Não invente regras de negócio.
- Durante a Fase 1, não modifique contratos estabilizados da Fase 0 como efeito
  colateral da remodelagem. Se uma mudança exigir quebra de contrato, documente
  impacto, migration, compatibilidade e testes antes de implementá-la.

## Sandbox and PostgreSQL

- Mantenha dentro da sandbox as operações normais do repositório: leitura,
  edição, criação e remoção de arquivos no repo, inspeção de código, `git
  status`, `git diff`, `git diff --check` e criação de migrations ou testes
  enquanto não houver necessidade de acesso ao banco.
- Não use Full Access como solução genérica.
- O PostgreSQL local não está acessível dentro da sandbox atual. Quando um
  comando realmente precisar desse recurso do host, solicite aprovação pontual
  para executá-lo fora da sandbox. Isso inclui `python manage.py migrate`,
  testes Django que exigem banco, queries explícitas de validação e comandos de
  profiling que consultem PostgreSQL.
- Ao pedir escalada, identifique o comando, explique que o motivo é o acesso ao
  PostgreSQL ou a outro recurso do host, solicite o menor escopo possível, não
  inclua comandos não relacionados e retorne à sandbox normal em seguida.
- Nunca execute fora da sandbox operações simples de arquivo dentro do
  repositório.
- Se uma operação normal do workspace for bloqueada, não use Full Access
  automaticamente: mostre o erro e investigue a causa antes de ampliar
  permissões.
- Não enfraqueça AppArmor, user namespaces ou outras proteções do host como
  workaround automático.

## Prevenção de esgotamento de recursos (INC-ENOSPC-01)
Valem para qualquer agente que execute ou escreva scripts e testes neste repositório.
Estas regras só restringem; não concedem permissão nem substituem autorização. Valem também para agentes temporários.
1. Sem repetição aberta. Toda tentativa tem número máximo fixo; esgotado, aborta.
2. Todo script que cria arquivos, pastas ou processos declara antes o máximo esperado e o confere.
3. A parte que cria recursos é ensaiada em escala pequena antes da primeira execução real.
4. Toda execução tem prazo imposto de fora do script (systemd ou timeout). Segundo plano sem prazo é proibido.
5. Execução de código de teste roda no isolamento e em unidade com teto de memória, processos e duração.
6. Antes de executar: conferir espaço, inodes (`df -i`) e memória, com piso declarado; abaixo dele, não executar.
7. Consumo anormal interrompe a execução inteira, preparação inclusive.
8. Quem inicia acompanha o término e confere o resultado antes de seguir.
9. Falha, aborto ou resultado inválido: parar. Sem nova tentativa automática.
10. Limpeza só por critério exato, sem remoção recursiva; em incidente, avisar o humano antes de apagar.
11. Separar nos relatórios o que o sistema operacional impõe do que o código apenas confere.
12. Incidente é comunicado de imediato, registrado no ledger e não é remediado sem autorização.

Pisos padrão, salvo valor mais restritivo no pacote: uso de disco e de inodes abaixo de 90%, ao menos 1.000.000 de inodes livres e 2 GiB de memória disponível. Os pisos são conferidos no ambiente efetivo de execução. Nenhum agente pode flexibilizá-los por conta própria.

O isolamento é o definido no pacote autorizado. Sem essa definição, o agente não executa código de teste e entrega o comando ao humano.

## Testes

- Implemente o código solicitado e crie ou atualize os testes automatizados
  necessários, mas não execute por padrão a suíte backend completa, a suíte
  frontend completa, o build de produção nem testes PostgreSQL/concurrency.
- Entregue ao usuário os comandos exatos para executar manualmente as
  validações que não foram rodadas.
- Suítes completas e testes reais em PostgreSQL ficam reservados para
  checkpoints explícitos e são executados manualmente pelo usuário.
- Validações baratas podem ser executadas quando apropriado: `git diff
  --check`, `python manage.py check` e `python manage.py makemigrations
  --check --dry-run`.
- Execute um teste focado e pequeno somente quando ele for necessário para
  investigar uma falha, materialmente útil para validar uma implementação
  específica ou solicitado explicitamente pelo usuário.
- Quando o usuário fornecer uma falha de teste, investigue a falha específica,
  evite repetir suítes inteiras e execute, se necessário, apenas o menor teste
  relevante.

Comandos para execução manual da suíte backend completa:

```bash
cd backend
./.venv/bin/python manage.py test --settings=setup.test_settings
./.venv/bin/python manage.py check
./.venv/bin/python manage.py makemigrations --check --dry-run
```

Comandos para execução manual das validações frontend completas:

```bash
cd frontend
npm test
npm run lint
npx tsc --noEmit --incremental false
npm run build
```

## Documentação

- Arquitetura atual: `docs/ARCHITECTURE.md`.
- Estado, decisões e roadmap: `docs/PROJECT_STATE.md`.
- Fechamento histórico da Fase 0: `docs/PHASE_0_CLOSURE.md`.
- Autorização implementada: `docs/AUTHORIZATION_MATRIX.md`.
- Regras específicas adicionais: `backend/AGENTS.md` e
  `frontend/AGENTS.md`.

## Context loading

Use `docs/00_HOME.md` como roteador da documentação do projeto.

- Leia e aplique sempre os `AGENTS.md` que alcançam a tarefa.
- Não leia toda a pasta `docs/` por padrão.
- Carregue apenas os documentos necessários para a tarefa atual.
- Não releia documentação já suficientemente presente no contexto da sessão.
- Para tarefas backend, aplique também `backend/AGENTS.md`.
- Para tarefas frontend, aplique também `frontend/AGENTS.md`.

Antes de ampliar a leitura:

1. identifique o escopo da tarefa;
2. consulte somente os documentos relevantes;
3. leia os arquivos diretamente relacionados;
4. amplie a investigação apenas diante de evidência de necessidade.

Essa orientação reduz leitura desnecessária; ela não substitui nem enfraquece
as regras de segurança, Git, testes, compatibilidade e autorização deste guia.
