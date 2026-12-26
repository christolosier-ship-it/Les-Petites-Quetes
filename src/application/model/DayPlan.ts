import type { Weekday } from '../../domain/shared/types';
import type { WorldId } from '../../domain/world/WorldDefinition';

export interface DayPlan {
  readonly enabled: boolean;
  readonly target: number;
  readonly mode: 'trust' | 'alone' | 'guided';
  readonly schoolDays: readonly Weekday[];
  readonly themes: readonly WorldId[];
  readonly routines: readonly string[];
  readonly excluded: readonly string[];
  readonly outdoors: boolean;
  readonly plant: boolean;
}

export const defaultPlan: DayPlan = {
  enabled: true, target: 5, mode: 'trust',
  schoolDays: ['mon', 'tue', 'thu', 'fri'],
  themes: [], routines: ['family.morning.dress', 'family.evening.brush-teeth'],
  excluded: [], outdoors: false, plant: false,
};

export function isSuggestion(id: string) {
  return id.startsWith('daily:');
}
