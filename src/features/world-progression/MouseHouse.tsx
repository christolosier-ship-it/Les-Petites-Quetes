import { position } from './housePosition';
import { useState } from 'react';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { KitchenStyle } from '../../application/model/FamilyState';
import { Cutout, Wall } from './PaperArt';
import { HouseStage } from './HouseStage';
import { spaces } from './discoveries';
import '../../styles/oak.css';
import '../../styles/feast.css';

interface Props {
  count: number;
  style: KitchenStyle;
  choose: (next: KitchenStyle) => void;
  visitKitchen: () => void;
}

// The same cutaway is used during exploration and at the end of the celebration.
const wings = [
  [120, 10, 4, 45, 22], [133, 55, 4, 34, 22],
  [90, 10, 28, 44, 20], [96, 54, 28, 28, 20], [101, 82, 28, 16, 20],
  [13, 6, 51, 30, 24], [30, 36, 51, 29, 24], [20, 65, 51, 28, 24],
  [60, 8, 78, 32, 19], [76, 40, 78, 20, 19], [40, 60, 78, 34, 19],
] as const;

function HouseMap({ count, open }: { count: number; open: (id: number) => void }) {
  return <div className="oak-map">
    <img className="oak-portrait" src={getAssetUrl('book.great-oak')} alt="La Maison des Souris en coupe" />
    {wings.map(([id, x, y, w, h]) => {
      const area = { left: x + '%', top: y + '%', width: w + '%', height: h + '%' };
      return count < id ? <div key={id} style={area} className="oak-shutters" /> :
        <button key={id} type="button" onClick={() => open(id)} style={area}
          aria-label={spaces.find(space => space.start === id)?.title} />;
    })}
    {count === 150 && <button className="oak-replay" type="button" aria-label="Rejouer la fête" onClick={() => open(150)}>
      <Cutout id={149} />
    </button>}
  </div>;
}

function Feast({ style }: Pick<Props, 'style'>) {
  const [take, replay] = useState(0);
  return <div className="oak-show" key={take} aria-label="La fête du grand chêne">
    <img className="oak-portrait" alt="La famille dans le grand chêne illuminé" src={getAssetUrl('book.great-oak')} />
    <div className="oak-supper" aria-hidden="true">
      <Wall scene={1} />
      <div className="oak-guest" style={position(151, 18, 83, 43)}><Cutout id={151} /></div>
      <div className="oak-guest" style={position(152, 34, 74, 34)}><Cutout id={152} /></div>
      <div className="oak-guest" style={position(153, 66, 74, 34)}><Cutout id={153} /></div>
      <div className={'tablecloth ' + style.cloth} />
      <div className="oak-cake" style={position(144, 48, 56, 22)}><Cutout id={144} /></div>
      <div className="oak-bell" style={position(150, 29, 56, 12)}><Cutout id={150} /></div>
      <div className="oak-bowl"><Cutout id={1} /></div>
      <div className="oak-flip"><Cutout id={2} /></div>
    </div>
    <div className="oak-lift" aria-hidden="true">
      <Wall scene={3} />
      <div className="oak-guest" style={position(155, 38, 84, 40)}><Cutout id={155} /></div>
      <div className="oak-basket" style={position(64, 59, 83, 44)}><Cutout id={64} /><Cutout id={148} /></div>
    </div>
    <div className="oak-ray"><Cutout id={148} /></div>
    {[85, 65, 41, 18].map((y, i) => <div className="oak-light" key={y} style={{
      top: y + '%', animationDelay: (11 + i * .92) + 's',
    }} />)}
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
