import { apiRequest } from '../../services/api';
import { ApiAvaliacao, ApiHistoricoItem, ApiOption, ApiResultado } from './types';

/** Endpoints do questionário (ver README do backend). */
export const assessmentApi = {
  options: () => apiRequest<ApiOption[]>('/questionario/opcoes'),
  start: () => apiRequest<ApiAvaliacao>('/avaliacoes', { method: 'POST' }),
  inProgress: () => apiRequest<{ avaliacao: ApiAvaliacao | null }>('/avaliacoes/em-andamento'),
  saveAnswers: (id: string, respostas: { perguntaId: number; opcaoId: number }[]) =>
    apiRequest<{ respondidas: number; total: number }>(`/avaliacoes/${id}/respostas`, {
      method: 'PUT',
      body: { respostas },
    }),
  finalize: (id: string) => apiRequest<ApiResultado>(`/avaliacoes/${id}/finalizar`, { method: 'POST' }),
  result: (id: string) => apiRequest<ApiResultado>(`/avaliacoes/${id}/resultado`),
  history: () => apiRequest<ApiHistoricoItem[]>('/avaliacoes'),
  remove: (id: string) => apiRequest<void>(`/avaliacoes/${id}`, { method: 'DELETE' }),
};
