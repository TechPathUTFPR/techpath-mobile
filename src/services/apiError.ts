/**
 * Erro padronizado das chamadas HTTP (backend TechPath e APIs externas).
 * Arquivo PURO (sem React Native) para poder ser testado.
 */
export type ApiErrorKind =
  | 'config' // EXPO_PUBLIC_API_URL ausente
  | 'network' // sem conexão / servidor fora do ar / timeout
  | 'unauthorized' // 401: token ausente, inválido ou expirado
  | 'forbidden' // 403
  | 'not_found' // 404
  | 'conflict' // 409
  | 'invalid' // 400 / 422
  | 'rate_limited' // 429
  | 'unavailable' // 502 / 503 / 504
  | 'server'; // demais 5xx / resposta inesperada

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  readonly status: number | null;
  readonly data: unknown;

  constructor(kind: ApiErrorKind, message: string, status: number | null = null, data: unknown = null) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.data = data;
  }
}

export function kindFromStatus(status: number): ApiErrorKind {
  if (status === 401) return 'unauthorized';
  if (status === 403) return 'forbidden';
  if (status === 404) return 'not_found';
  if (status === 409) return 'conflict';
  if (status === 400 || status === 422) return 'invalid';
  if (status === 429) return 'rate_limited';
  if (status === 502 || status === 503 || status === 504) return 'unavailable';
  return 'server';
}

const DEFAULT_MESSAGES: Record<ApiErrorKind, string> = {
  config: 'O endereço da API não está configurado. Defina EXPO_PUBLIC_API_URL no arquivo .env.local.',
  network: 'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
  unauthorized: 'Sua sessão expirou. Entre novamente.',
  forbidden: 'Você não tem permissão para esta ação.',
  not_found: 'Não encontrado.',
  conflict: 'Esta ação não é mais possível.',
  invalid: 'Dados inválidos.',
  rate_limited: 'Muitas tentativas seguidas. Aguarde alguns segundos e tente de novo.',
  unavailable: 'O serviço está indisponível no momento. Tente novamente mais tarde.',
  server: 'O servidor está indisponível no momento. Tente novamente mais tarde.',
};

/** Extrai a mensagem que o NestJS devolve (`message` string ou lista). */
export function serverMessage(data: unknown): string | null {
  if (typeof data !== 'object' || data === null || !('message' in data)) return null;
  const message = (data as { message: unknown }).message;
  if (typeof message === 'string' && message.trim()) return message;
  if (Array.isArray(message)) {
    const joined = message.filter((m) => typeof m === 'string').join('; ');
    return joined || null;
  }
  return null;
}

/** Monta o ApiError de uma resposta HTTP não-OK. */
export function errorFromResponse(status: number, data: unknown): ApiError {
  const kind = kindFromStatus(status);
  // Para 5xx não mostramos o texto do servidor (pode ser técnico demais).
  const useServerText = kind !== 'server';
  const message = (useServerText && serverMessage(data)) || DEFAULT_MESSAGES[kind];
  return new ApiError(kind, message, status, data);
}

export const defaultMessage = (kind: ApiErrorKind) => DEFAULT_MESSAGES[kind];

/** Mensagem amigável para qualquer erro capturado. */
export function friendlyMessage(error: unknown, fallback = 'Algo deu errado. Tente novamente.'): string {
  if (error instanceof ApiError) return error.message;
  return fallback;
}

export const isOfflineError = (error: unknown) =>
  error instanceof ApiError && (error.kind === 'network' || error.kind === 'config');
