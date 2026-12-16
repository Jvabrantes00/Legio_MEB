# Login

**Estado do desenho:** Painel A aprovado; montanha provisória.
**Baseline de leitura:** `c99eaeda525eca542576a77e157f911a936cef35` (`sia/gestao-encontros`).
**Escopo:** documentação; não autoriza implementação. As etiquetas classificam capacidade, não aprovação visual.

## Objetivo
Autenticar usuário e informar estados sem expor dados internos.

## Quem vê
Público, sem menu ou dados do sistema. Credenciais de usuário atuais; acesso único por pasta ainda [Proposta].

## Referências
- [[../IDENTIDADE_VISUAL]] — Login.
- [[../../decisions/ADR-003-identidade-visual]] e [[../../AUTHORIZATION_MATRIX]].
- `frontend/src/app/login/page.tsx`.
- `frontend/src/app/api/auth/login/route.ts`.
- `frontend/src/proxy.ts`.
- `frontend/src/components/SiaSessionProvider.tsx`.
- `frontend/src/lib/sia-capabilities.ts`.

## Elementos e capacidade
| Capacidade | Elemento | Dependência / fronteira | Risco GE-8 | Decisão necessária |
|---|---|---|---|---|
| [Existe] | Usuário/senha, entrar, validação, 401 e 502, Entrando com campos travados | BFF login, sessão HttpOnly/CSRF | Alto: autorização, integridade ou privacidade | Nenhuma regra nova; validar visual |
| [Proposta] | Painel A navy, cartão névoa, símbolo, mostrar/ocultar e erro por campo (validação existe) | Design; confirmar detalhes atuais sem mudar autenticação | Baixo: apresentação | Validar visual; trocar ilustração provisória |
| [Proposta] | Sessão terminou com retorno à origem, aviso Você saiu | Proxy/redirect; logout invalida token [Backend] | Alto: autorização, integridade ou privacidade | Definir retorno seguro sem open redirect |
| [Proposta] | Muitas tentativas (usuário/IP) e acesso sem pasta 403 | Throttling e autorização; não confundir 401/403 | Alto: autorização, integridade ou privacidade | Pacote de segurança e contrato |
| [Proposta] | Texto Use o acesso da sua pasta e redefinir com Suporte | Acesso por usuário/papéis hoje | Alto: autorização, integridade ou privacidade | Resolver identidade antes de prometer conta compartilhada |

## Estados
[Existe] vazios (mensagem única), 401, entrando, 502. [Proposta] erro por campo, sessão terminou, saiu, throttling e aviso 403. Sem recuperação email, lembrar-me extra, Google ou criação de conta.

## Celular
[Proposta] topo navy símbolo, cartão sobreposto, campos 50px/16px; desktop 48px e autocomplete username/current-password.

## Perguntas em aberto
Qual ilustração definitiva? Política de throttling e recuperação de sessão? Conta por pasta? Mostrar/Ocultar verificar na UI.
