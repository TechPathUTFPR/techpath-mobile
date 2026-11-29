import { KeyValueStorage } from '../assessment/storage';
import { ProgressStore, TrailDef, TrailStore } from './types';

const KEY_PREFIX = 'techpath.trails.v1:';

export const emptyTrailStore = (): TrailStore => ({ version: 1, progress: {}, favorites: [] });

const cleanFavorites = (raw: unknown): string[] =>
  Array.isArray(raw) ? [...new Set(raw.filter((id): id is string => typeof id === 'string'))] : [];

/** Mantém só entradas bem formadas: trailId -> (stepId -> texto de data). */
function cleanProgress(raw: unknown): ProgressStore {
  const out: ProgressStore = {};
  if (typeof raw !== 'object' || raw === null) return out;
  Object.entries(raw as Record<string, unknown>).forEach(([trailId, steps]) => {
    if (typeof steps !== 'object' || steps === null) return;
    const clean: Record<string, string> = {};
    Object.entries(steps as Record<string, unknown>).forEach(([stepId, at]) => {
      if (typeof at === 'string') clean[stepId] = at;
    });
    out[trailId] = clean;
  });
  return out;
}

/** Lê o progresso do usuário. Ausente ou corrompido => vazio (nunca quebra o app). */
export async function loadTrailStore(storage: KeyValueStorage, userKey: string): Promise<TrailStore> {
  const raw = await storage.getItem(KEY_PREFIX + userKey);
  if (!raw) return emptyTrailStore();
  try {
    const data = JSON.parse(raw) as Partial<TrailStore>;
    if (data.version !== 1) return emptyTrailStore();
    return { version: 1, progress: cleanProgress(data.progress), favorites: cleanFavorites(data.favorites) };
  } catch {
    return emptyTrailStore();
  }
}

export async function saveTrailStore(storage: KeyValueStorage, userKey: string, store: TrailStore): Promise<void> {
  await storage.setItem(KEY_PREFIX + userKey, JSON.stringify(store));
}

// ---------------------------------------------------------------------------
// Trilhas geradas pela IA (cópia local para abrir offline)
// ---------------------------------------------------------------------------

const AI_KEY_PREFIX = 'techpath.aitrails.v1:';

const isTrail = (t: unknown): t is TrailDef => {
  const x = t as Partial<TrailDef> | null;
  return !!x && typeof x.id === 'string' && x.source === 'ai' && Array.isArray(x.steps) && typeof x.areaCode === 'string';
};

export async function loadAiTrails(storage: KeyValueStorage, userKey: string): Promise<TrailDef[]> {
  const raw = await storage.getItem(AI_KEY_PREFIX + userKey);
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    return Array.isArray(data) ? data.filter(isTrail) : [];
  } catch {
    return [];
  }
}

export async function saveAiTrails(storage: KeyValueStorage, userKey: string, trails: TrailDef[]): Promise<void> {
  await storage.setItem(AI_KEY_PREFIX + userKey, JSON.stringify(trails));
}
