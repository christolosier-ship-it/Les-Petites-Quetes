import { describe, expect, it } from 'vitest';
import { SequenceIds, TEST_NOW as now, TEST_TODAY as today } from '../../tests/familyTestFixture';
import { parseFamilyBackup, serializeFamilyBackup } from '../../persistence/backup/familyBackup';
import { addLocalDays } from '../../domain/shared/localDate';
import { createEmptyFamilyState } from '../model/FamilyState';
import { defaultPlan, isSuggestion, type DayPlan } from '../model/DayPlan';
import { addChildProfile, addQuestSchedule } from './familySetupCommands';
import { approveDay, groupable, prepareDay } from './dayPlanner';
import { finishOccurrence, startOccurrence } from './questFlowCommands';
import { refreshScheduledOccurrences } from './stateRefresh';

function family(options: Partial<DayPlan> = {}) {
  const ids = new SequenceIds();
  const base = addChildProfile(createEmptyFamilyState(), { displayName: 'Lou', ageBand: '3-5',
    avatarId: 'avatar.girl.3-5', readingLevel: 'visual' }, now, ids);
  const id = base.children[0]!.id;
  const settings = { ...base.settings, plans: { [id]: { ...defaultPlan, ...options } } };
  return { ids, id, base, state: prepareDay({ ...base, settings }, today, now, ids) };
}

describe('Carnet automatique', () => {
  it('ne change pas une famille existante et reste stable après import', () => {
    const { state, base, ids } = family();
    expect(prepareDay(base, today, now, ids)).toEqual(base);
    expect(state.occurrences).toHaveLength(5);
    const restored = parseFamilyBackup(serializeFamilyBackup(state, now)).state;
    expect(refreshScheduledOccurrences(restored, today, now, ids)).toEqual(state);
  });

  it('fait tourner les missions, répète les routines et ne cumule pas les jours manqués', () => {
    const { state, ids } = family();
    const day = addLocalDays(today, 1);
    const second = prepareDay(state, day, now, ids);
    const active = second.occurrences.filter(q => q.status === 'available');
    expect(active).toHaveLength(5);
    const repeat = active.filter(q => state.occurrences.some(o => o.questFamilyId === q.questFamilyId));
    expect(repeat.map(q => q.questFamilyId)).toEqual(defaultPlan.routines);
    const later = prepareDay(second, addLocalDays(day, 15), now, ids);
    expect(later.occurrences).toHaveLength(5);
    expect(later.schedules).toHaveLength(5);
    expect(later.rewardGrants).toHaveLength(0);
  });

  it('filtre thème, âge, école et matériel sans combler à tout prix', () => {
    const { state } = family({ themes: ['world.nature-discovery','world.gnome-village'], routines: [],
      schoolDays: [], target: 10, excluded: ['family.nature.sky'] });
    expect(state.occurrences.map(q => q.questFamilyId).sort()).toEqual(['family.nature.sounds','family.school.reading']);
    expect(state.occurrences.every(q => q.questTemplateId.endsWith('.3-5'))).toBe(true);
  });

  it('laisse la priorité à une attribution manuelle du même geste', () => {
    const { state, ids, id } = family();
    const first = state.occurrences[0]!;
    const next = addQuestSchedule(state, {
      childIds: [id], questTemplateId: first.questTemplateId, questFamilyId: first.questFamilyId,
      worldId: first.worldId, dayMoment: 'evening', startDate: today, kind: 'immediate',
      validationMode: 'parent', priority: 'required',
    }, now, today, ids);
    expect(next.occurrences).toHaveLength(5);
    const replaced = next.occurrences.filter(q => q.questFamilyId === first.questFamilyId);
    expect(replaced).toHaveLength(1);
    expect(isSuggestion(replaced[0]!.scheduleId)).toBe(false);
  });

  it('préserve une quête commencée et une demande en attente en cas de pause', () => {
    const { state, id, ids } = family();
    const started = startOccurrence(state, state.occurrences[0]!.id, now);
    const pending = finishOccurrence(started, state.occurrences[1]!.id, now, ids);
    const settings = { ...pending.settings, plans: { [id]: { ...defaultPlan, enabled: false } } };
    const paused = prepareDay({ ...pending, settings }, today, now, ids, id);
    expect(paused.occurrences.map(q => q.status)).toEqual(['started','validation-requested']);
  });

  it('limite la validation au profil, au jour et aux demandes vues, sans double récompense', () => {
    const { state, ids, id } = family({ target: 2 });
    const requested = state.occurrences.reduce((s,q) => finishOccurrence(s,q.id,now,ids), state);
    const batch = groupable(requested,id,today).map(q => q.id);
    expect(batch).toHaveLength(2);
    expect(approveDay(requested,'autre',batch,today,now,ids)).toEqual(requested);
    expect(approveDay(requested,id,batch,addLocalDays(today,1),now,ids)).toEqual(requested);
    const partial = approveDay(requested,id,batch.slice(0,1),today,now,ids);
    expect(partial.rewardGrants).toHaveLength(1);
    const done = approveDay(partial,id,batch,today,now,ids);
    expect(approveDay(done,id,batch,today,now,ids).rewardGrants).toHaveLength(2);
    expect(parseFamilyBackup(serializeFamilyBackup(done, now)).state).toEqual(done);
  });

  it.each(['trust','alone','guided'] as const)('conserve les missions accompagnées en mode %s', mode => {
    const { state, id, ids } = family({ mode, routines: ['family.nature.water-plant'], plant: true, target: 1 });
    const pending = finishOccurrence(state, state.occurrences[0]!.id, now, ids);
    expect(pending.occurrences[0]!.status).toBe('validation-requested');
    expect(groupable(pending,id,today)).toEqual([]);
  });
});
