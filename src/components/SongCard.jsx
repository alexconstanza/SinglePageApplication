import { Heart, Pause, Play } from 'lucide-react';
import { AlbumArt } from './AlbumArt';
import './SongCard.css';

export function SongCard({
  song,
  isCurrent = false,
  isPlaying = false,
  onPlay,
  onToggleFavorite,
  isPreview = false,
}) {
  const activePlaying = isCurrent && isPlaying;

  return (
    <article className={`song-card ${isCurrent ? 'is-current' : ''}`}>
      <div className="song-card__artwork">
        <AlbumArt moodId={song.coverMood} size="md" isPlaying={activePlaying} />
        {!isPreview && (
          <button
            type="button"
            className="song-card__play-btn"
            onClick={() => onPlay?.(song)}
            aria-label={
              activePlaying
                ? `Pausar ${song.title} de ${song.artist}`
                : `Reproducir ${song.title} de ${song.artist}`
            }
          >
            {activePlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>
        )}
      </div>

      <div className="song-card__body">
        <div className="song-card__meta">
          <span className="song-card__genre">{song.genre || 'Género'}</span>
          <span className="song-card__duration">{song.duration || '0:00'}</span>
        </div>
        <h3 className="song-card__title">{song.title || 'Título de la canción'}</h3>
        <p className="song-card__artist">{song.artist || 'Artista'}</p>
      </div>

      {!isPreview && (
        <div className="song-card__footer">
          <span className="song-card__album">{song.album}</span>
          <button
            type="button"
            className={`icon-action-btn ${song.isFavorite ? 'is-favorited' : ''}`}
            onClick={() => onToggleFavorite?.(song.id)}
            aria-pressed={song.isFavorite}
            aria-label={
              song.isFavorite
                ? `Quitar ${song.title} de favoritas`
                : `Agregar ${song.title} a favoritas`
            }
          >
            <Heart
              size={18}
              fill={song.isFavorite ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </article>
  );
}
