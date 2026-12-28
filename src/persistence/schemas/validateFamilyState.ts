import type { DayPlan } from '../../application/model/DayPlan';
import { WEEKDAYS, belongsTo } from '../../domain/shared/types';
import { isWorldId } from '../../domain/world/WorldDefinition';
import {
  houseChoices,
  CONTENT_VERSION,
  SCHEMA_VERSION,
  type AppSettings,
  type FamilyState,
} from '../../application/model/FamilyState';
import { isAvatarAllowedForAge } from '../../content/avatars/avatarCatalog';
import { VALIDATION_MODES } from '../../domain/shared/types';
import { assertFamilyReferences } from './familyReferences';
import {
  hydrateChild,
  hydrateCompletion,
  hydrateOccurrence,
  hydrateQuestTemplate,
  hydrateRewardGrant,
  hydrateSchedule,
  hydrateWorldProgress,
} from './hydrateEntities';
import {
  assertUniqueIds,
  boolean,
  integer,
  list,
  oneOf,
  optionalText,
  record,
  stringList,
} from './runtimeValidation';
import { assertWorldProgress } from './worldProgressValidation';

function celebrationDuration(source: Record<string, unknown>): 3 | 5 | 8 {
  const duration = integer(source, 'celebrationDurationSeconds', 1);
  if (duration === 3 || duration === 5 || duration === 8) return duration;
  throw new Error('La durée de célébration est inconnue.');
}

function hydratePlan(value: unknown): DayPlan {
  const data = record(value, 'programme');
  const target = integer(data, 'target', 1);
  const themes = stringList(data, 'themes');
  const schoolDays = stringList(data, 'schoolDays');
  if (target > 10 || !themes.every(isWorldId) || !schoolDays.every(day => belongsTo(day, WEEKDAYS))) {
    throw new Error('Programme de quêtes invalide.');
  }
  return {
    enabled: boolean(data, 'enabled'), target, themes, schoolDays,
    routines: stringList(data, 'routines'), excluded: stringList(data, 'excluded'),
    mode: oneOf(data, 'mode', ['trust', 'alone', 'guided'] as const),
    outdoors: boolean(data, 'outdoors'), plant: boolean(data, 'plant'),
  };
}

function hydrateSettings(value: unknown): AppSettings {
  const source = record(value, 'réglages');
  if (integer(source, 'schemaVersion', 1) !== SCHEMA_VERSION) throw new Error(`Version de schéma attendue : ${SCHEMA_VERSION}.`);
  const parentPin = source.parentPin;
  if (parentPin !== null && (typeof parentPin !== 'string' || !/^$|^\d{4}$/.test(parentPin))) throw new Error('Le code parent doit être vide ou contenir quatre chiffres.');
  const activeChildId = optionalText(source, 'activeChildId');
  const lastBackupAt = optionalText(source, 'lastBackupAt');
  return {
    ...(source.plans === undefined ? {} : {
      plans: Object.fromEntries(Object.entries(record(source.plans, 'programmes')).map(([id, plan]) => [id, hydratePlan(plan)])),
    }),
    ...(source.kitchens === undefined ? {} : {
      kitchens: Object.fromEntries(Object.entries(record(source.kitchens, 'cuisines')).map(([id, value]) => {
        const kitchen = record(value, 'cuisine');
        return [id, {
          ...(kitchen.variants === undefined ? {} : {
            variants: list(kitchen.variants, 'motifs').map(number => {
              const goal = houseChoices.find(id => id === number);
              if (!goal) throw new Error('Motif de maison inconnu.');
              return goal;
            }),
          }),
          cloth: oneOf(kitchen, 'cloth', ['checks', 'dots'] as const),
          bouquet: oneOf(kitchen, 'bouquet', ['daisies', 'poppies'] as const),
          lights: oneOf(kitchen, 'lights', ['stars', 'moons'] as const),
        }];
      })),
    }),
    ...(source.decorations === undefined ? {} : {
      decorations: Object.fromEntries(Object.keys(record(source.decorations, 'décorations')).map(key =>
        [key, oneOf(record(source.decorations, 'décorations'), key, ['stars', 'flowers', 'none'] as const)])),
    }),
    schemaVersion: SCHEMA_VERSION,
    contentVersion: typeof source.contentVersion === 'string' ? source.contentVersion : CONTENT_VERSION,
    ...(activeChildId !== undefined ? { activeChildId } : {}),
    parentPin,
    onboardingCompleted: boolean(source, 'onboardingCompleted'),
    soundEnabled: boolean(source, 'soundEnabled'),
    narrationEnabled: boolean(source, 'narrationEnabled'),
    reducedMotion: oneOf(source, 'reducedMotion', ['system', 'reduce', 'allow'] as const),
    defaultValidationMode: oneOf(source, 'defaultValidationMode', VALIDATION_MODES),
    celebrationDurationSeconds: celebrationDuration(source),
    ...(lastBackupAt !== undefined ? { lastBackupAt } : {}),
  };
}

