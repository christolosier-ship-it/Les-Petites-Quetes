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
  return <div className="oak-wall" style={{ backgroundImage: 'url("' + getAssetUrl('book.rooms') + '")',
    backgroundPosition: (scene % 2) * 100 + '% ' + Math.floor(scene / 2) * 50 + '%' }} />;
}
