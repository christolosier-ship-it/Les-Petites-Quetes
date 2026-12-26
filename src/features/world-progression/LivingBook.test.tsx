import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { createEmptyFamilyState } from '../../application/model/FamilyState';
import { findWorldDefinition } from '../../content/world/worldCatalog';
import { LivingBook } from './LivingBook';

afterEach(cleanup);

describe('Livre et progression', () => {
  it('conserve les choix de chaque enfant et débloque la maison par étapes', () => {
    const updatePreferences = vi.fn();
    const app = { state: createEmptyFamilyState(), updatePreferences } as unknown as FamilyAppController;
    const scene = (count: number) => <LivingBook world={findWorldDefinition('world.mouse-house')}
      app={app} childId="lou" count={count} onJournal={vi.fn()} />;
    const { container, rerender } = render(scene(0));
    expect(screen.getByText('Décorer dès 5 quêtes')).toBeDisabled();
    rerender(scene(1));
    expect(screen.getByLabelText('Faire briller le décor')).toBeInTheDocument();
    rerender(scene(5));
    fireEvent.click(screen.getByText('Décorer'));
    fireEvent.click(screen.getByText('Fleurs'));
    expect(updatePreferences).toHaveBeenCalledWith({ decorations: { 'lou:world.mouse-house': 'flowers' } });
    rerender(scene(10));
    fireEvent.click(screen.getByLabelText('Faire briller le décor'));
    expect(container.querySelectorAll('.shower i')).toHaveLength(15);
    rerender(scene(20));
    expect(screen.getByLabelText('Un nouvel ami')).toBeInTheDocument();
    for (const [count, covers] of [[30, 3], [60, 2], [90, 1], [120, 0], [150, 0]] as const) {
      rerender(scene(count));
      expect(container.querySelectorAll('.room-cover')).toHaveLength(covers);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Le fauteuil' }));
    expect(screen.getByText(/Papi raconte/)).toBeInTheDocument();
    expect(screen.getByText('Ton tableau est complet !')).toBeInTheDocument();
  });
});
