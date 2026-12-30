import { answersToQuery, type PlannerAnswers } from '@doulisha/templates';

export function planHref(answers: PlannerAnswers): string {
  const query = answersToQuery(answers);
  return query ? `/plan?${query}` : '/plan';
}
