import { apiRequest } from '../../services/api';
import { AiPreferences, parseApiTrilhaIa } from './aiTrail';

/** Rotas da trilha por IA no backend (o Gemini é chamado SÓ no servidor). */
export const aiTrailApi = {
  get: async (assessmentId: string) =>
    parseApiTrilhaIa(await apiRequest<unknown>(`/avaliacoes/${assessmentId}/trilha-ia`)),
  generate: async (assessmentId: string, prefs: AiPreferences) =>
    parseApiTrilhaIa(
      await apiRequest<unknown>(`/avaliacoes/${assessmentId}/trilha-ia`, {
        method: 'POST',
        body: prefs,
        timeoutMs: 60000, // a geração pode levar alguns segundos
      }),
    ),
  remove: (assessmentId: string) =>
    apiRequest<void>(`/avaliacoes/${assessmentId}/trilha-ia`, { method: 'DELETE' }),
};
