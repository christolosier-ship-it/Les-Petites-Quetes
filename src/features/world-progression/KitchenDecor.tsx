import type { KitchenStyle } from '../../application/model/FamilyState';
import { Button } from '../../components/primitives/Button';

const choices = [
  [5, 'Nappe', 'cloth', [['checks', 'Carreaux'], ['dots', 'Pois']]],
  [10, 'Fleurs', 'bouquet', [['daisies', 'Marguerites'], ['poppies', 'Coquelicots']]],
  [11, 'Guirlande', 'lights', [['stars', 'Étoiles'], ['moons', 'Lunes']]],
] as const;

interface Props {
  choose: (next: KitchenStyle) => void;
  count: number;
  style: KitchenStyle;
}

export function KitchenDecor({ choose, count, style }: Props) {
  return <div className="kitchen-options">
    {choices.map(([goal, title, field, options]) => count >= goal && <fieldset key={field}>
      <legend>{title}</legend>
      {options.map(([id, name]) => <Button key={id} variant={style[field] === id ? 'primary' : 'quiet'}
        aria-pressed={style[field] === id} onClick={() => choose({ ...style, [field]: id })}>{name}</Button>)}
    </fieldset>)}
  </div>;
}
