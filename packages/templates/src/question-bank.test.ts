import { describe, expect, it } from 'vitest';

import { placeKinds } from './activity-places';
import { ACTIVITIES } from './planner';
import {
  answersFromQuery,
  answersToQuery,
  PLANNER_INTENTS,
  readPlannerAnswers,
  type PlannerAnswers,
} from './planner-answers';
import {
  answerWith,
  askAgain,
  CHOICES,
  MAX_QUESTIONS,
  plannerQuestionSchema,
  plannerStep,
  questionBank,
  questionsFor,
  skipQuestion,
  stepBack,
  wantedActivities,
} from './question-bank';

const answers = (input: Partial<PlannerAnswers> = {}) => readPlannerAnswers(input);

describe('question bank (REC-01, REC-03)', () => {
  it('starts with questions an admin could save', () => {
    for (const { key: _key, ...question } of questionBank) {
      expect(plannerQuestionSchema.safeParse(question).success).toBe(true);
    }
    expect(new Set(questionBank.map((q) => q.key)).size).toBe(questionBank.length);
  });

  it.each(PLANNER_INTENTS)('reaches results in five questions at most: %s', (intent) => {
    let current = answers({ intent });
    const asked: string[] = ['intent'];
    for (let step = plannerStep(current, questionBank); step.kind !== 'results';) {
      if (step.kind !== 'question') throw new Error('The intent is already known');
      const { field, choices } = step.question;
      expect(asked).not.toContain(field);
      asked.push(field);
      expect(step.index + 1).toBe(asked.length);
      current = { ...current, [field]: choices[0] ?? 'Tunis' };
      step = plannerStep(current, questionBank);
    }
    expect(asked.length).toBeLessThanOrEqual(MAX_QUESTIONS);
    expect(asked).toContain('when');
    // Location is asked only once everything else is known (step 3).
    expect(asked.at(-1)).toBe('area');
  });

  it('lets every question be skipped', () => {
    const all = { intent: 'nature', skipped: ['activity', 'when', 'level', 'area'] } as const;
    expect(plannerStep(answers({ ...all, skipped: [...all.skipped] }), questionBank).kind).toBe(
      'results',
    );
  });

  it('asks only for what a link or a sentence left out (R2)', () => {
    const step = plannerStep(
      answers({ intent: 'nature', activity: 'hiking', when: 'weekend', area: 'Tunis' }),
      questionBank,
    );
    expect(step).toMatchObject({ kind: 'question', question: { field: 'level' } });
  });

  it('keeps the other answers when an earlier one changes (R6)', () => {
    const before = answers({
      intent: 'nature',
      activity: 'hiking',
      when: 'weekend',
      level: 'easy',
      area: 'Sfax',
    });
    const after = readPlannerAnswers({ ...before, intent: 'food' });
    expect(after).toMatchObject({ intent: 'food', when: 'weekend', level: 'easy', area: 'Sfax' });
    // Hiking is not food: only that is asked again, then what food needs.
    expect(after.activity).toBeUndefined();
    expect(plannerStep(after, questionBank)).toMatchObject({ question: { key: 'activity_food' } });
  });

  it('follows an admin who turns a question off or adds too many', () => {
    const off = questionBank.map((q) => (q.key === 'level' ? { ...q, isActive: false } : q));
    expect(questionsFor('nature', off).map((q) => q.field)).toEqual(['activity', 'when', 'area']);
    const all = questionBank.map((q) =>
      q.field === 'activity' ? q : { ...q, intents: [...PLANNER_INTENTS] },
    );
    expect(questionsFor('nature', all).map((q) => q.field)).toEqual([
      'activity',
      'when',
      'level',
      'area',
    ]);
  });

  it('refuses choices the search would not understand', () => {
    const { key: _key, ...who } = questionBank.find((q) => q.key === 'who')!;
    for (const choices of [['solo', 'boss'], ['solo', 'solo'], ['solo']]) {
      expect(plannerQuestionSchema.safeParse({ ...who, choices }).success).toBe(false);
    }
    expect(CHOICES.activity).toHaveLength(ACTIVITIES.length);
  });
});

