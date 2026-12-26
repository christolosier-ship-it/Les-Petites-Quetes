import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { worldCatalog } from '../../content/world/worldCatalog';
import { ParallaxScene } from './ParallaxScene';

afterEach(cleanup);

describe('Tableaux des univers', () => {
  it.each(worldCatalog)('$name affiche les quatre stades et respecte la réduction des mouvements', (world) => {
    const { container, rerender } = render(<ParallaxScene world={world} stage={0} compact reducedMotion />);
    expect(container.querySelector('.parallax-scene--compact')).toHaveAttribute('data-world-id', world.id);
    for (const stage of [0, 1, 2, 3] as const) {
      rerender(<ParallaxScene world={world} stage={stage} reducedMotion />);
      expect(container.querySelector('.parallax-scene')).toHaveAttribute('data-world-stage', String(stage));
      expect(container.querySelectorAll('img')).toHaveLength(stage + 1);
      expect(container.querySelector('iframe')).toBeNull();
      for (const layer of container.querySelectorAll<HTMLElement>('.parallax-layer')) {
        expect(layer.style.transform).toBe('');
      }
    }
  });
});
