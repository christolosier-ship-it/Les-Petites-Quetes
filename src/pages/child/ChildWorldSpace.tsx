import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { TabBar } from '../../components/layout/TabBar';
import { Button } from '../../components/primitives/Button';
import { findWorldDefinition } from '../../content/world/worldCatalog';
import type { WorldId } from '../../domain/world/WorldDefinition';
import { ChildQuestList } from '../../features/daily-quests/ChildQuestList';
import { TreasurePanel } from '../../features/storybook/TreasurePanel';
import { WorldView } from '../../features/world-progression/WorldView';

interface ChildWorldSpaceProps {
  readonly app: FamilyAppController;
  readonly childId: string;
  readonly worldId: WorldId;
  readonly onBack: () => void;
  readonly onHome: () => void;
  readonly onJournal: () => void;
}

type ChildTab = 'world' | 'quests' | 'treasure';
const tabs = [
  { id: 'world', label: 'Décor' },
  { id: 'quests', label: 'Mes quêtes' },
  { id: 'treasure', label: 'Mon trésor' },
] as const;

export function ChildWorldSpace({ app, childId, worldId, onHome, onBack, onJournal }: ChildWorldSpaceProps) {
  const [tab, setTab] = useState<ChildTab>('world');
  const world = findWorldDefinition(worldId);
  return (
    <section className="child-world-space" data-world-space={worldId}>
      <header className="book-heading">
        <Button variant="quiet" onClick={onHome}>Accueil</Button>
        <h2>{world.name}</h2>
        <div className="book-links"><Button variant="quiet" onClick={onBack}>Mes univers</Button><Button variant="quiet" onClick={onJournal}>Mon carnet</Button></div>
      </header>
      <TabBar tabs={tabs} active={tab} onChange={setTab} label={`Navigation ${world.name}`} />
      <div className="workspace-content">
        {tab === 'world' && <WorldView app={app} childId={childId} worldId={worldId} onJournal={onJournal} onBack={onBack} compact />}
        {tab === 'quests' && <ChildQuestList app={app} childId={childId} worldId={worldId} />}
        {tab === 'treasure' && <TreasurePanel app={app} childId={childId} worldId={worldId} />}
      </div>
    </section>
  );
}
