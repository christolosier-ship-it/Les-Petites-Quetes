import { builtinQuestTemplates, findQuestTemplate } from '../../content/quests/builtinQuests';
import type { QuestTemplate } from '../../domain/quest/QuestTemplate';
import { createQuestSchedule } from '../../domain/schedule/QuestSchedule';
import { generateQuestOccurrences } from '../../domain/schedule/OccurrenceGeneration';
import { addLocalDays, weekdayOfLocalDate } from '../../domain/shared/localDate';
import type { DayMoment } from '../../domain/shared/types';
import type { FamilyState } from '../model/FamilyState';
import { isSuggestion, type DayPlan } from '../model/DayPlan';
import type { IdGenerator } from '../ports/IdGenerator';
import { approveOccurrence } from './questFlowCommands';

const outside = new Set(['family.nature.leaves', 'family.nature.garden-sort', 'family.day.prepare-bag',
  'family.day.shoes-coat', 'family.day.safety-check', 'family.day.return-home']);

function allowed(q: QuestTemplate, plan: DayPlan, school: boolean) {
  if (plan.excluded.includes(q.familyId)) return false;
  if (!school && q.familyId.startsWith('family.school.') && q.familyId !== 'family.school.reading') return false;
  if (!plan.plant && q.familyId === 'family.nature.water-plant') return false;
  return plan.outdoors || !outside.has(q.familyId);
}

export function moment(id: string): DayMoment {
  if (id === 'family.mouse.table') return 'before-meal';
  if (id === 'family.morning.breakfast') return 'after-meal';
  if (id.startsWith('family.morning.')) return 'morning';
  if (id.startsWith('family.evening.')) return 'evening';
  if (id.startsWith('family.school.')) return 'after-school';
  return 'anytime';
}

// A stable tie-breaker keeps the same offers across reloads, even without connectivity.
function order(seed: string) {
  let n = 0;
  for (const char of seed) n = (Math.imul(n, 31) + char.charCodeAt(0)) >>> 0;
  return n;
}

