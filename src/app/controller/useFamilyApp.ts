import { moment, prepareDay } from '../../application/services/dayPlanner';
import { defaultPlan } from '../../application/model/DayPlan';
import { useCallback, useEffect, useState } from 'react';
import { createEmptyFamilyState, type FamilyState } from '../../application/model/FamilyState';
import type { FamilyBackupSummary } from '../../application/ports/FamilyRepository';
import { addChildProfile, addCustomQuestTemplate, addQuestSchedule } from '../../application/services/familySetupCommands';
import { refreshScheduledOccurrences } from '../../application/services/stateRefresh';
import { StateCommitQueue } from '../../application/services/StateCommitQueue';
import { builtinQuestTemplates } from '../../content/quests/builtinQuests';
import type { QuestTemplateInput } from '../../domain/quest/QuestTemplate';
import type { QuestScheduleInput } from '../../domain/schedule/QuestSchedule';
import { parseFamilyBackup } from '../../persistence/backup/familyBackup';
import { IndexedDbFamilyRepository } from '../../persistence/repositories/IndexedDbFamilyRepository';
import { SystemClock } from '../../platform/clock/SystemClock';
import { CryptoIdGenerator } from '../../platform/ids/CryptoIdGenerator';
import type { FamilyAppController, OnboardingInput } from './FamilyAppController';
import { createFamilyController } from './createFamilyController';

export type { FamilyAppController, OnboardingInput } from './FamilyAppController';

const repository = new IndexedDbFamilyRepository();
const clock = new SystemClock();
const ids = new CryptoIdGenerator();

function assertPin(pin: string): void {
  if (!/^\d{4}$/.test(pin)) throw new Error('Le code parent doit contenir quatre chiffres.');
}

export function useFamilyApp(): FamilyAppController {
  const [state, setState] = useState<FamilyState>(createEmptyFamilyState);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string>();
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [backups, setBackups] = useState<readonly FamilyBackupSummary[]>([]);
  const [queue] = useState(() => new StateCommitQueue(createEmptyFamilyState(), async (_current, next) => repository.save(next), setState));

  const refreshBackups = useCallback(async () => setBackups(await repository.listBackups()), []);

  useEffect(() => {
    let active = true;
    void repository.load().then(async (loaded) => {
      const refreshed = refreshScheduledOccurrences(loaded, clock.todayLocal(), clock.nowIso(), ids);
      await repository.save(refreshed);
      if (!active) return;
      queue.hydrate(refreshed);
      await refreshBackups();
      setReady(true);
    }).catch((reason: unknown) => {
      if (!active) return;
      setError(reason instanceof Error ? reason.message : 'Chargement impossible.');
      setReady(true);
    });
    return () => { active = false; };
  }, [queue, refreshBackups]);

  const apply = useCallback(async (transform: (current: FamilyState) => FamilyState) => {
    setError(undefined);
    try { await queue.enqueue(transform); }
    catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Action impossible.');
      throw reason;
    }
  }, [queue]);

  useEffect(() => {
    if (!ready || !state.settings.onboardingCompleted) return;
    let last = clock.todayLocal();
    const refresh = () => {
      const today = clock.todayLocal();
      if (today === last) return;
      last = today;
      void apply(current => refreshScheduledOccurrences(current, today, clock.nowIso(), ids))
        .catch(() => { last = ''; });
    };
    const timer = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [ready, state.settings.onboardingCompleted, apply]);

  const completeOnboarding = useCallback(async (input: OnboardingInput) => {
    if (input.pin !== null) assertPin(input.pin);
    if (input.suggestedTemplateIds.length < 1 || input.suggestedTemplateIds.length > 3) throw new Error('Choisis entre une et trois premières quêtes.');
    await apply((current) => {
      if (current.settings.onboardingCompleted) throw new Error('Le premier lancement est déjà terminé.');
      let next = addChildProfile(current, input.child, clock.nowIso(), ids);
      const childId = next.settings.activeChildId;
      if (!childId) throw new Error('Le premier profil n’a pas pu être sélectionné.');
      next = { ...next, settings: { ...next.settings, parentPin: input.pin, defaultValidationMode: input.defaultValidationMode, onboardingCompleted: true } };
      if (input.automatic) {
        const plan = { ...defaultPlan, mode: input.defaultValidationMode === 'child' ? 'alone' as const
          : input.defaultValidationMode === 'together' ? 'guided' as const : 'trust' as const };
        return prepareDay({ ...next, settings: { ...next.settings, plans: { [childId]: plan } } },
          clock.todayLocal(), clock.nowIso(), ids, undefined, input.suggestedTemplateIds);
      }
      for (const templateId of input.suggestedTemplateIds) {
        const template = builtinQuestTemplates.find((candidate) => candidate.id === templateId);
        if (!template) throw new Error('Une quête suggérée est introuvable.');
        next = addQuestSchedule(next, {
          questTemplateId: template.id,
          questFamilyId: template.familyId,
          worldId: template.worldId,
          childIds: [childId],
          kind: 'immediate',
          startDate: clock.todayLocal(),
          dayMoment: moment(template.familyId),
          priority: 'required',
          validationMode: template.requiresAdultHelp ? 'together' : input.defaultValidationMode,
        }, clock.nowIso(), clock.todayLocal(), ids);
      }
      return next;
    });
    setParentUnlocked(false);
  }, [apply]);

  const flow = useCallback(async (command: (current: FamilyState, now: string) => FamilyState) => {
    await apply((current) => command(current, clock.nowIso()));
  }, [apply]);

  const createCustomQuest = useCallback(async (
    template: Omit<QuestTemplateInput, 'familyId'>,
    schedule: Omit<QuestScheduleInput, 'questTemplateId' | 'questFamilyId' | 'worldId'>,
  ) => {
    await apply((current) => {
      const created = addCustomQuestTemplate(current, template, clock.nowIso(), ids);
      const createdTemplate = created.state.customQuestTemplates.find((candidate) => candidate.id === created.questTemplateId)!;
      return addQuestSchedule(created.state, {
        ...schedule,
        questTemplateId: createdTemplate.id,
        questFamilyId: createdTemplate.familyId,
        worldId: createdTemplate.worldId,
      }, clock.nowIso(), clock.todayLocal(), ids);
    });
  }, [apply]);

  const importBackup = useCallback(async (content: string) => {
    const imported = refreshScheduledOccurrences(parseFamilyBackup(content).state, clock.todayLocal(), clock.nowIso(), ids);
    const now = clock.nowIso();
    await queue.enqueue(() => ({ ...imported, settings: { ...imported.settings, lastBackupAt: now } }), (current, next) => repository.replaceWithBackup(current, next, 'before-import', now));
    setParentUnlocked(false);
    await refreshBackups();
  }, [queue, refreshBackups]);

  return createFamilyController({
    state,
    ready,
    ...(error !== undefined ? { error } : {}),
    parentUnlocked: parentUnlocked || state.settings.parentPin === null,
    backups,
    queue,
    repository,
    clock,
    ids,
    apply,
    flow,
    completeOnboarding,
    createCustomQuest,
    importBackup,
    refreshBackups,
    setParentUnlocked,
    setBackups,
  });
}
