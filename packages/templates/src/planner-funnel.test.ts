import { describe, expect, it } from 'vitest';

import { readPlannerAnswers } from './planner-answers';
import { isPlannerMove, plannerMoves } from './planner-funnel';
import { answerWith, askAgain, questionBank, skipQuestion } from './question-bank';

const read = readPlannerAnswers;
const moves = (...states: ReturnType<typeof read>[]) =>
  states
    .flatMap((state, i) => plannerMoves(states[i - 1] ?? null, state, questionBank))
    .map(({ step, detail }) => (detail ? `${step}:${detail}` : step));

describe('plannerMoves (REC-07)', () => {
  it('follows a visitor from the first tap to the results', () => {
    const intent = answerWith(read({}), 'intent', 'nature');
    const activity = answerWith(intent, 'activity', 'hiking');
    const when = skipQuestion(activity, 'when');
    const level = answerWith(when, 'level', 'easy');
    const area = answerWith(level, 'area', 'Tunis');
    expect(moves(read({}), intent, activity, when, level, area)).toEqual([
      'opened',
      'intent:nature',
      'asked:activity',
      'answered:activity',
      'asked:when',
      'skipped:when',
      'asked:level',
      'answered:level',
      'asked:area',
      'answered:area',
      'results',
    ]);
  });

  it('counts a shared link that opens on the results', () => {
    const link = read({ intent: 'culture', skipped: ['activity', 'when', 'who'], area: 'Tunis' });
    expect(moves(link, { ...link, refine: ['closer'] })).toEqual([
      'opened',
      'intent:culture',
      'results',
      'refined:closer',
    ]);
  });

  it('asks again without counting an answer or a loss', () => {
    const link = read({
      intent: 'culture',
      skipped: ['activity', 'who'],
      when: 'today',
      area: 'x',
    });
    expect(moves(link, askAgain(link, 'when')).slice(3)).toEqual(['asked:when']);
  });

  it('knows only fixed words', () => {
    expect(isPlannerMove({ step: 'intent', detail: 'nature' })).toBe(true);
    expect(isPlannerMove({ step: 'intent', detail: 'my name' })).toBe(false);
    expect(isPlannerMove({ step: 'opened', detail: 'x' })).toBe(false);
  });
});