export function prepareDay(state: FamilyState, today: string, now: string, ids: IdGenerator, resetChild?: string, first: readonly string[] = []): FamilyState {
  const schedules = new Map(state.schedules.map(s => [s.id, s]));
  // Unstarted suggestions are replaceable. Keep seven days of offers for rotation,
  // without showing yesterday’s unfinished offers as new obligations.
  const cutoff = addLocalDays(today, -7);
  const fixed = new Map<string, Set<string>>();
  const capacity = new Map<string, number>();
  const replaceable = (q: FamilyState['occurrences'][number]) => isSuggestion(q.scheduleId) &&
    q.status === 'available' && !q.validationNote && !q.postponedTo && !q.startedAt;
  for (const q of state.occurrences) {
    const schedule = schedules.get(q.scheduleId);
    if (q.deletedAt || !schedule || schedule.deletedAt || schedule.isSuspended || replaceable(q)) continue;
    if (q.localDate !== today && !(q.localDate < today && ['started','available'].includes(q.status))) continue;
    const assignments = fixed.get(q.childId) ?? new Set<string>();
    assignments.add(q.questFamilyId);
    fixed.set(q.childId, assignments);
    capacity.set(q.childId, (capacity.get(q.childId) ?? 0) + 1);
  }
  const occurrences = state.occurrences.filter(q => {
    if (isSuggestion(q.scheduleId) && q.status === 'ignored' && q.revision === 1 && q.localDate < cutoff) {
      schedules.delete(q.scheduleId);
      return false;
    }
    if (!replaceable(q)) return true;
    if (q.localDate > today || (q.localDate < today && q.localDate >= cutoff)) return true;
    const plan = state.settings.plans?.[q.childId];
    const used = capacity.get(q.childId) ?? 0;
    if (q.localDate === today && plan?.enabled && q.childId !== resetChild &&
      !fixed.get(q.childId)?.has(q.questFamilyId) && used < plan.target) {
      capacity.set(q.childId, used + 1);
      return true;
    }
    schedules.delete(q.scheduleId);
    return false;
  }).map(q => replaceable(q) && q.localDate < today ? { ...q, status: 'ignored' as const } : q);
  for (const child of state.children) {
    const plan = state.settings.plans?.[child.id];
    if (!plan?.enabled || child.isArchived || child.deletedAt) continue;
    const school = plan.schoolDays.includes(weekdayOfLocalDate(today));
    const history = occurrences.filter(q => q.childId === child.id && !q.deletedAt && q.localDate <= today);
    const reserved = new Set<string>();
    const last = new Map<string, string>();
    const worlds = new Set<string>();
    let slots = plan.target;
    for (const q of history) {
      const schedule = schedules.get(q.scheduleId);
      if (!schedule || schedule.deletedAt || schedule.isSuspended) continue;
      if (q.localDate === today || ['started', 'available', 'validation-requested', 'postponed'].includes(q.status)) {
        reserved.add(q.questFamilyId);
        if (q.localDate === today || q.status === 'started' || q.status === 'available') {
          slots--;
          worlds.add(q.worldId);
        }
      }
      if (q.localDate > (last.get(q.questFamilyId) ?? '')) last.set(q.questFamilyId, q.localDate);
    }
    // A paused or weekly parent routine must never silently return as a discovery.
    for (const schedule of schedules.values()) {
      if (!isSuggestion(schedule.id) && !schedule.deletedAt && schedule.childIds.includes(child.id) &&
        (schedule.isSuspended || (schedule.kind === 'weekly' && (!schedule.endDate || schedule.endDate >= today)))) {
        reserved.add(schedule.questFamilyId);
      }
    }
    const pool = builtinQuestTemplates.filter(q => q.ageBands.includes(child.ageBand) &&
      !reserved.has(q.familyId) && (first.includes(q.id) || (allowed(q, plan, school) &&
      (plan.routines.includes(q.familyId) || !plan.themes.length || plan.themes.includes(q.worldId)))));
    const rank = (q: QuestTemplate) => {
      const starter = first.indexOf(q.id);
      if (starter >= 0) return '00' + starter;
      const routine = plan.routines.indexOf(q.familyId);
      return routine >= 0 ? '01' + String(routine).padStart(2, '0')
        : '1' + (last.get(q.familyId) ?? '0000-00-00') + Number(worlds.has(q.worldId));
    };
    while (slots-- > 0 && pool.length) {
      pool.sort((a, b) => rank(a).localeCompare(rank(b)) ||
        order(a.familyId + child.id + today) - order(b.familyId + child.id + today));
      const q = pool.shift()!;
      worlds.add(q.worldId);
      const schedule = createQuestSchedule({
        childIds: [child.id], questTemplateId: q.id, questFamilyId: q.familyId, worldId: q.worldId,
        startDate: today, kind: 'one-off', dayMoment: moment(q.familyId),
        validationMode: q.requiresAdultHelp || q.defaultValidation === 'together' ? 'together' : plan.mode === 'alone' ? 'child' : 'parent',
        priority: plan.routines.includes(q.familyId) ? 'required' : 'optional',
      }, { id: 'daily:' + ids.next(), createdAt: now });
      schedules.set(schedule.id, schedule);
      occurrences.push(...generateQuestOccurrences({ schedule, children: [child], existingOccurrences: [],
        generationRange: { fromDate: today, toDate: today, today, generatedAt: now }, createOccurrenceId: () => ids.next() }));
    }
  }
  return { ...state, schedules: [...schedules.values()], occurrences };
}

export function groupable(state: FamilyState, childId: string, today: string) {
  if (state.settings.plans?.[childId]?.mode !== 'trust') return [];
  return state.occurrences.filter(q => {
    if (q.childId !== childId || q.localDate !== today || q.deletedAt || q.status !== 'validation-requested' ||
      !isSuggestion(q.scheduleId) || q.validationNote) return false;
    const schedule = state.schedules.find(s => s.id === q.scheduleId);
    const template = findQuestTemplate(q.questTemplateId, state.customQuestTemplates);
    return schedule?.validationMode === 'parent' && !schedule.deletedAt && !schedule.isSuspended &&
      template && !template.requiresAdultHelp && template.defaultValidation !== 'together';
  });
}

export function approveDay(state: FamilyState, childId: string, requested: readonly string[], today: string, now: string, ids: IdGenerator) {
  return groupable(state, childId, today).filter(q => requested.includes(q.id))
    .reduce((current, q) => approveOccurrence(current, q.id, now, ids), state);
}
