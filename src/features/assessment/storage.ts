import { ApiHistoricoItem, AssessmentResult } from './types';

/** Interface mínima de armazenamento (AsyncStorage no app; em memória nos testes). */
export interface KeyValueStorage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
}

/**
 * PERSISTÊNCIA LOCAL (cache por usuário) — complementa a persistência remota:
 *  - history: última lista de avaliações recebida do servidor (abre offline);
 *  - results: resultados já abertos (o Resultado Completo funciona offline);
 *  - favorites: ids favoritados — existe SÓ neste aparelho (CRUD local).
 * Senhas e tokens NUNCA ficam aqui (token fica no SecureStore).
 */
export type UserCache = {
  version: 2;
  history: ApiHistoricoItem[];
  results: Record<string, AssessmentResult>;
  favorites: string[];
  syncedAt: string | null;
};

const KEY_PREFIX = 'techpath.cache.v2:';

export const emptyCache = (): UserCache => ({ version: 2, history: [], results: {}, favorites: [], syncedAt: null });

const isHistoryItem = (x: unknown): x is ApiHistoricoItem => {
  const h = x as Partial<ApiHistoricoItem> | null;
  return !!h && typeof h.id === 'string' && typeof h.concluidaEm === 'string' && Array.isArray(h.areasPrincipais);
};

/** Lê o cache. Ausente ou corrompido => vazio (nunca quebra o app). */
export async function loadUserCache(storage: KeyValueStorage, userKey: string): Promise<UserCache> {
  const raw = await storage.getItem(KEY_PREFIX + userKey);
  if (!raw) return emptyCache();
  try {
    const data = JSON.parse(raw) as Partial<UserCache>;
    if (data.version !== 2) return emptyCache();
    return {
      version: 2,
      history: Array.isArray(data.history) ? data.history.filter(isHistoryItem) : [],
      results: data.results && typeof data.results === 'object' ? data.results : {},
      favorites: Array.isArray(data.favorites) ? data.favorites.filter((f) => typeof f === 'string') : [],
      syncedAt: typeof data.syncedAt === 'string' ? data.syncedAt : null,
    };
  } catch {
    return emptyCache();
  }
}

export async function saveUserCache(storage: KeyValueStorage, userKey: string, cache: UserCache): Promise<void> {
  await storage.setItem(KEY_PREFIX + userKey, JSON.stringify(cache));
}

/** Remove uma avaliação do cache (após DELETE no servidor). */
export function removeFromCache(cache: UserCache, id: string): UserCache {
  const { [id]: _removed, ...results } = cache.results;
  return {
    ...cache,
    history: cache.history.filter((h) => h.id !== id),
    results,
    favorites: cache.favorites.filter((f) => f !== id),
  };
}
