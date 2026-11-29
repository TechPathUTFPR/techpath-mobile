import { ApiError, apiRequest } from './api';
import { isTokenExpired, isUserToken, userKeyOf } from './sessionRules';
import { SessionUser, clearToken, clearUser, getToken, getUser, saveToken, saveUser } from './tokenStorage';

export type { SessionUser };

export type Session = { token: string; user: SessionUser };

/** Formato de usuário devolvido pelo backend. */
export type ApiUser = { id: string; name: string; email: string; createdAt?: string };

export const toSessionUser = (user: ApiUser): SessionUser => ({
  id: user.id,
  name: user.name,
  email: user.email,
});

/** Inicia (ou renova) a sessão: token no SecureStore + dados do usuário. */
export async function startSession(token: string, user: ApiUser): Promise<Session> {
  const sessionUser = toSessionUser(user);
  await saveToken(token);
  await saveUser(sessionUser);
  return { token, user: sessionUser };
}

/** Sessão salva no aparelho (sem consultar o servidor) ou null. */
export async function getSession(): Promise<Session | null> {
  const [token, user] = await Promise.all([getToken(), getUser()]);
  if (!token || !user) return null;
  if (!isUserToken(token) || isTokenExpired(token)) return null;
  return { token, user };
}

export type RestoreResult =
  | { status: 'signedIn'; session: Session; offline: boolean }
  | { status: 'signedOut' };

/**
 * SESSÃO PERSISTENTE: ao abrir o app, reaproveita o token salvo.
 *  - token ausente, de admin ou vencido → sai;
 *  - GET /users/me ok → entra e atualiza nome/e-mail;
 *  - 401 → token revogado/inválido: sai;
 *  - sem rede → entra em modo offline com os dados salvos (o app mostra o cache).
 */
export async function restoreSession(): Promise<RestoreResult> {
  const saved = await getSession();
  if (!saved) {
    await signOut();
    return { status: 'signedOut' };
  }
  try {
    const me = await apiRequest<ApiUser>('/users/me');
    const user = toSessionUser(me);
    await saveUser(user);
    return { status: 'signedIn', session: { token: saved.token, user }, offline: false };
  } catch (error) {
    if (error instanceof ApiError && (error.kind === 'unauthorized' || error.kind === 'not_found')) {
      await signOut();
      return { status: 'signedOut' };
    }
    return { status: 'signedIn', session: saved, offline: true };
  }
}

/**
 * Encerra a sessão NESTE aparelho: apaga o token e os dados de sessão.
 * O backend usa JWT sem estado (não há logout no servidor); o token expira
 * sozinho (JWT_EXPIRES_IN, padrão 7 dias).
 */
export async function signOut(): Promise<void> {
  await Promise.all([clearToken(), clearUser()]);
}

/** Chave dos dados guardados no aparelho para este usuário. */
export function getUserKey(session: Pick<Session, 'user'>): string {
  return userKeyOf(session.user);
}
