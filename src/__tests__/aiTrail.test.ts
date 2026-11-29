import { describe, expect, it } from 'vitest';
import {
  AiTrailFormatError,
  aiErrorMessage,
  aiTrailToTrailDef,
  mergeCatalog,
  parseApiTrilhaIa,
} from '../features/trail/aiTrail';
import { TRAILS } from '../data/trails';
import { TrailDef } from '../features/trail/types';

const valid = {
  avaliacaoId: 'a1',
  modelo: 'gemini-2.5-flash',
  geradaEm: '2026-11-20T12:00:00.000Z',
  trilha: {
    titulo: 'Rumo ao front-end',
    resumo: 'Resumo',
    porQueCombina: 'Porque sim',
    etapas: [
      { titulo: 'HTML e CSS', descricao: 'Base', duracaoSemanas: 2.4, topicos: ['HTML', ''], pratica: 'Landing page', termosDeBusca: ['html css'] },
      { titulo: '', descricao: 'inválida' },
    ],
  },
};

describe('parseApiTrilhaIa (resposta da IA no formato errado)', () => {
  it('aceita a trilha válida e limpa os campos', () => {
    const t = parseApiTrilhaIa(valid);
    expect(t.trilha.etapas).toHaveLength(1); // etapa sem título é descartada
    expect(t.trilha.etapas[0].duracaoSemanas).toBe(2);
    expect(t.trilha.etapas[0].topicos).toEqual(['HTML']);
  });

  it.each([null, 'texto solto', {}, { avaliacaoId: 'a1', trilha: { titulo: 'x', etapas: [] } }])(
    'rejeita %j com AiTrailFormatError',
    (bad) => {
      expect(() => parseApiTrilhaIa(bad)).toThrow(AiTrailFormatError);
    },
  );

  it('rejeita trilha sem nenhuma etapa válida', () => {
    expect(() => parseApiTrilhaIa({ ...valid, trilha: { ...valid.trilha, etapas: [{ titulo: ' ' }] } })).toThrow(
      AiTrailFormatError,
    );
  });

  it('duração inválida vira 1 semana', () => {
    const t = parseApiTrilhaIa({
      ...valid,
      trilha: { ...valid.trilha, etapas: [{ titulo: 'x', duracaoSemanas: 'muito' }] },
    });
    expect(t.trilha.etapas[0].duracaoSemanas).toBe(1);
  });
});

describe('aiTrailToTrailDef / mergeCatalog', () => {
  it('converte para o modelo das trilhas padrão', () => {
    const def = aiTrailToTrailDef(parseApiTrilhaIa(valid), 'DEV', 'Desenvolvimento');
    expect(def).toMatchObject({ id: 'ia-a1', source: 'ai', areaCode: 'DEV', assessmentId: 'a1' });
    expect(def.steps[0]).toMatchObject({ id: 'ia-a1-e1', title: 'HTML e CSS', weeks: 2 });
  });

  it('trilha de IA mais nova vem antes da padrão da mesma área', () => {
    const old: TrailDef = { ...aiTrailToTrailDef(parseApiTrilhaIa(valid), 'DEV', 'Dev'), id: 'ia-old', generatedAt: '2026-01-01T00:00:00Z' };
    const fresh = aiTrailToTrailDef(parseApiTrilhaIa(valid), 'DEV', 'Dev');
    const merged = mergeCatalog([old, fresh], TRAILS);
    expect(merged[0].id).toBe('ia-a1');
    expect(merged.find((t) => t.areaCode === 'DEV')?.source).toBe('ai');
    expect(merged.length).toBe(TRAILS.length + 2);
  });

  it('toda falha tem mensagem que oferece a trilha padrão ou nova tentativa', () => {
    for (const kind of ['network', 'config', 'unavailable', 'format', 'server', null]) {
      expect(aiErrorMessage(kind)).toMatch(/trilha padrão/);
    }
    expect(aiErrorMessage('rate_limited')).toMatch(/Aguarde/);
  });
});
