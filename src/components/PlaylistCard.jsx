import { ListMusic, Play } from 'lucide-react';
import { AlbumArt } from './AlbumArt';
import './PlaylistCard.css';

export function PlaylistCard({ playlist, trackCount, onSelect }) {
  return (
    <article className="playlist-card">
      <div className="playlist-card__art">
        <AlbumArt moodId={playlist.coverMood} size="sm" />
      </div>
      <div className="playlist-card__info">
        <h3 className="playlist-card__title">{playlist.name}</h3>
        <p className="playlist-card__desc">{playlist.description}</p>
        <span className="playlist-card__count">
          <ListMusic size={14} aria-hidden="true" />
          {trackCount} {trackCount === 1 ? 'canción' : 'canciones'}
        </span>
      </div>
      <button
        type="button"
        className="playlist-card__btn"
        onClick={() => onSelect(playlist)}
        aria-label={`Abrir playlist ${playlist.name}`}
      >
        <Play size={17} aria-hidden="true" />
      </button>
    </article>
  );
}
