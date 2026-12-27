import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { Card } from '../../components/primitives/Card';
import { LivingBook } from './LivingBook';
import { chaptersForWorld, findWorldDefinition, rewardsForWorld } from '../../content/world/worldCatalog';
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

  const rewards = rewardsForWorld(worldId).filter((reward) => progress?.unlockedRewardIds.includes(reward.id));
  const chapters = chaptersForWorld(worldId).filter((chapter) => progress?.unlockedStoryChapterIds.includes(chapter.id));
  if (!child) return <Card><p>Choisis ou crée un profil pour découvrir les univers.</p></Card>;
  return (
    <div className={compact ? 'world-layout world-layout--compact' : 'world-layout'}>
      <LivingBook key={child.id + world.id} app={app} childId={child.id} world={world} count={progress?.completionCount ?? 0} onJournal={onJournal} onBack={onBack} />
      {!compact && <div className="world-details">
        <Card as="section"><p className="eyebrow">Trésor de l’univers</p><h3>Objets et habitants</h3>{rewards.length === 0 ? <p>La première découverte apparaîtra après une quête terminée.</p> : <div className="reward-grid">{rewards.map((reward) => <div key={reward.id} className="reward-token"><span aria-hidden="true">✦</span><strong>{reward.label}</strong><small>{reward.description}</small></div>)}</div>}</Card>
        <Card as="section"><p className="eyebrow">Histoire</p><h3>Chapitres découverts</h3>{chapters.length === 0 ? <p>L’histoire commencera avec la première récompense.</p> : chapters.map((chapter) => <details key={chapter.id} className="story-chapter"><summary>{chapter.order}. {chapter.title}</summary><p>{chapter.body}</p></details>)}</Card>
      </div>}
    </div>
  );
}
