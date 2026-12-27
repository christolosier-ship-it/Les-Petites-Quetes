import { getAssetUrl } from '../assets/registry/catalog';
import type { FamilyAppController } from '../app/controller/FamilyAppController';

interface WelcomePageProps {
  readonly opening: boolean;
  readonly onOpened: () => void;
  readonly app: FamilyAppController;
  readonly onOpenChild: (journal: boolean) => void;
  readonly onOpenParent: () => void;
}

export function WelcomePage({ app, opening, onOpened, onOpenChild, onOpenParent }: WelcomePageProps) {
  const profiles = app.state.children.filter(child => !child.isArchived && !child.deletedAt);
  const current = profiles.find(child => child.id === app.state.settings.activeChildId) ?? profiles[0];
  const pending = app.state.occurrences.filter(q => profiles.some(child => child.id === q.childId) && !q.deletedAt && q.status === 'validation-requested').length;
  return (
    <section className="picture-book cover" onPointerDownCapture={onOpened} onKeyDownCapture={onOpened} data-page="welcome" aria-label="Les Petites Quêtes">
      <img src="/book/home.webp" alt="Les Petites Quêtes" />
      <div className="book-profile">
        <img src={getAssetUrl('brand.app-icon')} alt="" />
        {current ? <select aria-label="Choisir un profil" value={current.id}
        onChange={event => void app.selectChild(event.target.value)}>
        {profiles.map(child => <option key={child.id} value={child.id}>{child.displayName}</option>)}
      </select> : <button onClick={onOpenParent}>Créer un profil</button>}
      </div>
      <button className="hit parents-link" onClick={onOpenParent}><span className="sr-label">Espace parent</span>
        {pending > 0 && <b className="paper-count">{pending}</b>}
      </button>
      <button className="hit journal-link" disabled={!current} aria-label="Mon carnet" onClick={() => onOpenChild(true)} />
      <button className="hit map-link" disabled={!current} aria-label="Mes univers" onClick={() => onOpenChild(false)} />
      <i className="light window-one" /><i className="light window-two" /><i className="wake" />
      {opening && <div className="welcome-spark" aria-hidden="true" onAnimationEnd={onOpened}>
        <span>✦</span><span>✦</span><span>✦</span>
      </div>}
      {app.error && <p role="alert">{app.error}</p>}
    </section>
  );
}
