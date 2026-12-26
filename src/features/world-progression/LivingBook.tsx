import { useState } from 'react';
import type { FamilyAppController } from '../../app/controller/FamilyAppController';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { WorldDefinition } from '../../domain/world/WorldDefinition';
import { ParallaxScene } from '../../components/world/ParallaxScene';
import { Button } from '../../components/primitives/Button';

interface Props {
  app: FamilyAppController;
  childId: string;
  world: WorldDefinition;
  count: number;
  onBack?: (() => void) | undefined;
  onJournal: (() => void) | undefined;
}

const milestones = [
  [1, 'Premier trésor'], [5, 'Décoration'], [10, 'Pluie d’étoiles'],
  [20, 'Un nouvel ami'], [30, 'Agrandissement'], [60, 'Deuxième extension'],
  [90, 'Troisième extension'], [120, 'Quatrième extension'], [150, 'Tableau complet'],
] as const;

export function LivingBook({ app, childId, world, count, onJournal, onBack }: Props) {
  const [editing, setEditing] = useState(false);
  const [surprise, setSurprise] = useState('');
  const [spark, setSpark] = useState(0);
  const settings = app.state.settings;
  const key = childId + ':' + world.id;
  const decoration = settings.decorations?.[key] ?? 'none';
  const next = milestones.find(([goal]) => goal > count);
  const house = world.id === 'world.mouse-house';
  const expanded = house && count >= 30 && !!onJournal;
  const rooms = Math.min(5, Math.floor(count / 30));
  const options = { stars: 'Étoiles', flowers: 'Fleurs', none: 'Retirer' } as const;

  return <section className="living" aria-label={world.name}>
    <div className={expanded ? 'house-stage parallax-scene' : 'panorama parallax-scene'} data-world-id={world.id}>
      {expanded ? <img className="world-art" src={getAssetUrl('book.house')} alt={world.name} />
        : <div className="world-art" style={{ width: (100 + 12 * (5 - rooms)) + '%' }}>
          <ParallaxScene world={world} stage={count >= 150 ? 3 : count >= 30 ? 2 : count >= 5 ? 1 : 0}
            reducedMotion={settings.reducedMotion === 'reduce'} />
        </div>}
      {expanded && <>
        {rooms < 4 && <div className="room-cover attic">Grenier · 120</div>}
        {rooms < 3 && <div className="room-cover bedroom">Chambres · 90</div>}
        {rooms < 2 && <div className="room-cover cellar">Réserve · 60</div>}
        <button className="hit paper-back" aria-label="Retour à la carte" onClick={onBack} />
        {([
          [30, 25, 56, 'La poêle', 'La crêpe a fait trois tours avant de retomber dans la poêle !'],
          [60, 33, 75, 'La réserve', 'Une souris a rangé les noisettes par taille.'],
          [90, 38, 37, 'Le lit', 'Chut… un souriceau rêve de confiture.'],
          [120, 45, 16, 'Le grenier', 'Une étoile s’est glissée entre deux livres.'],
          [150, 69, 57, 'Le fauteuil', 'Papi raconte le premier goûter de la famille.'],
        ] as const).map(([goal, x, y, label, story]) => count >= goal && <button key={goal} className="hit secret"
          style={{ left: x + '%', top: y + '%' }} aria-label={label}
          onClick={() => { setSpark(value => value + 1); setSurprise(story); }} />)}
        {surprise && <button className="story-note" onClick={() => setSurprise('')}>{surprise} ×</button>}
        <button className="hit paper-journal" aria-label="Mon carnet" onClick={onJournal} />
      </>}
      {count >= 5 && decoration !== 'none' && <div className="garland" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ marginTop: Math.sin(i * Math.PI / 8) * 18 }}>{decoration === 'stars' ? '★' : '✿'}</span>)}
      </div>}
      {count >= 1 && <button className={expanded ? "magic house-magic" : "magic"} aria-label="Faire briller le décor" onClick={() => setSpark(value => value + 1)}>✦</button>}
      {count >= 20 && <span className="little-friend" aria-label="Un nouvel ami" role="img">{house ? '🐭' : '🐦'}</span>}
      {spark > 0 && <div className="shower" key={spark} aria-hidden="true">
        {Array.from({ length: count >= 10 ? 15 : 3 }, (_, i) => <i key={i} style={{ left: (i * 37 + 8) % 93 + '%', animationDelay: i * 0.06 + 's' }}>★</i>)}
      </div>}
      <div className="scene-tools">
        <strong>{Math.min(count, 150)} / 150</strong>
        <button disabled={count < 5} onClick={() => setEditing(!editing)} aria-expanded={editing}>{count < 5 ? 'Décorer dès 5 quêtes' : 'Décorer'}</button>
      </div>
    </div>
    {editing && count >= 5 && <div className="button-row">
      {(Object.keys(options) as Array<keyof typeof options>).map(id => <Button key={id}
        aria-pressed={decoration === id} onClick={() => void app.updatePreferences({ decorations: { ...settings.decorations, [key]: id } })}>
        {options[id]}</Button>)}
    </div>}
    <progress max={150} value={Math.min(count, 150)} aria-label="Quêtes validées" />
    <p>{next ? next[1] + ' à ' + next[0] + (next[0] === 1 ? ' quête' : ' quêtes') : 'Ton tableau est complet !'}</p>
  </section>;
}