function hydrateState(value: unknown): FamilyState {
  const source = record(value, 'état familial');
  return {
    children: list(source.children, 'children').map(hydrateChild),
    customQuestTemplates: list(source.customQuestTemplates, 'customQuestTemplates').map(hydrateQuestTemplate),
    schedules: list(source.schedules, 'schedules').map(hydrateSchedule),
    occurrences: list(source.occurrences, 'occurrences').map(hydrateOccurrence),
    completions: list(source.completions, 'completions').map(hydrateCompletion),
    rewardGrants: list(source.rewardGrants, 'rewardGrants').map(hydrateRewardGrant),
    worldProgress: list(source.worldProgress, 'worldProgress').map(hydrateWorldProgress),
    acknowledgedRewardGrantIds: stringList(source, 'acknowledgedRewardGrantIds'),
    questTemplateIdsNeedingWorldReview: stringList(source, 'questTemplateIdsNeedingWorldReview'),
    settings: hydrateSettings(source.settings),
  };
}

function assertCollectionIds(state: FamilyState): void {
  assertUniqueIds(state.children, 'children');
  assertUniqueIds(state.customQuestTemplates, 'customQuestTemplates');
  assertUniqueIds(state.schedules, 'schedules');
  assertUniqueIds(state.occurrences, 'occurrences');
  assertUniqueIds(state.completions, 'completions');
  assertUniqueIds(state.rewardGrants, 'rewardGrants');
  assertUniqueIds(state.worldProgress, 'worldProgress');
}

function assertFamilySettings(state: FamilyState): void {
  if (state.customQuestTemplates.some((template) => template.source !== 'custom')) throw new Error('Les données familiales ne doivent pas contenir de modèle intégré.');
  if (state.children.some((child) => !isAvatarAllowedForAge(child.avatarId, child.ageBand))) throw new Error('Un avatar ne correspond pas à la tranche d’âge du profil.');
  const customIds = new Set(state.customQuestTemplates.map((template) => template.id));
  if (state.questTemplateIdsNeedingWorldReview.some((id) => !customIds.has(id))) throw new Error('Une quête à vérifier est absente des modèles familiaux.');
  if (state.settings.activeChildId !== undefined) {
    const active = state.children.find((child) => child.id === state.settings.activeChildId);
    if (active === undefined || active.isArchived || active.deletedAt !== undefined) throw new Error('Le profil actif est absent ou archivé.');
  }
  if (state.settings.onboardingCompleted && (state.settings.parentPin === '' || state.children.length === 0)) throw new Error('Un onboarding terminé nécessite un choix d’accès parental et un profil enfant.');
}

export function validateFamilyState(value: unknown): FamilyState {
  const state = hydrateState(value);
  assertCollectionIds(state);
  assertFamilySettings(state);
  assertFamilyReferences(state);
  assertWorldProgress(state);
  return state;
}
