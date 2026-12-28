import { useRef, useEffect, type CSSProperties, type PointerEvent } from 'react';
import { getAssetUrl } from '../../assets/registry/catalog';
import type { KitchenStyle } from '../../application/model/FamilyState';

// Touch targets stay put while their paper cutouts move.
const secrets = [
  [0, 'lamp', 32, 15, 'La lampe'],
  [1, 'bowl', 29, 66, 'Le bol étoilé'],
  [2, 'flip', 39, 45, 'La poêle'],
  [3, 'jam', 41, 62, 'Le pot de confiture'],
  [4, 'baby', 54, 49, 'Le souriceau'],
  [5, 'cloth', 40, 77, 'Changer la nappe'],
  [6, 'sister', 66, 42, 'Lili'],
  [7, 'bread', 17, 68, 'Le panier de pain'],
  [8, 'tea', 82, 61, 'La théière'],
  [9, 'rock', 84, 40, 'Le fauteuil à bascule'],
  [10, 'dance', 70, 60, 'Le bouquet'],
  [11, 'lights', 61, 12, 'Changer la guirlande'],
  [12, 'feast', 53, 68, 'La cloche du goûter'],
] as const;

interface Props {
  choose: (next: KitchenStyle) => void;
  count: number;
  style: KitchenStyle;
  onSpark: () => void;
}

export function MouseKitchen({ count, style, onSpark, choose }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  // Restart only the affected pieces. Touch targets and focus stay in place.
  function animate(name: string) {
    const layer = stage.current;
    if (!layer) return;
    layer.removeAttribute('data-playing');
    void layer.offsetWidth;
    layer.dataset.playing = name;
  }

  useEffect(() => {
    animate(secrets.find(([goal]) => goal === count)?.[1] ?? '');
  }, [count]);

  function replay(name: string) {
    if (name === 'cloth') choose({ ...style, cloth: style.cloth === 'dots' ? 'checks' : 'dots' });
    if (name === 'lights') choose({ ...style, lights: style.lights === 'stars' ? 'moons' : 'stars' });
    if (name === 'dance') choose({ ...style, bouquet: style.bouquet === 'poppies' ? 'daisies' : 'poppies' });
    if (name === 'feast' || name === 'lamp') onSpark();
    animate(name);
  }

  function parallax(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const offset = (event.clientX - rect.left) / rect.width - .5;
    event.currentTarget.style.setProperty('--tilt', String(Math.round(offset * 16) / 8));
  }

  const assets = {
    '--kitchen': 'url("' + getAssetUrl('book.tartine') + '")',
    '--props': 'url("' + getAssetUrl('book.pantry') + '")',
    '--extra': 'url("' + getAssetUrl('book.bakery') + '")',
  } as CSSProperties;

  return <div ref={stage} className="mouse-kitchen" style={assets}
    onPointerMove={parallax} onPointerLeave={e => e.currentTarget.style.setProperty('--tilt', '0')}>
    <div className="k-back" aria-hidden="true">
      <i className="k-glow" />
      {count >= 2 && <i className="piece pancake" />}
      {count >= 3 && <i className="jam-drop" />}
      {count >= 9 && <div className="rocker">
        {count >= 20 ? <i className="piece grandpa" /> : <i className="piece extra rocking-chair" />}
        <i className="piece extra open-book" />
      </div>}
      {count >= 4 && <>
        <i className="piece high-chair" />
        <i className="piece baby" />
      </>}
      {count >= 6 && <i className="piece sister" />}
      <i className="table-edge" />
      {count >= 5 && <i className={'tablecloth ' + style.cloth + (count >= 6 ? ' long' : '')} />}
      {count >= 1 && <i className="piece bowl" />}
      {count >= 3 && <>
        <i className="piece jam" />
        <i className="piece lid" />
      </>}
      {count >= 7 && <>
        <i className="piece basket" />
        <i className="piece bun" />
      </>}
      {count >= 8 && <>
        <i className="piece teapot" />
        <i className="tea-heart">♥</i>
      </>}
      {count >= 10 && <i className={'piece bouquet ' + style.bouquet} />}
      {count >= 11 && <div className="party-lights">
        {Array.from({ length: 10 }, (_, n) => <i key={n} style={{
          top: Math.sin(Math.PI * n / 9) * 55 + '%', animationDelay: n * .15 + 's',
        }}>{style.lights === 'stars' ? '★' : '☾'}</i>)}
      </div>}
      {count >= 12 && <>
        <i className="piece stack-cakes" />
        <i className="piece bell" />
        <i className="piece pancake serving left-plate" />
        <i className="piece pancake serving right-plate" />
        <div className="delivery"><i className="piece extra baker" /></div>
      </>}
    </div>
    <div className="k-front" aria-hidden="true"><i className="piece oak" /></div>
    {secrets.map(([goal, name, x, y, label]) => count >= goal &&
      <button key={name} type="button" className={'k-touch target-' + name} aria-label={label}
        style={{ left: x + '%', top: y + '%' }} onClick={() => replay(name)} />)}
    {count >= 20 && <span className="sr-label" role="img" aria-label="Un nouvel ami">Papi</span>}
  </div>;
}
