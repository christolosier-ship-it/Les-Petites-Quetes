import { appCopy } from '../../content/validation/appCopy';
import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { ChildQuestList } from '../../features/daily-quests/ChildQuestList';
import { Button } from '../../components/primitives/Button';
import { Card } from '../../components/primitives/Card';

import type { WorldId } from '../../domain/world/WorldDefinition';
import { RewardCelebration } from '../../features/storybook/RewardCelebration';
import { WorldHub } from '../../features/world-hub/WorldHub';
import { ChildWorldSpace } from './ChildWorldSpace';

interface ChildHomePageProps {
  readonly app: FamilyAppController;
  readonly initialJournal: boolean;
  readonly onBack: () => void;
}

export function ChildHomePage({ app, onBack, initialJournal }: ChildHomePageProps) {
  const children = app.state.children.filter((child) => !child.isArchived && child.deletedAt === undefined);
  const activeChildId = children.find((child) => child.id === app.state.settings.activeChildId)?.id ?? children[0]?.id;
  const [journal, setJournal] = useState(initialJournal);
  const [worldId, setWorldId] = useState<WorldId>();

  if (activeChildId === undefined) {
    return <section className="centered-panel" data-page="child"><Card className="empty-card"><div aria-hidden="true">🌱</div><h2>Les univers attendent leur explorateur</h2><p>Un adulte doit d’abord créer un profil dans l’espace parent.</p><Button onClick={onBack}>{appCopy.backLabel}</Button></Card></section>;
  }

  const activeChild = children.find((child) => child.id === activeChildId)!;
  return (
    <section className="workspace workspace--child" data-page="child" data-age-band={activeChild.ageBand}>
      {app.error && <p role="alert">{app.error}</p>}
      <RewardCelebration app={app} childId={activeChildId} onViewWorld={setWorldId} />
      {worldId ? <ChildWorldSpace key={worldId} app={app} childId={activeChildId} worldId={worldId}
        onHome={onBack} onBack={() => { setWorldId(undefined); setJournal(false); }}
        onJournal={() => { setWorldId(undefined); setJournal(true); }} />
        : journal ? <>
          <header className="book-heading"><Button variant="quiet" onClick={onBack}>Accueil</Button><h2>Mon carnet</h2>
            <Button variant="quiet" onClick={() => setJournal(false)}>Mes univers</Button></header>
          <ChildQuestList app={app} childId={activeChildId} />
        </> : <WorldHub app={app} childId={activeChildId} onOpenWorld={setWorldId} onJournal={() => setJournal(true)} onHome={onBack} />}
    </section>
  );
}
