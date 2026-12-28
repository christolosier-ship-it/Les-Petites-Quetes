import type { KitchenStyle } from '../../application/model/FamilyState';

export const kitchenGoals = [
  [1, 'Le bol étoilé'], [2, 'La crêpe volante'], [3, 'La confiture'], [4, 'La chaise haute'],
  [5, 'La nappe'], [6, 'La grande tablée'], [7, 'Le panier de pain'], [8, 'La théière'],
  [9, 'Le fauteuil à bascule'], [10, 'Le bouquet'], [11, 'La guirlande'], [12, 'Le goûter'],
  [13, 'Le tablier de Milo'],
  [20, 'Papi Noisette'], [30, 'La salle à manger'], [40, 'Le potager'], [60, 'La réserve'],
  [80, 'Basile'], [90, 'La chambre'], [101, 'Le balcon'], [120, 'L’atelier'], [150, 'La fête du grand chêne'],
] as const;

export const initialKitchen: KitchenStyle = { cloth: 'checks', bouquet: 'daisies', lights: 'stars' };
