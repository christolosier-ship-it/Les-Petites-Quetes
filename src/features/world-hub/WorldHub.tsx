import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { findWorldDefinition } from '../../content/world/worldCatalog';
import type { WorldId } from '../../domain/world/WorldDefinition';

interface WorldHubProps {
  readonly app: FamilyAppController;
  readonly childId: string;
  readonly onOpenWorld: (worldId: WorldId) => void;
  readonly onJournal: () => void;
  readonly onHome: () => void;
}

// Spatial order of the eight destinations on the illustrated map.
const destinations: readonly WorldId[] = [
  'world.mouse-house', 'world.dragon-mountain', 'world.firefly-forest', 'world.gnome-village',
  'world.space-station', 'world.nature-discovery', 'world.creativity-workshop', 'world.emotion-village',
];

export function WorldHub({ app, childId, onOpenWorld, onJournal, onHome }: WorldHubProps) {
  return (
    <section className="picture-book atlas" aria-labelledby="world-hub-title">
      <h2 className="sr-label" id="world-hub-title">Choisis ton univers</h2>
      <img src="/book/map.webp" alt="" />
      <button className="hit paper-back" onClick={onHome} aria-label="Accueil" />
      <button className="hit paper-journal" onClick={onJournal} aria-label="Mon carnet" />
      <div className="world-tile-grid map-grid">
        {destinations.map(id => {
          const world = findWorldDefinition(id);
          const count = app.state.occurrences.filter(q => q.childId === childId && q.worldId === id &&
            !q.deletedAt && ['available', 'started'].includes(q.status) &&
            app.state.schedules.some(s => s.id === q.scheduleId && !s.isSuspended && !s.deletedAt)).length;
          return <button key={id} type="button" className="hit" data-world-tile={id}
            aria-label={world.name + (count ? ', ' + count + ' à faire' : '')} onClick={() => onOpenWorld(id)}>
            {count > 0 && <b className="world-notification paper-count">{count}</b>}
          </button>;
        })}
      </div>
      <i className="light firefly-one" /><i className="light firefly-two" /><i className="light lighthouse" /><i className="wake" />
    </section>
  );
}
