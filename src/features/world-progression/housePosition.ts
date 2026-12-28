import bounds from './paperBounds.json';

// Each 172 px tile has different transparent margins. Scale the visible artwork
// in stage heights. Pin its bottom centre to a shelf, tabletop or floor.
export function position(id: number, x: number, floor: number, height: number, flat = false) {
  const box = bounds[String(id) as keyof typeof bounds];
  if (!box || box.length !== 4) throw new Error('Découpe inconnue : ' + id);
  const [left, right, top, bottom] = box as [number, number, number, number];
  const unit = height / (bottom - top);
  const ratio = 9 / 16;
  const depth = flat ? .38 : 1;
  return {
    left: x - unit * (left + right) * ratio / 2 + '%',
    top: floor - unit * bottom * depth + '%',
    width: unit * 172 * ratio + '%',
    height: unit * 172 * depth + '%',
  };
}
