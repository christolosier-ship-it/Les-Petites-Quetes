import { getAssetUrl } from '../../assets/registry/catalog';

export function Cutout({ id, className = '' }: { id: number; className?: string }) {
  const offset = id - 13;
  const image = id <= 3 ? 'book.pantry' : 'book.oak-' + Math.floor(offset / 36);
  return <i aria-hidden="true" className={'oak-cutout ' + className} style={{
    backgroundImage: 'url("' + getAssetUrl(image) + '")',
    backgroundSize: id <= 3 ? '400% 400%' : '600% 600%',
    backgroundPosition: id <= 3 ? ((id - 1) * 100 / 3 + '% 0') : (offset % 6) * 20 + '% ' + Math.floor(offset % 36 / 6) * 20 + '%',
  }} />;
}

export function Wall({ scene }: { scene: number }) {
  const bank = scene < 6 ? 'rooms' : scene < 10 ? 'inside' : 'work';
  const index = scene < 6 ? scene : (scene - 6) % 4;
  return <div className="oak-wall" style={{
    backgroundImage: 'url("' + getAssetUrl('book.' + bank) + '")',
    backgroundSize: scene < 6 ? '200% 300%' : '200% 200%',
    backgroundPosition: (index % 2) * 100 + '% ' + Math.floor(index / 2) * (scene < 6 ? 50 : 100) + '%',
  }} />;
}
