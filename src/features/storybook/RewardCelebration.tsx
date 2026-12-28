import { useEffect } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { Button } from '../../components/primitives/Button';
import { findRewardDefinition, findWorldDefinition } from '../../content/world/worldCatalog';
import type { WorldId } from '../../domain/world/WorldDefinition';
import { playCelebrationSound } from '../../platform/audio/playCelebrationSound';

interface RewardCelebrationProps {
  readonly app: FamilyAppController;
  readonly childId: string;
  readonly onViewWorld: (worldId: WorldId) => void;
}

export function RewardCelebration({ app, childId, onViewWorld }: RewardCelebrationProps) {
  const grant = app.state.rewardGrants.find(
    (candidate) => candidate.childId === childId && !app.state.acknowledgedRewardGrantIds.includes(candidate.id),
  );
  const reward = grant ? findRewardDefinition(grant.rewardDefinitionId) : undefined;
  const world = reward ? findWorldDefinition(reward.worldId) : undefined;
  const grantId = grant?.id;
  const soundEnabled = app.state.settings.soundEnabled;
  const durationSeconds = app.state.settings.celebrationDurationSeconds;
  const acknowledgeReward = app.acknowledgeReward;

  useEffect(() => {
    if (grantId) playCelebrationSound(soundEnabled);
  }, [grantId, soundEnabled]);

  useEffect(() => {
    if (!grantId) return undefined;
    const timeout = globalThis.setTimeout(
      () => void acknowledgeReward(grantId),
      durationSeconds * 1_000,
    );
    return () => globalThis.clearTimeout(timeout);
  }, [acknowledgeReward, durationSeconds, grantId]);

  if (!grant || !reward || !world) return null;
  const activeGrantId = grant.id;
  const activeWorldId = world.id;

  return (
    <div className="reward-celebration" data-reward-celebration>
      <Button onClick={() => {
        void app.acknowledgeReward(activeGrantId);
        onViewWorld(activeWorldId);
      }}>
        <span className="celebration-sparkles" aria-hidden="true">✦ </span>{world.shortName}
      </Button>
    </div>
  );
}
