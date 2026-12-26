import type { QuestFamilySeed } from '../QuestFamily';
import { MOUSE_WORLD_ID } from '../../world/worldCatalog';

export const mouseQuestFamilies: readonly QuestFamilySeed[] = [
  {
    id: 'family.mouse.table', worldId: MOUSE_WORLD_ID, categoryId: 'family-help', illustrationId: 'world.mouse-house-cover', rewardDefinitionId: 'reward.mouse-house.table', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Je mets la table', instruction: 'Pose ta serviette près de ton assiette.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Je mets la table', instruction: 'Compte les places et distribue les serviettes.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Je mets la table', instruction: 'Prépare les places avec les serviettes et les cuillères, puis vérifie le compte.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.mouse.toys', worldId: MOUSE_WORLD_ID, categoryId: 'family-help', illustrationId: 'world.mouse-house-cover', rewardDefinitionId: 'reward.mouse-house.toys', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Je range mes jouets', instruction: 'Remets un jouet dans son panier.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Je range mes jouets', instruction: 'Trie tes jouets par famille et range chaque groupe.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Je range mes jouets', instruction: 'Organise un coin de jeux et explique ton rangement.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.mouse.socks', worldId: MOUSE_WORLD_ID, categoryId: 'family-help', illustrationId: 'world.mouse-house-cover', rewardDefinitionId: 'reward.mouse-house.socks', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Les chaussettes jumelles', instruction: 'Retrouve deux chaussettes pareilles.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Les chaussettes jumelles', instruction: 'Forme trois paires de chaussettes propres.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Les chaussettes jumelles', instruction: 'Trie les chaussettes propres par paire et range-les dans les tiroirs.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.mouse.books', worldId: MOUSE_WORLD_ID, categoryId: 'family-help', illustrationId: 'world.mouse-house-cover', rewardDefinitionId: 'reward.mouse-house.books', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Ma bibliothèque', instruction: 'Remets un livre à sa place.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Ma bibliothèque', instruction: 'Range tes livres du plus petit au plus grand.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Ma bibliothèque', instruction: 'Classe tes livres par thème et montre où trouver une histoire.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
  {
    id: 'family.mouse.bed', worldId: MOUSE_WORLD_ID, categoryId: 'family-help', illustrationId: 'world.mouse-house-cover', rewardDefinitionId: 'reward.mouse-house.bed', requiresAdultHelp: false, defaultValidation: 'parent',
    variants: {
      '3-5': { title: 'Un lit douillet', instruction: 'Installe ton doudou sur ton lit.', readingLevel: 'visual', estimatedMinutes: 3 },
      '6-8': { title: 'Un lit douillet', instruction: 'Arrange ton oreiller et étale ta couverture.', readingLevel: 'short-text', estimatedMinutes: 5 },
      '9-10': { title: 'Un lit douillet', instruction: 'Refais ton lit et prépare ton coin lecture.', readingLevel: 'independent', estimatedMinutes: 8 },
    },
  },
];
