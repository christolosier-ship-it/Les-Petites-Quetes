import type { QuestFamilySeed } from '../QuestFamily';
import { EMOTION_WORLD_ID } from '../../world/worldCatalog';

export const emotionQuestFamilies: readonly QuestFamilySeed[] = [
  {
    id: 'family.emotion.mood', worldId: EMOTION_WORLD_ID, categoryId: 'kindness', illustrationId: 'world.emotion-village-cover', rewardDefinitionId: 'reward.emotion-village.mood', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Ma météo intérieure', instruction: 'Mime ta météo du jour avec ton visage.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Ma météo intérieure', instruction: 'Dessine une météo pour ton humeur.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Ma météo intérieure', instruction: 'Trouve deux mots pour ton humeur et une activité qui te ferait du bien.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.emotion.share', worldId: EMOTION_WORLD_ID, categoryId: 'kindness', illustrationId: 'world.emotion-village-cover', rewardDefinitionId: 'reward.emotion-village.share', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Je partage', instruction: 'Propose un jouet à quelqu’un.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Je partage', instruction: 'Propose un jeu où chacun joue à son tour.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Je partage', instruction: 'Imagine une façon de partager un jeu et demande si elle convient à chacun.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.emotion.thanks', worldId: EMOTION_WORLD_ID, categoryId: 'kindness', illustrationId: 'world.emotion-village-cover', rewardDefinitionId: 'reward.emotion-village.thanks', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Un petit merci', instruction: 'Fais un signe pour dire merci.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Un petit merci', instruction: 'Remercie quelqu’un pour un geste précis.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Un petit merci', instruction: 'Écris ou raconte un merci en expliquant ce que tu as apprécié.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.emotion.listen', worldId: EMOTION_WORLD_ID, categoryId: 'kindness', illustrationId: 'world.emotion-village-cover', rewardDefinitionId: 'reward.emotion-village.listen', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'À ton écoute', instruction: 'Écoute quelqu’un raconter sa journée.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'À ton écoute', instruction: 'Demande à quelqu’un son moment préféré et écoute sa réponse.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'À ton écoute', instruction: 'Écoute une histoire puis reformule ce que tu as compris.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.emotion.help', worldId: EMOTION_WORLD_ID, categoryId: 'kindness', illustrationId: 'world.emotion-village-cover', rewardDefinitionId: 'reward.emotion-village.help', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Un coup de patte', instruction: 'Demande si tu peux aider.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Un coup de patte', instruction: 'Propose ton aide puis attends la réponse.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Un coup de patte', instruction: 'Propose deux façons d’aider et respecte le choix de la personne.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
];