describe('answers in the address bar', () => {
  it('survive the trip there and back', () => {
    const all = answers({
      intent: 'nature',
      activity: 'hiking',
      when: '2027-05-01',
      who: 'friends',
      level: 'easy',
      budget: 'under30',
      area: 'Béja',
      radiusKm: 50,
      refine: ['closer', 'cheaper'],
      skipped: [],
    });
    const query = answersToQuery(all);
    expect(query).toContain('refine=closer,cheaper');
    expect(answersFromQuery(Object.fromEntries(new URLSearchParams(query)))).toEqual(all);
    expect(answersToQuery(answers())).toBe('');
  });

  it('read a campaign link that names an activity', () => {
    expect(answersFromQuery({ do: 'hiking', when: 'weekend' })).toMatchObject({
      intent: 'nature',
      activity: 'hiking',
      when: 'weekend',
    });
  });

  it('ignore what they do not understand', () => {
    expect(
      answersFromQuery({
        do: 'flying',
        when: '2027-02-31',
        who: ['friends', 'solo'],
        km: '7',
        refine: 'closer,<script>',
        area: 'x'.repeat(200),
      }),
    ).toEqual({ who: 'friends', refine: ['closer'], skipped: [] });
  });
});

describe('what answers look for', () => {
  it('proposes the places of the activity, and nothing else', () => {
    expect(placeKinds(answers({ intent: 'food', activity: 'brunch' }))).toEqual(['cafe']);
    expect(placeKinds(answers({ intent: 'food', activity: 'restaurant' }))).toEqual(['restaurant']);
    expect(placeKinds(answers({ intent: 'night', activity: 'cinema' }))).toEqual(['cinema']);
    expect(placeKinds(answers({ intent: 'sport', activity: 'swimming' }))).toEqual([
      'swimming_pool',
      'beach',
    ]);
    for (const intent of PLANNER_INTENTS) {
      expect(placeKinds(answers({ intent })).length).toBeGreaterThan(0);
    }
    // No place stands for a cooking class: better none than a park.
    const none = ACTIVITIES.filter((activity) => placeKinds(answers({ activity })).length === 0);
    expect(none).toEqual(['cooking_class']);
  });

  it('looks for the chosen activity, or the whole intent', () => {
    expect(wantedActivities(answers({ intent: 'nature', activity: 'beach' }))).toEqual(['beach']);
    expect(wantedActivities(answers({ intent: 'night' }))).toEqual([
      'concert',
      'party',
      'show',
      'cinema',
    ]);
    expect(wantedActivities(answers({ intent: 'surprise' }))).toEqual([]);
  });
});

describe('moving through the questions', () => {
  const done = answers({
    intent: 'nature',
    activity: 'hiking',
    when: 'weekend',
    level: 'easy',
    area: 'Tunis',
  });
  const asks = (current: PlannerAnswers) => {
    const step = plannerStep(current, questionBank);
    return step.kind === 'question' ? step.question.field : step.kind;
  };

  it('changes an early answer without losing the others (R6)', () => {
    const again = askAgain(done, 'when');
    expect(asks(again)).toBe('when');
    expect(answerWith(again, 'when', 'today')).toEqual({ ...done, when: 'today' });
  });

  it('asks only for the activity again when the intent changes', () => {
    expect(asks(askAgain(done, 'intent'))).toBe('intent');
    const sport = answerWith(done, 'intent', 'sport');
    expect(asks(sport)).toBe('activity');
    expect(sport).toMatchObject({ when: 'weekend', level: 'easy', area: 'Tunis' });
    const skipped = skipQuestion(done, 'activity');
    expect(asks(answerWith(skipped, 'intent', 'sport'))).toBe('activity');
  });

  it('answers a question that was skipped', () => {
    const skipped = skipQuestion(done, 'level');
    expect(skipped.level).toBeUndefined();
    expect(asks(skipped)).toBe('results');
    expect(answerWith(skipped, 'level', 'easy')).toEqual(done);
  });

  it('goes back one step at a time, to the start', () => {
    const seen: string[] = [];
    for (let at: PlannerAnswers | null = done; at; at = stepBack(at, questionBank)) {
      seen.push(asks(at));
    }
    expect(seen).toEqual(['results', 'area', 'level', 'when', 'activity', 'intent']);
  });
});
