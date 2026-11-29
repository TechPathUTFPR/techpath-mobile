/**
 * MODELOS DO QUESTIONÁRIO E DO RESULTADO
 *
 * Duas camadas:
 *  1) Contratos da API (Api*) — exatamente o que o backend devolve (ver especificação).
 *  2) Modelos de INTERFACE (Question, Option, Answers, AssessmentResult…) — o que as telas usam.
 *     A pergunta NÃO tem área nem peso (RN05): o cálculo é só no backend (RN10).
 * A conversão entre as duas fica em apiMapping.ts (funções puras, testadas).
 */

// ---------------------------------------------------------------------------
// Contratos da API
// ---------------------------------------------------------------------------

export type ApiOption = { id: number; rotulo: string; ordem: number };

export type ApiAvaliacao = {
  id: string;
  status: 'EM_ANDAMENTO' | 'CONCLUIDA';
  iniciadaEm: string;
  concluidaEm: string | null;
  total: number;
  respondidas: number;
  perguntas: { id: number; ordem: number; enunciado: string; opcaoId: number | null }[];
};

export type ApiRankingItem = {
  posicao: number;
  codigo: string;
  nome: string;
  descricao: string;
  pontos: number;
  pontosMax: number;
  percentual: number;
  principal: boolean;
  justificativa?: string;
};

export type ApiResultado = {
  avaliacaoId: string;
  concluidaEm: string;
  perfilHibrido: boolean;
  perfilEmDescoberta: boolean;
  respostasUniformes: boolean;
  areaPrincipal: { codigo: string; nome: string } | null;
  areasPrincipais?: { codigo: string; nome: string }[];
  ranking: ApiRankingItem[];
};

export type ApiHistoricoItem = {
  id: string;
  concluidaEm: string;
  perfilHibrido: boolean;
  areasPrincipais: { codigo: string; nome: string; percentual: number }[];
};

// ---------------------------------------------------------------------------
// Modelos de interface
// ---------------------------------------------------------------------------

export type Option = { id: string; text: string };

export type Question = {
  id: string;
  category: string;
  text: string;
  options: Option[];
  multiple?: boolean;
  required?: boolean;
};

/** questionId -> ids das alternativas escolhidas. */
export type Answers = Record<string, string[]>;

export type AreaAffinity = {
  areaId: string; // código da área (DEV, UX…)
  name: string;
  /** 0 a 100. */
  percent: number;
  description?: string;
  imageUrl?: string;
  justification?: string;
  points?: number;
  maxPoints?: number;
  position?: number;
  /** true para a(s) área(s) principal(is). */
  principal?: boolean;
};

export type AssessmentResult = {
  id: string;
  completedAt: string; // ISO
  /** Áreas já em ordem de ranking (a primeira é a principal). */
  areas: AreaAffinity[];
  /** Empate no topo mesmo após o desempate: mais de uma área principal. */
  hybrid?: boolean;
  /** Nenhuma área passou de 40%. */
  inDiscovery?: boolean;
  /** Mesma opção escolhida em todas as perguntas. */
  uniformAnswers?: boolean;
};

/** Resumo de uma avaliação concluída para o cartão do Histórico. */
export type HistoryItem = {
  id: string;
  completedAt: string;
  /** Nome(s) da(s) área(s) principal(is). */
  title: string;
  /** Código(s) da(s) área(s) principal(is) — liga o resultado às trilhas recomendadas. */
  areaCodes: string[];
  /** Maior afinidade (0–100). */
  percent: number;
  hybrid: boolean;
  /** Favorito: guardado só NESTE aparelho (persistência local). */
  favorite: boolean;
};
