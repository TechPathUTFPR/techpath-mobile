import { ApiError, apiRequest } from './api';
import { ApiUser, Session, startSession } from './session';
import { deriveNameFromEmail } from '../utils/userName';

type AuthResponse = { accessToken: string; user: ApiUser };

function assertAuthResponse(data: unknown): AuthResponse {
  const r = data as Partial<AuthResponse> | null;
  if (!r || typeof r.accessToken !== 'string' || !r.user || typeof r.user.id !== 'string') {
    throw new ApiError('server', 'Resposta inesperada do servidor. Tente novamente.');
  }
  return r as AuthResponse;
}

/**
 * Login REAL: POST /users/login { email, password } → { accessToken, user }.
 * (O antigo "login simulado" foi removido — SCRUM-55.)
 */
export async function loginWithEmail(email: string, password: string): Promise<Session> {
  try {
    const data = await apiRequest<unknown>('/users/login', {
      method: 'POST',
      auth: false,
      body: { email: email.trim(), password },
    });
    const { accessToken, user } = assertAuthResponse(data);
    return startSession(accessToken, user);
  } catch (error) {
    if (error instanceof ApiError && (error.kind === 'unauthorized' || error.kind === 'not_found')) {
      throw new ApiError('unauthorized', 'E-mail ou senha incorretos.', error.status);
    }
    throw error;
  }
}

/**
 * Cadastro REAL: POST /users/register { name, email, password }.
 * O Figma não tem campo de nome: enviamos um nome provisório derivado do e-mail,
 * que o usuário pode trocar em Editar Cadastro.
 */
export async function registerWithEmail(email: string, password: string): Promise<Session> {
  try {
    const data = await apiRequest<unknown>('/users/register', {
      method: 'POST',
      auth: false,
      body: { name: deriveNameFromEmail(email), email: email.trim(), password },
    });
    const { accessToken, user } = assertAuthResponse(data);
    return startSession(accessToken, user);
  } catch (error) {
    if (error instanceof ApiError && error.kind === 'conflict') {
      throw new ApiError('conflict', 'Este e-mail já está cadastrado. Toque em "Entre aqui" para fazer login.', 409);
    }
    throw error;
  }
}
