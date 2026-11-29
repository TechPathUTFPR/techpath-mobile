# ADR-002 — Backend próprio (NestJS) com JWT em vez de Firebase

**Status:** aceita · **Contexto:** SCRUM-55, SCRUM-56, SCRUM-61

## Contexto

O TechPath já tinha um projeto web (Next.js) e um backend NestJS com cadastro e login. O app precisa de autenticação
real, sessão persistente, telas privadas protegidas e regras de acesso aos dados.

## Alternativas consideradas

1. **Firebase Authentication + Firestore + regras do Firestore.** Menor atrito na disciplina, mas os usuários do
   web e do app ficariam em bases diferentes, e as regras de cálculo teriam de ser duplicadas.
2. **Supabase.** Postgres pronto e autenticação incluída, mas seria um terceiro backend, sem reaproveitar o NestJS.
3. **Reaproveitar o NestJS do grupo, com JWT** (escolhida).

## Decisão

- O app usa `POST /users/register` e `POST /users/login`, que devolvem um JWT (`role: "user"`, validade `JWT_EXPIRES_IN`).
- O token fica no **SecureStore** (Keychain/Keystore). Ao abrir, o app valida a sessão com `GET /users/me`.
  Sem internet, mantém a sessão salva e avisa que está offline.
- **Guarda central** em `app/_layout.tsx` com `Stack.Protected`: telas públicas (login, cadastro, redefinir senha)
  só aparecem sem sessão, e todas as outras só com sessão. Não há verificação espalhada tela a tela.
- Qualquer **401** encerra a sessão e volta ao Login.
- As "regras de acesso" equivalentes às do Firestore estão no backend: `UserJwtGuard` + verificação de dono em cada
  consulta. Detalhes em `techpath-backend/docs/regras-de-acesso.md`.

## Consequências

- (+) Uma única base de usuários para web e app.
- (+) Regras de acesso testadas (testes e2e com outro usuário → 404).
- (−) A disciplina não dá suporte ao backend, e o grupo assume esse risco.
- (−) Sem refresh token: depois de 7 dias é preciso entrar de novo. É aceitável para o escopo.
