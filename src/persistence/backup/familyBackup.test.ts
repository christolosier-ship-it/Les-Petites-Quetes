import { describe, expect, it } from 'vitest';
import { createEmptyFamilyState } from '../../application/model/FamilyState';
import { parseFamilyBackup, serializeFamilyBackup } from './familyBackup';

describe('sauvegarde familiale', () => {
  it('restaure un état équivalent après export', () => {
    const state = {
      ...createEmptyFamilyState(),
      settings: { ...createEmptyFamilyState().settings, parentPin: '1234' },
    };
    const restored = parseFamilyBackup(serializeFamilyBackup(state, '2026-07-16T10:00:00.000Z'));
    expect(restored.state).toEqual(state);
  });

  it('conserve les décorations par profil et univers', () => {
    const state = createEmptyFamilyState();
    const decorations = { 'child-1:world.mouse-house': 'stars', 'child-2:world.mouse-house': 'flowers' } as const;
    const data = serializeFamilyBackup({ ...state, settings: { ...state.settings, decorations } }, '2026-12-26T10:00:00.000Z');
    expect(parseFamilyBackup(data).state.settings.decorations).toEqual(decorations);
  });

  it('retrouve la nappe, les fleurs et la guirlande de chaque enfant', () => {
    const state = createEmptyFamilyState();
    const kitchens = {
      lou: { variants: [25, 95, 145], cloth: 'dots', bouquet: 'daisies', lights: 'moons' },
      leo: { cloth: 'checks', bouquet: 'poppies', lights: 'stars' },
    } as const;
    const data = serializeFamilyBackup({ ...state, settings: { ...state.settings, kitchens } }, '2026-12-28T10:00:00.000Z');
    expect(parseFamilyBackup(data).state.settings.kitchens).toEqual(kitchens);
  });

  it('refuse un JSON étranger ou incomplet', () => {
    expect(() => parseFamilyBackup('{')).toThrow(/JSON valide/);
    expect(() => parseFamilyBackup('{"format":"autre"}')).toThrow(/Les Petites Quêtes/);
  });
});
