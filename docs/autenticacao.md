# Autenticação

Implementação do fluxo de login/refresh token no front-end, consumindo a API de autenticação do backend Spring Boot.

## Contrato da API

Base: `http://localhost:8080/auth`

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | `/auth/login` | Autentica e retorna `accessToken` + `refreshToken` |
| POST | `/auth/refresh` | Renova o `accessToken` usando o `refreshToken` |

```json
POST /auth/login
{ "email": "admin@email.com", "senha": "admin123" }

200 OK
{ "accessToken": "...", "refreshToken": "..." }
```

## O que foi implementado

| Arquivo | Responsabilidade |
|---|---|
| `core/models/auth.model.ts` | `LoginRequest`, `LoginResponse`, `RefreshRequest` |
| `core/services/auth.service.ts` | `login()`, `refresh()`, `logout()`; tokens persistidos em `localStorage` (`accessToken`, `refreshToken`); `isAuthenticated` como `computed()` |
| `core/interceptors/auth.interceptor.ts` | Anexa `Authorization: Bearer {accessToken}` em toda requisição (exceto as de `/auth/*`); em resposta `401`, dispara `/auth/refresh` automaticamente, deduplica refreshs concorrentes (várias requests em paralelo recebendo 401 compartilham a mesma chamada de refresh) e reenvia a requisição original com o novo token; se o refresh falhar (ou não houver `refreshToken`), desloga e redireciona para `/login` |
| `core/guards/auth.guard.ts` | `CanActivateFn` — bloqueia acesso às rotas de `pessoas` sem sessão ativa, redirecionando para `/login?returnUrl=<rota-original>` |
| `features/auth/login/login.component.ts/html/scss` | Formulário reativo de login (e-mail + senha); após sucesso navega para `returnUrl` (lido via `input()`, populado pelo `withComponentInputBinding()` a partir do query param) ou `/pessoas` por padrão |

### Mudanças em arquivos existentes
- `app.routes.ts` — rota pública `/login`; `canActivate: [authGuard]` em todas as rotas de `pessoas`
- `app.config.ts` — registrado `authInterceptor` **depois** de `errorInterceptor` na lista (`withInterceptors([errorInterceptor, authInterceptor])`), para que o `authInterceptor` receba o erro HTTP bruto (com `status` original) antes da conversão para `ApiError` — necessário para detectar `401` de forma confiável
- `app.component.ts` — links de navegação e botão "Sair" só aparecem quando `authService.isAuthenticated()` é verdadeiro

### Decisões de armazenamento
- `accessToken` e `refreshToken` em `localStorage` (não há SSR no projeto, então é seguro ler no construtor do service)
- Sem JWT decode/expiração client-side — a expiração é detectada reativamente via resposta `401` do backend

## Roteiro de testes manuais

Login básico e navegação por rota protegida já foram validados. Falta cobrir:

- [ ] **Sessão persiste após F5** — logar, dar refresh na página em `/pessoas`, confirmar que não volta para `/login`
- [ ] **Acesso direto a rota protegida sem login** — abrir `/pessoas` (ou `/pessoas/nova`) em aba anônima/sem token; deve redirecionar para `/login?returnUrl=/pessoas`, e após logar deve voltar para a rota original
- [ ] **Credenciais inválidas** — login com senha errada deve mostrar mensagem de erro no formulário sem travar a tela
- [ ] **Renovação automática de access token** — expirar/invalidar manualmente o `accessToken` no `localStorage` (ou aguardar expiração real) e fazer uma ação (ex: listar pessoas); a requisição deve renovar via `/auth/refresh` de forma transparente e completar com sucesso, sem o usuário perceber
- [ ] **Múltiplas requisições simultâneas com token expirado** — ex: entrar em `/pessoas/:id/editar` (que dispara mais de um request) com access token expirado; deve ocorrer **apenas um** POST `/auth/refresh` na aba Network, não um por requisição
- [ ] **Refresh token expirado/inválido** — forçar falha do `/auth/refresh` (ex: apagar/corromper o `refreshToken` no `localStorage`) e disparar uma ação autenticada; deve deslogar e redirecionar para `/login` automaticamente
- [ ] **Logout** — clicar em "Sair" limpa `localStorage` (`accessToken`/`refreshToken`), esconde a navegação e bloqueia novamente rotas de `pessoas`
- [ ] **Erro de rede/backend fora do ar** — com o backend desligado, o login deve mostrar mensagem de erro genérica (via `error.interceptor.ts`) em vez de travar
