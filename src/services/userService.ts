import { ApiError, apiRequest } from './api';
import { ApiUser, Session, signOut, startSession } from './session';

export type UpdateProfileInput = {
  name: string;
  email: string;
  /** Nova senha (opcional). Exige a senha atual. */
  password?: string;
  currentPassword?: string;
};

/**
 * PATCH /users/me — atualiza o cadastro NO SERVIDOR (SCRUM-61).
 * O backend devolve um token novo (o e-mail faz parte do token).
 */
export async function updateProfile(input: UpdateProfileInput): Promise<Session> {
  const body: Record<string, string> = { name: input.name.trim(), email: input.email.trim() };
  if (input.password) {
    body.password = input.password;
    body.currentPassword = input.currentPassword ?? '';
  }
  const data = await apiRequest<{ accessToken: string; user: ApiUser }>('/users/me', {
    method: 'PATCH',
    body,
  });
  if (!data?.accessToken || !data.user) {
    throw new ApiError('server', 'Resposta inesperada do servidor. Tente novamente.');
  }
  return startSession(data.accessToken, data.user);
}

/** DELETE /users/me — exclui a conta e as avaliações no servidor e encerra a sessão. */
export async function deleteAccount(): Promise<void> {
  await apiRequest<void>('/users/me', { method: 'DELETE' });
  await signOut();
}
