import { useState, type ReactNode } from 'react';
import { getAssetUrl } from '../../assets/registry/catalog';

export function OpeningBook({ children, first = false }: { children: ReactNode; first?: boolean }) {
  const [skipped, setSkipped] = useState(!first);
  return (
    <section className="opening-book" data-page={first ? 'onboarding' : 'parent-lock'}
      onKeyDown={event => { if (event.key === 'Escape') setSkipped(true); }}>
      <div className="story-front">
        <img className="story-art" src={getAssetUrl('book.opening')} alt="" />
        <h1>Les Petites<br />Quêtes</h1>
        <div className="book-sparks" aria-hidden="true"><i>✦</i><i>✦</i><i>✦</i></div>
        {!skipped && <button className="turn-cover" onAnimationEnd={() => setSkipped(true)}
          onClick={() => setSkipped(true)} aria-label="Passer l’introduction">
          <img src={getAssetUrl('brand.app-icon')} alt="" />
          <span>Passer</span>
        </button>}
      </div>
      <div className="story-page" onFocus={() => setSkipped(true)} onPointerDown={() => setSkipped(true)}>
        {children}
      </div>
    </section>
  );
}
