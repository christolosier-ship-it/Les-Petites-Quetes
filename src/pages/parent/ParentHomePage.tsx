import { getAssetUrl } from '../../assets/registry/catalog';
import { PlanPanel } from '../../features/planning/PlanPanel';
import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { TabBar } from '../../components/layout/TabBar';
import { Button } from '../../components/primitives/Button';
import { ChildProfilesPanel } from '../../features/child-profile/ChildProfilesPanel';
import { ParentLock } from '../../features/parent-lock/ParentLock';
import { QuestLibraryPanel } from '../../features/quest-library/QuestLibraryPanel';
import { SettingsPanel } from '../../features/settings/SettingsPanel';
import { ParentTodayPanel } from '../../features/validation/ParentTodayPanel';
import { ParentWorldsPanel } from '../../features/world-progression/ParentWorldsPanel';

interface ParentHomePageProps { readonly app: FamilyAppController; readonly onBack: () => void; }
const tabs = [
  { id: 'today', label: 'Aujourd’hui' },
  { id: 'plan', label: 'Programme' },
  { id: 'quests', label: 'Quêtes' },
  { id: 'family', label: 'Famille' },
] as const;
type ParentTab = typeof tabs[number]['id'];

export function ParentHomePage({ app, onBack }: ParentHomePageProps) {
  const [tab, setTab] = useState<ParentTab>('today');
  if (!app.parentUnlocked) return <ParentLock hasPin={app.state.settings.parentPin.length > 0} onSetPin={app.setParentPin} onUnlock={app.unlockParent} onBack={onBack} />;
  const children = app.state.children.filter(child => !child.deletedAt && !child.isArchived);
  const current = children.find(child => child.id === app.state.settings.activeChildId) ?? children[0];
  const waiting = (id: string) => app.state.occurrences.filter(q =>
    q.childId === id && !q.deletedAt && q.status === 'validation-requested').length;
  return (
    <section className="workspace parent-book" data-page="parent">
      <header className="book-heading">
        <Button variant="quiet" onClick={onBack} title="Verrouiller et revenir à l’accueil">Accueil</Button>
        <h2><img src={getAssetUrl('brand.app-icon')} alt="" />Espace parents</h2>
        {current ? <select aria-label="Changer de profil" value={current.id} onChange={event => void app.selectChild(event.target.value)}>
          {children.map(child => <option key={child.id} value={child.id}>
            {child.displayName}{waiting(child.id) ? ' (' + waiting(child.id) + ')' : ''}
          </option>)}
        </select> : <Button onClick={() => setTab('family')}>Famille</Button>}
      </header>
      {app.error && <p className="form-message" role="alert">{app.error}</p>}
      <TabBar tabs={tabs} active={tab} onChange={setTab} label="Navigation parent" />
      <div className="workspace-content">
        {tab === 'today' && <ParentTodayPanel app={app} onPlan={() => setTab('plan')} onManage={() => setTab('quests')} />}
        {tab === 'plan' && <PlanPanel app={app} />}
        {tab === 'quests' && <QuestLibraryPanel key={current?.id} app={app} />}
        {tab === 'family' && <div className="stack family-index">
          <details name="family"><summary>Enfants · profils et avatars</summary><ChildProfilesPanel app={app} /></details>
          <details name="family"><summary>Univers · progrès de {current?.displayName ?? 'la famille'}</summary><ParentWorldsPanel app={app} /></details>
          <details name="family"><summary>Réglages · son, animations, code et sauvegardes</summary><SettingsPanel app={app} /></details>
        </div>}
      </div>
    </section>
  );
}
