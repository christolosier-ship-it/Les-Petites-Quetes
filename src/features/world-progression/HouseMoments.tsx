import { Cutout } from './PaperArt';
import type { discoveries } from './discoveries';

type Item = typeof discoveries[number];

// Effects start at the emitting object and expire in the same room.
export function HouseMoments({ item }: { item: Item }) {
  const [id, , x, floor, h, motion] = item;
  const bubbles = [27, 86, 96, 97, 98, 100].includes(id);
  const rain = [46, 108, 109, 110].includes(id);
  const steam = [36, 67, 68, 69, 144].includes(id);
  const stars = [22, 23, 74, 88, 119, 133, 134, 135, 136, 148, 149].includes(id);
  const kind = bubbles ? 'foam' : rain ? 'rain' : steam ? 'steam' : stars ? 'stars' : '';
  return <div className="oak-effects" aria-hidden="true" data-action={motion}>
    {kind && Array.from({ length: id === 110 ? 38 : 6 }, (_, i) =>
      <b key={i} className={'oak-' + kind} style={{
        left: (id === 110 ? (i * 43) % 98 : x + (i * 7 % 11) - 5) + '%',
        top: (id === 110 ? 22 : id === 46 ? 77 : floor - h * .75) + '%',
        animationDelay: i * (id === 110 ? .036 : .155) + 's',
      }}>{stars ? '✦' : ''}</b>)}
    {id === 26 && <div className="clock-bird"><Cutout id={146} /></div>}
    {id === 130 && <div className="paper-puppet"><Cutout id={151} /></div>}
    {id === 64 && <div className="travel-nut"><Cutout id={63} /></div>}
    {id === 33 && <div className="water-stream" />}
    {id === 21 && <div className="spectacle-light" />}
    {id === 22 && <div className="wall-shadow"><Cutout id={23} /></div>}
  </div>;
}
