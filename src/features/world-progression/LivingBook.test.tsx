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
    expect(screen.queryByLabelText('La poêle')).not.toBeInTheDocument();
    rerender(scene(2));
    fireEvent.click(screen.getByLabelText('La poêle'));
    expect(container.querySelector('.mouse-kitchen')).toHaveAttribute('data-playing', 'flip');
    rerender(scene(5));
    fireEvent.click(screen.getByText('Décorer'));
    fireEvent.click(screen.getByText('Pois'));
    expect(updatePreferences).toHaveBeenCalledWith({ kitchens: { lou: { cloth: 'dots', bouquet: 'daisies', lights: 'stars' } } });
    rerender(scene(10));
    fireEvent.click(screen.getByLabelText('Faire briller le décor'));
    expect(container.querySelectorAll('.shower i')).toHaveLength(15);
    expect(screen.queryByLabelText('La cloche du goûter')).not.toBeInTheDocument();
    rerender(scene(12));
    fireEvent.click(screen.getByLabelText('La cloche du goûter'));
    expect(container.querySelector('.mouse-kitchen')).toHaveAttribute('data-playing', 'feast');
    rerender(scene(20));
    expect(screen.getByLabelText('Un nouvel ami')).toBeInTheDocument();
    for (const [count, covers] of [[30, 3], [60, 2], [90, 1], [120, 0], [150, 0]] as const) {
      rerender(scene(count));
      expect(container.querySelectorAll('.room-cover')).toHaveLength(covers);
    }
    fireEvent.click(screen.getByRole('button', { name: 'Le fauteuil' }));
    expect(container.querySelector('.shower')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Visiter la cuisine'));
    expect(screen.getByLabelText('La cloche du goûter')).toBeInTheDocument();
    expect(screen.getByText('Ton tableau est complet !')).toBeInTheDocument();
  });

  it('permet un essai depuis le compteur réel et le rétablit en quittant le décor', () => {
    const updatePreferences = vi.fn();
    const app = { state: createEmptyFamilyState(), updatePreferences } as unknown as FamilyAppController;
    const scene = (count: number) => <LivingBook app={app} childId="lou" count={count}
      world={findWorldDefinition('world.mouse-house')} onJournal={vi.fn()} />;
    const view = render(scene(11));
    fireEvent.click(screen.getByText('+1'));
    fireEvent.click(screen.getByLabelText('Changer la nappe'));
    expect(screen.getByLabelText('La cloche du goûter')).toBeInTheDocument();
    fireEvent.click(screen.getByText('−1'));
    expect(screen.queryByLabelText('La cloche du goûter')).not.toBeInTheDocument();
    fireEvent.click(screen.getByText('−1'));
    expect(screen.getByLabelText('Progression simulée')).toHaveValue(10);
    expect(updatePreferences).not.toHaveBeenCalled();
    view.unmount();
    const next = render(scene(11));
    expect(screen.getByLabelText('Quêtes validées')).toHaveValue(11);
    next.rerender(scene(0));
    expect(screen.getByText('−1')).toBeDisabled();
    next.rerender(scene(150));
    expect(screen.getByText('+1')).toBeDisabled();
  });

  it('simule toutes les découvertes sans toucher au profil ni à ses préférences', () => {
    const updatePreferences = vi.fn();
    const app = { state: createEmptyFamilyState(), updatePreferences } as unknown as FamilyAppController;
    const { container } = render(<LivingBook app={app} childId="lou" count={3}
      world={findWorldDefinition('world.mouse-house')} onJournal={vi.fn()} />);
    fireEvent.click(screen.getByText('Simuler les quêtes'));
    const kitchen = container.querySelector('.mouse-kitchen');
    const actions = ['lamp', 'bowl', 'flip', 'jam', 'baby', 'cloth', 'sister', 'bread', 'tea', 'rock', 'dance', 'lights', 'feast'];
    actions.forEach((action, index) => {
      if (index) fireEvent.click(screen.getByText('+1'));
      expect(kitchen).toHaveAttribute('data-playing', action);
      expect(container.querySelectorAll('.k-touch')).toHaveLength(index + 1);
      fireEvent.click(screen.getByLabelText('La lampe'));
      fireEvent.click(container.querySelector('.target-' + action)!);
      expect(kitchen).toHaveAttribute('data-playing', action);
    });
    expect(container.querySelector('.tablecloth.dots')).toBeInTheDocument();
    expect(container.querySelector('.bouquet.poppies')).toBeInTheDocument();
    expect(container.querySelector('.party-lights')).toHaveTextContent('☾');
    fireEvent.click(screen.getByLabelText('La cloche du goûter'));
    expect(screen.getByLabelText('Quêtes simulées')).toHaveValue('12');
    fireEvent.change(screen.getByLabelText('Palier'), { target: { value: '150' } });
    fireEvent.click(screen.getByText('Décorer'));
    fireEvent.click(screen.getByText('Étoiles'));
    fireEvent.click(screen.getByText('Remise à zéro'));
    expect(screen.getByLabelText('Quêtes simulées')).toHaveValue('0');
    fireEvent.click(screen.getByText('+10'));
    expect(container.querySelector('.tablecloth.checks')).toBeInTheDocument();
    fireEvent.click(screen.getByText('Quitter la simulation'));
    expect(container.querySelectorAll('.k-touch')).toHaveLength(4);
    expect(updatePreferences).not.toHaveBeenCalled();
  });
});
