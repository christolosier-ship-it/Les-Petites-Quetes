import type { DayPlan } from './DayPlan';
import type { ChildProfile } from '../../domain/child/ChildProfile';
import type { QuestOccurrence } from '../../domain/completion/QuestOccurrenceTypes';
import type { Completion, RewardGrant, WorldProgress } from '../../domain/progression/ProgressionTypes';
import type { QuestTemplate } from '../../domain/quest/QuestTemplate';
import type { QuestSchedule } from '../../domain/schedule/QuestSchedule';
import type { ValidationMode } from '../../domain/shared/types';

export const SCHEMA_VERSION = 3;
export const CONTENT_VERSION = '3.0.0';

export type CelebrationDurationSeconds = 3 | 5 | 8;

export const houseChoices = [25, 35, 45, 55, 65, 75, 85, 95, 105, 115, 125, 135, 145] as const;
export type HouseChoice = typeof houseChoices[number];

export interface KitchenStyle {
  readonly variants?: readonly HouseChoice[];
  readonly cloth: 'checks' | 'dots';
  readonly bouquet: 'daisies' | 'poppies';
  readonly lights: 'stars' | 'moons';
}

export interface AppSettings {
  readonly kitchens?: Readonly<Record<string, KitchenStyle>>;
  readonly schemaVersion: typeof SCHEMA_VERSION;
  readonly contentVersion: string;
  readonly activeChildId?: string;
  /** null = accès libre choisi, chaîne vide = premier lancement inachevé. */
  readonly parentPin: string | null;
  readonly onboardingCompleted: boolean;
  readonly soundEnabled: boolean;
  readonly narrationEnabled: boolean;
  readonly reducedMotion: 'system' | 'reduce' | 'allow';
  readonly defaultValidationMode: ValidationMode;
  readonly celebrationDurationSeconds: CelebrationDurationSeconds;
  readonly plans?: Readonly<Record<string, DayPlan>>;
  readonly decorations?: Readonly<Record<string, 'stars' | 'flowers' | 'none'>>;
  readonly lastBackupAt?: string;
}

export interface FamilyState {
  readonly children: readonly ChildProfile[];
  readonly customQuestTemplates: readonly QuestTemplate[];
  readonly schedules: readonly QuestSchedule[];
  readonly occurrences: readonly QuestOccurrence[];
  readonly completions: readonly Completion[];
  readonly rewardGrants: readonly RewardGrant[];
  readonly worldProgress: readonly WorldProgress[];
  readonly acknowledgedRewardGrantIds: readonly string[];
  readonly questTemplateIdsNeedingWorldReview: readonly string[];
  readonly settings: AppSettings;
}

export function createEmptyFamilyState(): FamilyState {
  return {
    children: [],
    customQuestTemplates: [],
    schedules: [],
    occurrences: [],
    completions: [],
    rewardGrants: [],
    worldProgress: [],
    acknowledgedRewardGrantIds: [],
    questTemplateIdsNeedingWorldReview: [],
    settings: {
      schemaVersion: SCHEMA_VERSION,
      contentVersion: CONTENT_VERSION,
      parentPin: '',
      onboardingCompleted: false,
      soundEnabled: true,
      narrationEnabled: true,
      reducedMotion: 'system',
      defaultValidationMode: 'parent',
      celebrationDurationSeconds: 5,
    },
  };
}
