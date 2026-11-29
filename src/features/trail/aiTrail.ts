import { TrailDef } from './types';

/**
 * Trilha personalizada por IA (SCRUM-59) — regras PURAS.
 * O backend chama o Gemini (a chave nunca vem para o app) e devolve a trilha
 * já validada; mesmo assim o app valida de novo: se vier fora do formato,
 * a tela mostra erro e oferece a trilha padrão (fallback).
 */
export type ApiTrilhaIa = {
  avaliacaoId: string;
  modelo: string;
  geradaEm: string;
  trilha: {
    titulo: string;
    resumo: string;
    porQueCombina: string;
    etapas: {
      titulo: string;
      descricao: string;
      duracaoSemanas: number;
      topicos: string[];
      pratica: string;
      termosDeBusca: string[];
    }[];
  };
};

export type AiPreferences = {
  objetivo: string;
  nivel: 'iniciante' | 'intermediario' | 'avancado';
  horasPorSemana: number;
};

export const DEFAULT_PREFERENCES: AiPreferences = { objetivo: '', nivel: 'iniciante', horasPorSemana: 6 };

export class AiTrailFormatError extends Error {}

const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Confere o formato recebido. Lança AiTrailFormatError se algo essencial faltar. */
export function parseApiTrilhaIa(data: unknown): ApiTrilhaIa {
  const d = data as Partial<ApiTrilhaIa> | null;
  const t = d?.trilha;
  if (!d || !isText(d.avaliacaoId) || !t || !isText(t.titulo) || !Array.isArray(t.etapas) || t.etapas.length === 0) {
    throw new AiTrailFormatError('A trilha recebida está fora do formato esperado.');
  }
  const etapas = t.etapas.filter((e) => e && isText(e.titulo));
  if (etapas.length === 0) throw new AiTrailFormatError('A trilha recebida não tem etapas válidas.');
  return {
    avaliacaoId: d.avaliacaoId,
    modelo: isText(d.modelo) ? d.modelo : 'desconhecido',
    geradaEm: isText(d.geradaEm) ? d.geradaEm : new Date().toISOString(),
    trilha: {
      titulo: t.titulo,
      resumo: isText(t.resumo) ? t.resumo : '',
      porQueCombina: isText(t.porQueCombina) ? t.porQueCombina : '',
      etapas: etapas.map((e) => ({
        titulo: e.titulo,
        descricao: isText(e.descricao) ? e.descricao : '',
        duracaoSemanas: Number.isFinite(e.duracaoSemanas) ? Math.max(1, Math.round(e.duracaoSemanas)) : 1,
        topicos: Array.isArray(e.topicos) ? e.topicos.filter(isText) : [],
        pratica: isText(e.pratica) ? e.pratica : '',
        termosDeBusca: Array.isArray(e.termosDeBusca) ? e.termosDeBusca.filter(isText) : [],
      })),
    },
  };
}

export const aiTrailId = (assessmentId: string) => `ia-${assessmentId}`;

/** Converte a trilha da IA no mesmo modelo das trilhas padrão (as telas reaproveitam tudo). */
export function aiTrailToTrailDef(api: ApiTrilhaIa, areaCode: string, areaName: string): TrailDef {
  const id = aiTrailId(api.avaliacaoId);
  return {
    id,
    areaCode,
    areaName,
    name: api.trilha.titulo,
    source: 'ai',
    assessmentId: api.avaliacaoId,
    summary: api.trilha.resumo,
    whyItFits: api.trilha.porQueCombina,
    generatedAt: api.geradaEm,
    steps: api.trilha.etapas.map((e, i) => ({
      id: `${id}-e${i + 1}`,
      title: e.titulo,
      description: `Duração sugerida: ${e.duracaoSemanas} ${e.duracaoSemanas === 1 ? 'semana' : 'semanas'}.`,
      whyImportant: e.descricao,
      topics: e.topicos,
      practice: e.pratica,
      searchTerms: e.termosDeBusca,
      weeks: e.duracaoSemanas,
    })),
  };
}

/** Catálogo efetivo: trilhas de IA (mais nova primeiro) têm prioridade sobre a padrão da mesma área. */
export function mergeCatalog(aiTrails: TrailDef[], catalog: TrailDef[]): TrailDef[] {
  const newestFirst = [...aiTrails].sort(
    (a, b) => new Date(b.generatedAt ?? 0).getTime() - new Date(a.generatedAt ?? 0).getTime(),
  );
  return [...newestFirst, ...catalog];
}

/** Mensagem para cada falha da geração (a tela sempre oferece a trilha padrão). */
export function aiErrorMessage(kind: string | null): string {
  switch (kind) {
    case 'network':
    case 'config':
      return 'Sem conexão com o servidor. Você pode seguir a trilha padrão enquanto isso.';
    case 'unavailable':
      return 'A IA está indisponível no momento. Tente de novo em instantes ou siga a trilha padrão.';
    case 'rate_limited':
      return 'Muitas gerações seguidas. Aguarde alguns segundos e tente de novo.';
    case 'format':
      return 'A IA respondeu fora do formato esperado. Tente gerar de novo ou siga a trilha padrão.';
    default:
      return 'Não foi possível gerar a trilha agora. Tente de novo ou siga a trilha padrão.';
  }
}
