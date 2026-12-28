import { position } from './housePosition';
import { useState, type PointerEvent } from 'react';
import { houseChoices, type KitchenStyle } from '../../application/model/FamilyState';
import { Cutout, Wall } from './PaperArt';
import { HouseMoments } from './HouseMoments';
import { discoveries, spaces } from './discoveries';

type Space = typeof spaces[number];
type Item = typeof discoveries[number];

interface Props {
  space: Space;
  count: number;
  style: KitchenStyle;
  choose: (next: KitchenStyle) => void;
}

const motifs: Record<number, string> = { 35: '♥', 45: '☀', 85: '☰', 95: '★', 115: '★', 145: '★' };

export function HouseStage({ space, count, style, choose }: Props) {
  const end = spaces[spaces.indexOf(space) + 1]?.start ?? 150;
  const items = discoveries.filter(([id]) => id >= space.start && id < end && id <= count);
  const [action, setAction] = useState({ item: items.find(([id]) => id === count), turn: 0 });
  const active = action.item?.[0];
  const variants = style.variants ?? [];
  function play(item: Item) {
    const option = houseChoices.find(n => n === item[0]);
    if (option) choose({ ...style, variants: variants.includes(option)
      ? variants.filter(n => n !== option) : [...variants, option] });
    setAction(previous => ({ item, turn: previous.turn + 1 }));
  }

  function move(e: PointerEvent<HTMLDivElement>) {
    const bounds = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--tilt', String((e.clientX - bounds.left) / bounds.width - .5));
  }

  return <div className="oak-stage" data-place={space.start} data-active={active} onPointerMove={move}
    onPointerLeave={e => e.currentTarget.style.setProperty('--tilt', '0')}>
    <Wall scene={space.backdrop} />
    {space.cast.map(([id, x, y, h]) =>
      <div key={id} className="oak-actor" data-mouse={id} style={position(id, x, y, h)} aria-hidden="true">
        <Cutout id={id} />
      </div>)}
    {items.map(item => {
      const [id, title, x, floor, height, motion] = item;
      const option = houseChoices.find(n => n === id);
      const alternate = option !== undefined && variants.includes(option);
      return <button type="button" className="oak-prop" data-goal={id} key={id} aria-label={title}
        aria-pressed={option ? alternate : undefined}
        style={position(id, x, floor, height, motion === 'mat')} onClick={() => play(item)}>
        <span key={active === id ? action.turn : -1} data-motion-name={active === id ? motion : undefined}>
          {![21, 30, 101, 134].includes(id) && <Cutout id={id} />}
          {alternate && motifs[id] && <em aria-hidden="true">{motifs[id]}</em>}
        </span>
      </button>;
    })}
    {action.item && <HouseMoments key={action.turn} item={action.item} />}
  </div>;
}
