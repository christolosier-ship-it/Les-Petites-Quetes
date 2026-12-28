import { position } from './housePosition';
import { useState, type PointerEvent } from 'react';
import { houseChoices, type KitchenStyle } from '../../application/model/FamilyState';
import { Cutout, Wall } from './PaperArt';
import { HouseMoments } from './HouseMoments';
import { discoveries, spaces } from './discoveries';

export type Space = typeof spaces[number];
type Item = typeof discoveries[number];

function Effects({ item }: { item: Item }) {
  const [id, , x, y, , motion, companion] = item;
  const drops = [33, 46, 108, 109, 110].includes(id);
  const bubbles = [27, 86, 96, 97, 98, 100].includes(id);
  const path = [64, 78, 84, 124, 148].includes(id) ? 'rise'
    : [38, 49, 51, 63, 66, 70, 71, 76, 89, 123, 142].includes(id) ? 'across'
    : [17, 26, 43, 74, 104, 111, 130, 146].includes(id) ? 'emerge'
    : [23, 77, 82, 112, 116, 127, 132, 135].includes(id) ? 'project' : 'hop';
  return <div className="oak-effects" aria-hidden="true" data-action={motion}>
    <HouseMoments id={id} />
    {companion > 0 && <div className={'oak-companion ' + path}
      style={position(Math.min(85, Math.max(15, x)), Math.max(26, y - 5), path === 'project' ? 23 : 14)}>
      <Cutout id={companion} />
    </div>}
    {Array.from({ length: drops ? 24 : bubbles ? 9 : 5 }, (_, i) =>
      <b key={i} className={drops ? 'drizzle' : bubbles ? 'foam' : 'dust'} style={{
        left: (id === 110 ? (i * 43) % 98 : x + (i * 29 % 21) - 10) + '%',
        top: (drops ? y + 3 : y - 6) + '%', animationDelay: (i * .067) + 's',
      }}>{drops || bubbles ? '' : '✦'}</b>)}
  </div>;
}

interface Props {
  space: Space;
  count: number;
  style: KitchenStyle;
  choose: (next: KitchenStyle) => void;
}

export function HouseStage({ space, count, style, choose }: Props) {
  const end = spaces[spaces.indexOf(space) + 1]?.start ?? 150;
  const items = discoveries.filter(([id]) => id >= space.start && id < end && id <= count);
  const [action, setAction] = useState({ item: items[items.length - 1]!, turn: 0 });
  const active = action.item[0];
  const variants = style.variants ?? [];
  function play(item: Item) {
    const option = houseChoices.find(n => n === item[0]);
    if (option) choose({ ...style, variants: variants.includes(option)
      ? variants.filter(n => n !== option) : [...variants, option] });
    setAction(previous => ({ item, turn: previous.turn + 1 }));
  }

  function drag(e: PointerEvent<HTMLButtonElement>) {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.x - rect.width / 2;
    const y = e.clientY - rect.y - rect.height / 2;
    e.currentTarget.style.setProperty('--grab', x + 'px ' + y + 'px');
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--tilt', String((e.clientX - bounds.left) / bounds.width - .5));
  }

  return <div className="oak-stage" data-place={space.start} onPointerMove={move}
    onPointerLeave={e => e.currentTarget.style.setProperty('--tilt', '0')}>
    <Wall scene={space.backdrop} />
    <div className="oak-cast" aria-hidden="true">
      {space.cast.map((id, i) => <div key={id} className={'oak-actor actor-' + i}>
        <Cutout id={id} />
      </div>)}
    </div>
    {items.map(item => {
      const [id, title, x, y, width, motion] = item;
      const option = houseChoices.find(n => n === id);
      const alternate = option !== undefined && variants.includes(option);
      return <button type="button" className="oak-prop" data-goal={id} key={id}
        aria-label={title} aria-pressed={option ? alternate : undefined}
        onPointerDown={e => e.currentTarget.setPointerCapture(e.pointerId)}
        onPointerMove={drag} onLostPointerCapture={e => e.currentTarget.style.removeProperty('--grab')}
        style={position(x, y, width)} onClick={() => play(item)}>
        <span key={active === id ? action.turn : -1} data-motion-name={active === id ? motion : undefined}>
          <Cutout id={id} />
          {alternate && <em aria-hidden="true">{({ 35: '♥', 45: '☀', 85: '☰', 95: '★', 115: '★', 145: '★' } as Record<number, string>)[id]}</em>}
        </span>
        {id === count && <i className="oak-new" aria-hidden="true">✦</i>}
      </button>;
    })}
    <Effects key={action.turn} item={action.item} />
  </div>;
}
