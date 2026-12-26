import type { WorldSceneRendererProps } from './WorldSceneProps';
import { useGameDisplay } from './useGameDisplay';
import '../../styles/arcade-game.css';

const games = {
  origin: {
    title: 'Origin',
    src: '/games/origin/index.html',
    preview: null,
    genre: 'RPG 16-bit',
    allow: 'autoplay; fullscreen',
  },
  vroom: {
    title: 'Vroom Scadoodles',
    src: '/games/vroom-scadoodles/index.html',
    preview: '/games/vroom-scadoodles/index.png',
    genre: 'Course dessinée',
    allow: 'autoplay; fullscreen; gamepad',
  },
};

type ArcadeProps = WorldSceneRendererProps & { readonly game: keyof typeof games };

export default function ArcadeGame({ game, world, compact = false }: ArcadeProps) {
  const { expanded, frameRef, toggle } = useGameDisplay();
  const { title, src, preview, genre, allow } = games[game];
  const mode = compact ? ' arcade-game--compact' : expanded ? ' arcade-game--expanded' : '';

  return (
    <section className={`arcade-game arcade-game--${game}${mode}`} data-world-id={world.id} aria-label={`Mini-jeu ${world.name}`}>
      <div className="arcade-game__viewport">
        {compact ? (
          <>
            {preview && <img className="arcade-game__preview" src={preview} alt="" loading="lazy" />}
            <div className="arcade-game__compact-cover" aria-hidden="true">
              <span>{genre}</span>
              <strong>{world.name}</strong>
            </div>
          </>
        ) : (
          <iframe ref={frameRef} className="arcade-game__frame" src={src} title={`${title} · ${world.name}`} allow={allow} />
        )}
      </div>
      {!compact && (
        <button type="button" className="arcade-game__expand" onClick={toggle} aria-pressed={expanded}>
          {expanded ? 'Quitter le grand écran' : 'Grand écran'}
        </button>
      )}
    </section>
  );
}
