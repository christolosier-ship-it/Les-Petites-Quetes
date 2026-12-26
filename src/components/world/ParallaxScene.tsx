import { lazy, Suspense, type ComponentType } from 'react';
import { sceneRendererForWorld, type SceneRendererId } from '../../content/world/sceneRendererCatalog';
import { GenericParallaxScene } from './GenericParallaxScene';
import type { WorldSceneRendererProps } from './WorldSceneProps';

const BeyondFableForest = lazy(() => import('./BeyondFableForest').then((module) => ({ default: module.BeyondFableForest })));
const ArcadeGame = lazy(() => import('./ArcadeGame'));

const renderers = {
  'generic-parallax': GenericParallaxScene,
  'beyond-fable': BeyondFableForest,
  'vroom-scadoodles-game': (props) => <ArcadeGame key="vroom" game="vroom" {...props} />,
  'dragon-mountain-game': (props) => <ArcadeGame key="origin" game="origin" {...props} />,
} satisfies Record<SceneRendererId, ComponentType<WorldSceneRendererProps>>;

export function ParallaxScene(props: WorldSceneRendererProps) {
  const Renderer = renderers[sceneRendererForWorld(props.world.id)];
  return (
    <Suspense fallback={<div className="parallax-scene" aria-busy="true" />}>
      <Renderer {...props} />
    </Suspense>
  );
}
