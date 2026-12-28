import type { KitchenStyle } from '../../application/model/FamilyState';

export const kitchenGoals = [
  [1, 'Le bol étoilé'], [2, 'La crêpe volante'], [3, 'La confiture'], [4, 'La chaise haute'],
  [5, 'La nappe'], [6, 'La grande tablée'], [7, 'Le panier de pain'], [8, 'La théière'],
  [9, 'Le fauteuil à bascule'], [10, 'Le bouquet'], [11, 'La guirlande'], [12, 'Le goûter'],
  [20, 'Papi et son livre'], [30, 'La salle à manger'], [60, 'La réserve'], [90, 'Les chambres'],
  [120, 'Le grenier'], [150, 'La maison complète'],
] as const;

export const initialKitchen: KitchenStyle = { cloth: 'checks', bouquet: 'daisies', lights: 'stars' };
