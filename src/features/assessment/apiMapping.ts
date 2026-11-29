import {
  Answers,
  ApiAvaliacao,
  ApiHistoricoItem,
  ApiOption,
  ApiResultado,
  AssessmentResult,
  HistoryItem,
  Question,
} from './types';
import { AssessmentState, initialState } from './logic';

/**
 * Conversões PURAS entre a API do backend e os modelos das telas.
 * Sem React e sem rede: testadas em src/__tests__/apiMapping.test.ts.
 */

/** Categoria exibida na tag da pergunta. A área real nunca chega ao app (RN05). */
export const QUESTION_CATEGORY_LABEL = 'Interesses';

/** Perguntas da avaliação (na ordem sorteada pelo backend) com as 5 opções da escala. */
export function toUiQuestions(avaliacao: ApiAvaliacao, opcoes: ApiOption[]): Question[] {
  const options = [...opcoes]
    .sort((a, b) => a.ordem - b.ordem)
    .map((o) => ({ id: String(o.id), text: o.rotulo }));
  return [...avaliacao.perguntas]
    .sort((a, b) => a.ordem - b.ordem)
    .map((p) => ({ id: String(p.id), category: QUESTION_CATEGORY_LABEL, text: p.enunciado, options }));
}

/** Respostas já salvas no servidor (perguntaId -> [opcaoId]). */
export function answersFromAvaliacao(avaliacao: ApiAvaliacao): Answers {
  const answers: Answers = {};
  avaliacao.perguntas.forEach((p) => {
    if (p.opcaoId != null) answers[String(p.id)] = [String(p.opcaoId)];
  });
  return answers;
}

/** RN06: ao retomar, volta para a primeira pergunta ainda sem resposta. */
export function firstUnansweredIndex(questions: Question[], answers: Answers): number {
  const idx = questions.findIndex((q) => !(answers[q.id]?.length > 0));
  if (idx >= 0) return idx;
  return Math.max(questions.length - 1, 0);
}

/** Estado da tela do questionário a partir da avaliação do servidor. */
export function stateFromAvaliacao(avaliacao: ApiAvaliacao, opcoes: ApiOption[]): AssessmentState {
  const questions = toUiQuestions(avaliacao, opcoes);
  const answers = answersFromAvaliacao(avaliacao);
  return { ...initialState(questions), answers, index: firstUnansweredIndex(questions, answers) };
}

/**
 * Respostas que mudaram em relação ao que o servidor já tem (para enviar no PUT).
 * Só considera as perguntas informadas em `onlyIds` (ex.: a pergunta atual).
 */
export function pendingAnswers(
  answers: Answers,
  saved: Answers,
  onlyIds?: string[],
): { perguntaId: number; opcaoId: number }[] {
  const ids = onlyIds ?? Object.keys(answers);
  return ids
    .filter((id) => {
      const now = answers[id]?.[0];
      return now !== undefined && now !== saved[id]?.[0];
    })
    .map((id) => ({ perguntaId: Number(id), opcaoId: Number(answers[id][0]) }));
}

/** Resultado do backend → objeto exibido em Resultado / Resultado Completo. */
export function toAssessmentResult(api: ApiResultado): AssessmentResult {
  return {
    id: api.avaliacaoId,
    completedAt: api.concluidaEm,
    hybrid: api.perfilHibrido,
    inDiscovery: api.perfilEmDescoberta,
    uniformAnswers: api.respostasUniformes,
    areas: [...api.ranking]
      .sort((a, b) => a.posicao - b.posicao)
      .map((r) => ({
        areaId: r.codigo,
        name: r.nome,
        description: r.descricao,
        percent: r.percentual,
        points: r.pontos,
        maxPoints: r.pontosMax,
        position: r.posicao,
        principal: r.principal,
        justification: r.justificativa,
      })),
  };
}

/** Item do histórico do backend → cartão do Histórico (+ favorito local). */
export function toHistoryItem(api: ApiHistoricoItem, favorites: ReadonlySet<string>): HistoryItem | null {
  const principais = api.areasPrincipais ?? [];
  if (principais.length === 0) return null;
  return {
    id: api.id,
    completedAt: api.concluidaEm,
    title: principais.map((a) => a.nome).join(' + '),
    areaCodes: principais.map((a) => a.codigo),
    percent: principais[0].percentual,
    hybrid: api.perfilHibrido,
    favorite: favorites.has(api.id),
  };
}

/** Liga/desliga um favorito (sem mutar). */
export function toggleFavorite(favorites: readonly string[], id: string): string[] {
  return favorites.includes(id) ? favorites.filter((f) => f !== id) : [...favorites, id];
}
