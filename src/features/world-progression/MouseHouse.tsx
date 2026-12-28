import { position } from './housePosition';
import { useState } from 'react';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { KitchenStyle } from '../../application/model/FamilyState';
import { Cutout, Wall } from './PaperArt';
import { HouseStage } from './HouseStage';
import { discoveries, spaces } from './discoveries';
import '../../styles/oak.css';
import '../../styles/feast.css';

interface Props {
  count: number;
  style: KitchenStyle;
  choose: (next: KitchenStyle) => void;
  visitKitchen: () => void;
}

const floors = [[120, 133], [90, 101], [13, 30], [60, 40]];

function HouseMap({ count, open }: { count: number; open: (id: number) => void }) {
  return <div className="oak-map">
    {floors.map(row => <div key={row[0]}>{row.map(start => {
      const room = spaces.find(space => space.start === start)!;
      if (count < start) return <div key={start} className="oak-wood" />;
      const last = spaces[spaces.indexOf(room) + 1]?.start ?? 150;
      return <button key={start} type="button" onClick={() => open(start)} aria-label={room.title}>
        <Wall scene={room.backdrop} />
        {discoveries.filter(([n]) => n >= start && n < last && n <= count).map(([id, , x, y, w]) =>
          <span key={id} style={position(x, y, w)}><Cutout id={id} /></span>)}
        <span className="mini-mouse" style={position(54, 74, 20)}><Cutout id={room.cast[0]} /></span>
        <b>{room.title}</b>
      </button>;
    })}</div>)}
  </div>;
}

function Feast({ style }: Pick<Props, 'style'>) {
  const [take, replay] = useState(0);
  return <div className="oak-show" key={take} aria-label="La fête du grand chêne">
    <img className="oak-portrait" alt="La famille réunie dans le grand chêne illuminé" src={getAssetUrl('book.oak')} />
    <div className="oak-supper" aria-hidden="true">
      <Wall scene={1} />
      {[151, 152, 153, 154, 155, 156].map((id, i) => <div className="oak-guest" key={id}
        style={{ ...position(10 + 16 * i, 57, 18), animationDelay: i * .12 + 's' }}><Cutout id={id} /></div>)}
      <div className={'tablecloth long ' + style.cloth} />
      <div className="oak-cake"><Cutout id={144} /></div>
      <div className="oak-bell"><Cutout id={150} /></div>
      <div className="oak-bowl"><Cutout id={1} /></div>
      <div className="oak-flip"><Cutout id={2} /></div>
    </div>
    <div className="oak-lift"><Wall scene={3} /><div><Cutout id={64} /><Cutout id={148} /></div></div>
    <div className="oak-ray"><Cutout id={148} /></div>
    {[85, 65, 41, 18].map((y, i) => <div className="oak-light" key={y} style={{
      top: y + '%', animationDelay: (11 + i * .92) + 's',
    }} />)}
    <div className="oak-applause">{[151, 152, 153, 154, 155, 156].map(id =>
      <div key={id}><Cutout id={id} /></div>)}</div>
    <button className="oak-replay" type="button" aria-label="Rejouer la fête du grand chêne" onClick={() => replay(take + 1)}>
      <Cutout id={149} />
    </button>
  </div>;
}

export default function MouseHouse({ count, style, choose, visitKitchen }: Props) {
  const available = spaces.filter(space => space.start <= count);
  const [room, open] = useState<number>(count === 150 ? 150 : available[available.length - 1]!.start);
  const current = available.find(space => space.start === room);
  const index = current ? available.indexOf(current) : room === 150 ? available.length : -1;
  const previous = available[index - 1];
  const next = available[index + 1];
  return <div className="oak-book">
    {room === 150 ? <Feast style={style} /> : current
      ? <HouseStage key={room} space={current} count={count} style={style} choose={choose} />
      : <HouseMap count={count} open={open} />}
    <nav className="oak-nav" aria-label="Explorer la maison">
      {count >= 30 && <button type="button" onClick={() => open(0)} aria-pressed={room === 0}>Maison</button>}
      <button type="button" aria-label="Pièce précédente" onClick={() => previous ? open(previous.start) : visitKitchen()}>‹</button>
      <select aria-label="Choisir une pièce" value={room} onChange={event => open(Number(event.target.value))}>
        {count >= 30 && <option value="0">Vue en coupe</option>}
        {available.map(space => <option key={space.start} value={space.start}>{space.title}</option>)}
        {count === 150 && <option value="150">La grande fête</option>}
      </select>
      <button type="button" aria-label="Pièce suivante" disabled={!next && (room === 150 || count < 150)}
        onClick={() => open(next?.start ?? 150)}>›</button>
      {count === 150 && room !== 150 && <button type="button" onClick={() => open(150)}>★ Fête</button>}
    </nav>
  </div>;
}
