import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { Card } from '../../components/primitives/Card';
import { LivingBook } from './LivingBook';
import { findWorldDefinition } from '../../content/world/worldCatalog';
import type { WorldId } from '../../domain/world/WorldDefinition';

interface WorldViewProps {
  readonly app: FamilyAppController;
  readonly childId?: string;
  readonly worldId?: WorldId;
  readonly onBack?: () => void;
  readonly onJournal?: () => void;
  readonly compact?: boolean;
}

export function WorldView({ app, childId, worldId = 'world.firefly-forest', compact = false, onJournal, onBack }: WorldViewProps) {
  const selectedChildId = childId ?? app.state.settings.activeChildId;
  const child = app.state.children.find((candidate) => candidate.id === selectedChildId);
  const world = findWorldDefinition(worldId);
  const progress = app.state.worldProgress.find((candidate) => candidate.childId === selectedChildId && candidate.worldId === worldId);

  if (!child) return <Card><p>Choisis ou crée un profil pour découvrir les univers.</p></Card>;
  return (
    <div className={compact ? 'world-layout world-layout--compact' : 'world-layout'}>
      <LivingBook key={child.id + world.id} app={app} childId={child.id} world={world} count={progress?.completionCount ?? 0} onJournal={onJournal} onBack={onBack} />
    </div>
  );
}
