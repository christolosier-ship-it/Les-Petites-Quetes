import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { houseChoices } from '../../application/model/FamilyState';
import { discoveries } from './discoveries';
import { initialKitchen } from './kitchenGoals';
import MouseHouse from './MouseHouse';

afterEach(cleanup);

it('propose chaque découverte dans sa pièce, sans dévoiler les suivantes', () => {
  const choose = vi.fn();
  const scene = (count: number) => <MouseHouse key={count} count={count} choose={choose}
    style={initialKitchen} visitKitchen={vi.fn()} />;
  const { container, rerender } = render(scene(13));
  expect(discoveries.map(([id]) => id)).toEqual(Array.from({ length: 137 }, (_, i) => i + 13));
  for (const [id, title] of discoveries) {
    rerender(scene(id));
    const last = container.querySelectorAll('[data-goal]');
    expect(last[last.length - 1]).toHaveAttribute('data-goal', String(id));
    expect(last[last.length - 1]).toHaveAttribute('aria-label', title);
    fireEvent.click(last[last.length - 1]!);
    expect(container.querySelector('.oak-effects')).toBeInTheDocument();
  }
  expect(choose.mock.calls.map(args => (args[0] as { variants: number[] }).variants[0])).toEqual(houseChoices);
  rerender(scene(150));
  const first = screen.getByLabelText('Rejouer la fête du grand chêne');
  fireEvent.click(first);
  expect(first).not.toBeInTheDocument();
  expect(screen.getByLabelText('Rejouer la fête du grand chêne')).toBeInTheDocument();
  expect(choose).toHaveBeenCalledTimes(houseChoices.length);
});

it('conserve le même socle pour les objets et ferme les étages encore inconnus', () => {
  const { container } = render(<MouseHouse count={60} choose={vi.fn()} style={initialKitchen} visitKitchen={vi.fn()} />);
  expect(screen.getByLabelText('La réserve')).toBeInTheDocument();
  fireEvent.click(screen.getByText('Maison'));
  expect(container.querySelector('.oak-portrait')).toBeInTheDocument();
  expect(screen.queryByLabelText('La chambre')).not.toBeInTheDocument();
  fireEvent.click(screen.getByLabelText('Le coin de Papi'));
  const papi = screen.getByLabelText('Papi Noisette');
  const box = papi.style.cssText;
  fireEvent.click(screen.getByLabelText('Les lunettes'));
  expect(papi.style.cssText).toBe(box);
  expect(container.querySelectorAll('[data-mouse="154"]')).toHaveLength(0);
  expect(container.querySelector('.oak-companion')).not.toBeInTheDocument();
});
