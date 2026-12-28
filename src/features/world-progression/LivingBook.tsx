import { MouseKitchen } from './MouseKitchen';
import { initialKitchen, kitchenGoals } from './kitchenGoals';
import { KitchenDecor } from './KitchenDecor';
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
  [1, 'Première découverte'], [5, 'Décoration'], [10, 'Pluie d’étoiles'],
  [20, 'Un nouvel ami'], [30, 'Agrandissement'], [60, 'Deuxième extension'],
  [90, 'Troisième extension'], [120, 'Quatrième extension'], [150, 'Tableau complet'],
] as const;

export function LivingBook({ app, childId, world, count: actual, onJournal, onBack }: Props) {
  const [editing, setEditing] = useState(false);
  const [preview, setPreview] = useState<number | null>(null);
  const [sample, setSample] = useState(initialKitchen);
  const [night, setNight] = useState(false);
  const [season, setSeason] = useState('spring');
  const [take, setTake] = useState(0);
  const simulated = preview !== null;
  const count = simulated ? preview : actual;
  const [spark, setSpark] = useState(0);
  const settings = app.state.settings;
  const key = childId + ':' + world.id;
  const [sampleDecor, setSampleDecor] = useState('none');
  const decoration = simulated ? sampleDecor : settings.decorations?.[key] ?? 'none';
  const house = world.id === 'world.mouse-house';
  const [visitKitchen, setVisitKitchen] = useState(false);
  const expanded = house && count >= 30 && !visitKitchen && !!onJournal;
  const kitchen = house && !expanded;
  const style = simulated ? sample : settings.kitchens?.[childId] ?? initialKitchen;
  function step(delta: -1 | 1) {
    if (!simulated) {
      setSample(style);
      setSampleDecor(decoration);
    }
    setPreview(current => Math.max(0, Math.min(150, (current ?? Math.min(actual, 150)) + delta)));
    setEditing(false);
    setSpark(0);
  }

  function choose(nextStyle: typeof initialKitchen) {
    if (simulated) setSample(nextStyle);
    else void app.updatePreferences({ kitchens: { ...settings.kitchens, [childId]: nextStyle } });
  }
  const next = (house ? kitchenGoals : milestones).find(([goal]) => goal > count);
  const rooms = Math.min(5, Math.floor(count / 30));
  const options = { stars: 'Étoiles', flowers: 'Fleurs', none: 'Retirer' } as const;

  return <section className="living" aria-label={world.name}>
    {import.meta.env.DEV && house && <div data-dev-scene-tools="">
      {simulated ? <>
        <label>Simulation · {count} / 150 <input aria-label="Quêtes simulées" type="range" min="0" max="150"
          value={count} onChange={event => setPreview(event.target.valueAsNumber)} /></label>
        <button onClick={() => setPreview(Math.min(150, count + 10))}>+10</button>
        <select aria-label="Palier" value={count} onChange={event => setPreview(Number(event.target.value))}>
          {Array.from({ length: 151 }, (_, n) => <option key={n} value={n}>{n} {kitchenGoals.find(([id]) => id === n)?.[1]}</option>)}
        </select>
        <button aria-pressed={night} onClick={() => setNight(!night)}>{night ? 'Nuit' : 'Jour'}</button>
        <select aria-label="Saison" value={season} onChange={event => setSeason(event.target.value)}>
          <option value="spring">Printemps</option><option value="summer">Été</option>
          <option value="autumn">Automne</option><option value="winter">Hiver</option>
        </select>
        <button onClick={() => setTake(take + 1)}>Rejouer</button>
        <button onClick={() => { setPreview(0); setNight(false); setSeason('spring'); setSample(initialKitchen); setSampleDecor('none'); setVisitKitchen(false); setEditing(false); setSpark(0); }}>Remise à zéro</button>
        <button onClick={() => { setPreview(null); setVisitKitchen(false); setEditing(false); setSpark(0); }}>Quitter la simulation</button>
      </> : <button onClick={() => { setSample(style); setSampleDecor(decoration); setPreview(0); setNight(false); setSeason('spring'); setEditing(false); }}>Simuler les quêtes</button>}
    </div>}
    {house && count >= 30 && onJournal && <button className="room-switch" onClick={() => {
      setVisitKitchen(!visitKitchen); setEditing(false);
    }}>{expanded ? 'Visiter la cuisine' : 'Voir toute la maison'}</button>}
    <div className={kitchen ? 'kitchen-stage parallax-scene' : expanded ? 'house-stage parallax-scene' : 'panorama parallax-scene'} data-world-id={world.id}
      data-season={simulated ? season : undefined} data-night={simulated && night ? 'yes' : undefined}>
      {kitchen ? <MouseKitchen key={String(simulated) + take} choose={choose} count={count} style={style} onSpark={() => setSpark(value => value + 1)} />
        : expanded ? <img className="world-art" src={getAssetUrl('book.house')} alt={world.name} />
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
          [30, 25, 56, 'La poêle'],
          [60, 33, 75, 'La réserve'],
          [90, 38, 37, 'Le lit'],
          [120, 45, 16, 'Le grenier'],
          [150, 69, 57, 'Le fauteuil'],
        ] as const).map(([goal, x, y, label]) => count >= goal && <button key={goal} className="hit secret"
          style={{ left: x + '%', top: y + '%' }} aria-label={label}
          onClick={() => goal === 30 ? setVisitKitchen(true) : setSpark(value => value + 1)} />)}
        <button className="hit paper-journal" aria-label="Mon carnet" onClick={onJournal} />
      </>}
      {!kitchen && count >= 5 && decoration !== 'none' && <div className="garland" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <span key={i} style={{ marginTop: Math.sin(i * Math.PI / 8) * 18 }}>{decoration === 'stars' ? '★' : '✿'}</span>)}
      </div>}
      {count >= 1 && <button className={expanded ? 'magic house-magic' : 'magic'} aria-label="Faire briller le décor" onClick={() => setSpark(value => value + 1)}>✦</button>}
      {!house && count >= 20 && <span className="little-friend" aria-label="Un nouvel ami" role="img">🐦</span>}
      {spark > 0 && <div className="shower" key={spark} aria-hidden="true">
        {Array.from({ length: count >= 10 ? 15 : 3 }, (_, i) => <i key={i} style={{ left: (i * 37 + 8) % 93 + '%', animationDelay: i * 0.06 + 's' }}>★</i>)}
      </div>}
      <div className="scene-tools">
        {house && onJournal ? <div className="quest-stepper" role="group" aria-label="Simuler la progression">
          <button type="button" disabled={count <= 0} onClick={() => step(-1)}>−1</button>
          <strong aria-live="polite">{simulated && <small>Essai</small>}{Math.min(count, 150)} / 150</strong>
          <button type="button" disabled={count >= 150} onClick={() => step(1)}>+1</button>
        </div> : <strong>{Math.min(count, 150)} / 150</strong>}
        <button disabled={count < 5} onClick={() => setEditing(!editing)} aria-expanded={editing}>{count < 5 ? 'Décorer dès 5 quêtes' : 'Décorer'}</button>
      </div>
    </div>
    {kitchen && editing && count >= 5 && <KitchenDecor choose={choose} style={style} count={count} />}
    {!kitchen && editing && count >= 5 && <div className="button-row">
      {(Object.keys(options) as Array<keyof typeof options>).map(id => <Button key={id}
        aria-pressed={decoration === id} onClick={() => simulated ? setSampleDecor(id) : void app.updatePreferences({ decorations: { ...settings.decorations, [key]: id } })}>
        {options[id]}</Button>)}
    </div>}
    <progress max={150} value={Math.min(count, 150)} aria-label={simulated ? 'Progression simulée' : 'Quêtes validées'} />
    {kitchen && <p className="k-hint">{count < 1 ? 'Touche la lampe de Tartine !' : count >= 12 ? 'Sonne la cloche pour le goûter !' : 'Touche les objets pour les faire bouger !'}</p>}
    <p>{next ? next[1] + ' à ' + next[0] + (next[0] === 1 ? ' quête' : ' quêtes') : 'Ton tableau est complet !'}</p>
  </section>;
}
