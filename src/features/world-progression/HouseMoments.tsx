import { Cutout, Wall } from './PaperArt';
import { position } from './housePosition';

// Source room, destination room, passenger, parcel and recipient.
const errands: Record<number, [number, number, number, number, number]> = {
  38: [0, 1, 151, 38, 153], 49: [2, 1, 152, 49, 151],
  51: [2, 0, 155, 51, 151], 60: [2, 3, 155, 50, 152],
  64: [3, 0, 64, 62, 151], 66: [3, 0, 152, 66, 14],
  71: [3, 0, 70, 71, 151], 78: [3, 1, 152, 78, 31],
  84: [0, 1, 84, 18, 153], 89: [1, 4, 152, 89, 153],
  109: [2, 2, 109, 108, 46], 124: [2, 5, 124, 79, 156],
  138: [5, 1, 138, 0, 154], 140: [5, 2, 140, 0, 155],
  142: [2, 1, 146, 142, 154], 148: [3, 5, 64, 148, 156],
};

export function HouseMoments({ id }: { id: number }) {
  const errand = errands[id];
  if (errand) {
    const [from, to, rider, cargo, host] = errand;
    return <div className="oak-trip">
      <section><Wall scene={from} /></section>
      <section><Wall scene={to} /></section>
      <div className="oak-host"><Cutout id={host} /></div>
      <div className="oak-rider"><Cutout id={rider} />{cargo > 0 && <Cutout id={cargo} />}</div>
      {id === 71 && <div className="oak-return"><Cutout id={53} /></div>}
    </div>;
  }
  if ([110, 147, 149].includes(id)) return <div className="oak-bloom">
    {Array.from({ length: 7 }, (_, i) => <div key={i} style={{
      ...position(i * 14 + 8, id === 110 ? 83 : 15 + Math.sin(i / 2) * 22, 12),
      animationDelay: .3 + i * .24 + 's',
    }}><Cutout id={id === 110 ? 47 : id === 147 ? 75 : 149} /></div>)}
  </div>;
  if ([130, 131, 132].includes(id)) return <div className="oak-play">
    <Wall scene={id === 131 ? 2 : 0} />
    <div><Cutout id={151} /></div><div><Cutout id={2} /></div><div><Cutout id={152} /></div>
  </div>;
  if ([88, 133, 134, 135, 136, 137].includes(id)) return <div className="oak-sky">
    {Array.from({ length: 19 }, (_, i) => <b key={i} style={{ left: (i * 43) % 93 + '%', top: (i * 17) % 83 + '%' }}>✦</b>)}
    <Cutout id={id === 133 ? 1 : id === 137 ? 137 : 136} />
  </div>;
  return null;
}
