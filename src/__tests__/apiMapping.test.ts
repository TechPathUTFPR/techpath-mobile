import { describe, expect, it } from 'vitest';
import {
  QUESTION_CATEGORY_LABEL,
  firstUnansweredIndex,
  pendingAnswers,
  stateFromAvaliacao,
  toAssessmentResult,
  toHistoryItem,
  toUiQuestions,
  toggleFavorite,
} from '../features/assessment/apiMapping';
import { ApiAvaliacao, ApiOption, ApiResultado } from '../features/assessment/types';

const opcoes: ApiOption[] = [
  { id: 3, rotulo: 'Às vezes', ordem: 3 },
  { id: 1, rotulo: 'Nunca', ordem: 1 },
  { id: 2, rotulo: 'Raramente', ordem: 2 },
];

const avaliacao = (respostas: (number | null)[]): ApiAvaliacao => ({
  id: 'a1',
  status: 'EM_ANDAMENTO',
  iniciadaEm: '2026-11-01T10:00:00.000Z',
  concluidaEm: null,
  total: respostas.length,
  respondidas: respostas.filter((r) => r != null).length,
  perguntas: respostas
    .map((opcaoId, i) => ({ id: 100 + i, ordem: i + 1, enunciado: `Pergunta ${i + 1}`, opcaoId }))
    .reverse(), // chega fora de ordem de propósito
});

describe('toUiQuestions', () => {
  it('ordena perguntas e opções pela ordem do servidor e não expõe área/peso', () => {
    const qs = toUiQuestions(avaliacao([null, null]), opcoes);
    expect(qs.map((q) => q.text)).toEqual(['Pergunta 1', 'Pergunta 2']);
    expect(qs[0].options.map((o) => o.text)).toEqual(['Nunca', 'Raramente', 'Às vezes']);
    expect(qs[0].category).toBe(QUESTION_CATEGORY_LABEL);
    expect(Object.keys(qs[0]).sort()).toEqual(['category', 'id', 'options', 'text']);
  });
});

describe('retomada (RN06)', () => {
  it('volta para a primeira pergunta sem resposta', () => {
    const state = stateFromAvaliacao(avaliacao([1, 2, null, null]), opcoes);
    expect(state.index).toBe(2);
    expect(state.answers).toEqual({ '100': ['1'], '101': ['2'] });
  });

  it('com tudo respondido fica na última pergunta', () => {
    const state = stateFromAvaliacao(avaliacao([1, 1, 1]), opcoes);
    expect(state.index).toBe(2);
  });

  it('lista vazia não quebra', () => {
    expect(firstUnansweredIndex([], {})).toBe(0);
  });
});

describe('pendingAnswers', () => {
  it('envia só o que mudou em relação ao servidor', () => {
    const answers = { '100': ['1'], '101': ['3'], '102': ['2'] };
    const saved = { '100': ['1'], '101': ['2'] };
    expect(pendingAnswers(answers, saved)).toEqual([
      { perguntaId: 101, opcaoId: 3 },
      { perguntaId: 102, opcaoId: 2 },
    ]);
  });

  it('respeita o filtro da pergunta atual', () => {
    const answers = { '100': ['1'], '101': ['3'] };
    expect(pendingAnswers(answers, {}, ['101'])).toEqual([{ perguntaId: 101, opcaoId: 3 }]);
    expect(pendingAnswers(answers, {}, ['999'])).toEqual([]);
  });
});

describe('toAssessmentResult', () => {
  it('ordena o ranking pela posição e copia as flags', () => {
    const api: ApiResultado = {
      avaliacaoId: 'a1',
      concluidaEm: '2026-11-02T10:00:00.000Z',
      perfilHibrido: true,
      perfilEmDescoberta: false,
      respostasUniformes: false,
      areaPrincipal: { codigo: 'DEV', nome: 'Desenvolvimento' },
      ranking: [
        { posicao: 2, codigo: 'UX', nome: 'UX', descricao: '', pontos: 40, pontosMax: 50, percentual: 80, principal: true },
        { posicao: 1, codigo: 'DEV', nome: 'Dev', descricao: '', pontos: 41, pontosMax: 50, percentual: 82, principal: true },
      ],
    };
    const r = toAssessmentResult(api);
    expect(r.areas.map((a) => a.areaId)).toEqual(['DEV', 'UX']);
    expect(r.hybrid).toBe(true);
    expect(r.id).toBe('a1');
  });
});

describe('histórico', () => {
  it('monta o título híbrido e marca favorito', () => {
    const item = toHistoryItem(
      {
        id: 'a1',
        concluidaEm: '2026-11-02T10:00:00.000Z',
        perfilHibrido: true,
        areasPrincipais: [
          { codigo: 'DEV', nome: 'Desenvolvimento', percentual: 82 },
          { codigo: 'UX', nome: 'UX/UI', percentual: 80 },
        ],
      },
      new Set(['a1']),
    );
    expect(item).toMatchObject({ title: 'Desenvolvimento + UX/UI', areaCodes: ['DEV', 'UX'], percent: 82, favorite: true });
  });

  it('ignora item sem área principal', () => {
    expect(toHistoryItem({ id: 'x', concluidaEm: '', perfilHibrido: false, areasPrincipais: [] }, new Set())).toBeNull();
  });

  it('toggleFavorite não muta a lista', () => {
    const list = ['a'];
    expect(toggleFavorite(list, 'b')).toEqual(['a', 'b']);
    expect(toggleFavorite(list, 'a')).toEqual([]);
    expect(list).toEqual(['a']);
  });
});
