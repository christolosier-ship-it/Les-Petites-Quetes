import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { findWorldDefinition } from '../../content/world/worldCatalog';
import { ParallaxScene } from './ParallaxScene';

afterEach(cleanup);

describe('Scènes de jeu', () => {
  it.each([
    ['world.firefly-forest', 'beyond-fable'],
    ['world.dragon-mountain', 'origin'],
    ['world.gnome-village', 'vroom-scadoodles'],
  ])('%s ne lance le jeu qu’à l’ouverture et libère le défilement à la fermeture', async (id, game) => {
    const world = findWorldDefinition(id);
    const props = { world, stage: 1, reducedMotion: true } as const;
    const { container, rerender, unmount } = render(<ParallaxScene {...props} compact />);
    await screen.findByText(world.name);
    expect(container.querySelector('iframe')).toBeNull();

    rerender(<ParallaxScene {...props} />);
    const button = await screen.findByRole('button');
    const frame = container.querySelector('iframe');
    expect(frame).toHaveAttribute('src', `/games/${game}/index.html`);
    const overflow = document.body.style.overflow;
    fireEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(document.body.style.overflow).toBe('hidden');
    expect(container.querySelector('iframe')).toBe(frame);
    fireEvent.click(button);
    expect(document.body.style.overflow).toBe(overflow);
    fireEvent.click(button);
    unmount();
    expect(document.body.style.overflow).toBe(overflow);
  });
});
