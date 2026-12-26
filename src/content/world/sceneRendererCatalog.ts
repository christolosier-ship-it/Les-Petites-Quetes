import type { WorldId } from '../../domain/world/WorldDefinition';

export type SceneRendererId = 'generic-parallax' | 'beyond-fable' | 'vroom-scadoodles-game' | 'dragon-mountain-game';

const sceneRendererOverrides: Partial<Record<WorldId, SceneRendererId>> = {
  'world.firefly-forest': 'beyond-fable',
  'world.gnome-village': 'vroom-scadoodles-game',
  'world.dragon-mountain': 'dragon-mountain-game',
};

export function sceneRendererForWorld(worldId: WorldId): SceneRendererId {
  return sceneRendererOverrides[worldId] ?? 'generic-parallax';
}
