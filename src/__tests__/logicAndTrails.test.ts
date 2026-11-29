import { describe, expect, it } from 'vitest';
import { getProgress, goBack, initialState, isInProgress, selectOption, splitAreas, tryAdvance } from '../features/assessment/logic';
import { Question } from '../features/assessment/types';
import { AREAS } from '../data/areas';
import { TRAILS, validateTrails } from '../data/trails';
import { buildMyTrails, buildTrailView, markStepCompleted, nextPendingStep, pickContinueTrail } from '../features/trail/trailModel';
import { validateEmail, validateName, validateNewPassword, validatePasswordConfirmation } from '../utils/validation';

const q = (id: string): Question => ({
  id,
  category: 'Interesses',
  text: `Pergunta ${id}`,
  options: [
    { id: '1', text: 'Nunca' },
    { id: '5', text: 'Sempre' },
  ],
});

describe('questionário', () => {
  it('bloqueia sem resposta, avança e conclui', () => {
    let s = initialState([q('a'), q('b')]);
    expect(tryAdvance(s).outcome).toBe('blocked');
    s = selectOption(s, '5');
    const step = tryAdvance(s);
    expect(step.outcome).toBe('advanced');
    s = selectOption(step.state, '1');
    expect(tryAdvance(s).outcome).toBe('completed');
  });

  it('voltar não apaga respostas e opção inexistente é ignorada', () => {
    let s = selectOption(initialState([q('a'), q('b')]), '5');
    s = tryAdvance(s).state;
    expect(isInProgress(s)).toBe(true);
    s = goBack(s);
    expect(s.index).toBe(0);
    expect(s.answers.a).toEqual(['5']);
    expect(selectOption(s, '999')).toBe(s);
  });

  it('progresso seguro para lista vazia', () => {
    expect(getProgress(0, 0)).toEqual({ current: 0, total: 0, percent: 0 });
    expect(getProgress(14, 30).percent).toBe(50);
  });

  it('splitAreas escolhe a maior afinidade', () => {
    const area = (areaId: string, percent: number) => ({ areaId, name: areaId, description: '', percent, points: 0, maxPoints: 0, position: 0, principal: false });
    const r = splitAreas({ id: 'x', completedAt: '', hybrid: false, inDiscovery: false, uniformAnswers: false, areas: [area('UX', 50), area('DEV', 80)] } as never);
    expect(r.principal?.areaId).toBe('DEV');
  });
});

describe('trilhas padrão', () => {
  it('existe uma trilha válida para cada área', () => {
    expect(validateTrails(TRAILS)).toEqual([]);
    AREAS.forEach((a) => expect(TRAILS.some((t) => t.areaCode === a.code)).toBe(true));
  });

  it('marcar etapa é idempotente e atualiza o progresso', () => {
    const trail = TRAILS[0];
    let p = markStepCompleted({}, trail.id, trail.steps[0].id, '2026-11-10T00:00:00Z');
    expect(markStepCompleted(p, trail.id, trail.steps[0].id, 'outra data')).toBe(p);
    const view = buildTrailView(trail, p[trail.id]);
    expect(view.completedCount).toBe(1);
    expect(view.currentStepId).toBe(trail.steps[1].id);
    expect(nextPendingStep(view)?.step.id).toBe(trail.steps[1].id);

    const mine = buildMyTrails([{ completedAt: '2026-11-01T00:00:00Z', areaCodes: [trail.areaCode] }], p);
    expect(mine).toHaveLength(1);
    expect(pickContinueTrail(mine)?.trail.id).toBe(trail.id);
  });
});

describe('validação de formulários', () => {
  it('regras de cadastro', () => {
    expect(validateEmail('nome@dominio.com')).toBeNull();
    expect(validateEmail('nome@dominio')).not.toBeNull();
    expect(validateNewPassword('1234567')).toMatch(/8/);
    expect(validateNewPassword('12345678')).toBeNull();
    expect(validatePasswordConfirmation('abc', 'abd')).toBe('As senhas não coincidem.');
    expect(validateName('  ')).not.toBeNull();
    expect(validateName('a'.repeat(61))).not.toBeNull();
  });
});

describe('favoritos de trilha', () => {
  it('buildMyTrails marca favoritas e o filtro mostra só elas', async () => {
    const { applyTrailFilter, emptyTrailMessage } = await import('../features/trail/filters');
    const [a, b] = TRAILS;
    const history = [{ completedAt: '2026-11-01T00:00:00Z', areaCodes: [a.areaCode, b.areaCode] }];
    const mine = buildMyTrails(history, {}, TRAILS, [b.id]);
    expect(mine.find((t) => t.trail.id === b.id)?.favorite).toBe(true);
    expect(applyTrailFilter(mine, 'favoritos').map((t) => t.trail.id)).toEqual([b.id]);
    expect(emptyTrailMessage('favoritos')).toMatch(/estrela/);
  });
});
