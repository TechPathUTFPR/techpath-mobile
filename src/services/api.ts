import { env } from '../config/env';
import { ApiError, defaultMessage, errorFromResponse } from './apiError';
import { getToken } from './tokenStorage';

export { ApiError } from './apiError';

const TIMEOUT_MS = 15000;

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type Options = {
  method?: Method;
  body?: unknown;
  /** Envia o token do usuário (padrão true). */
  auth?: boolean;
  timeoutMs?: number;
};

let onUnauthorized: (() => void) | null = null;

/**
 * Registra quem trata a sessão expirada (o AuthProvider). Qualquer 401 em uma
 * rota autenticada encerra a sessão e o guard de rotas leva ao Login.
 */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler;
}

/**
 * Cliente HTTP do backend TechPath: base URL do .env, JSON, timeout, token
 * Bearer e erros padronizados (ApiError). Devolve o corpo já convertido.
 */
export async function apiRequest<T>(path: string, options: Options = {}): Promise<T> {
  const { method = 'GET', body, auth = true, timeoutMs = TIMEOUT_MS } = options;
  if (!env.apiUrl) throw new ApiError('config', defaultMessage('config'));

  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (auth) {
    const token = await getToken();
    if (!token) {
      onUnauthorized?.();
      throw new ApiError('unauthorized', defaultMessage('unauthorized'), 401);
    }
    headers.Authorization = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  let response: Response;
  try {
    response = await fetch(`${env.apiUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    });
  } catch {
    throw new ApiError('network', defaultMessage('network'));
  } finally {
    clearTimeout(timer);
  }

  const text = await response.text().catch(() => '');
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    const error = errorFromResponse(response.status, data);
    if (auth && error.kind === 'unauthorized') onUnauthorized?.();
    throw error;
  }
  return data as T;
}
