/**
 * Regras PURAS da sessão (testáveis sem React Native).
 */
import { decodeJwtPayload } from '../utils/jwt';

/** Margem para considerar o token vencido um pouco antes (relógio do aparelho). */
const EXPIRY_SKEW_SECONDS = 30;

/** true se o JWT tem `exp` e ele já passou. Token sem `exp` não expira aqui. */
export function isTokenExpired(token: string, nowMs: number = Date.now()): boolean {
  const claims = decodeJwtPayload(token);
  const exp = claims?.exp;
  if (typeof exp !== 'number') return false;
  return exp - EXPIRY_SKEW_SECONDS <= nowMs / 1000;
}

/** Só aceita token de USUÁRIO (role "user"); o token do admin não serve no app. */
export function isUserToken(token: string): boolean {
  const claims = decodeJwtPayload(token);
  return !!claims && claims.role === 'user' && typeof claims.sub === 'string';
}

/** Chave dos dados locais do usuário (favoritos, foto, progresso): id, senão e-mail. */
export function userKeyOf(user: { id?: string | null; email?: string | null } | null): string {
  return user?.id?.trim() || user?.email?.trim().toLowerCase() || 'sem-usuario';
}
