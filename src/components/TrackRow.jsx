import { Heart, Pause, Play, Trash2 } from 'lucide-react';
import { AlbumArt } from './AlbumArt';
import './TrackRow.css';

export function TrackRow({
  song,
  index,
  isCurrent,
  isPlaying,
  onPlay,
  onToggleFavorite,
  onDelete,
}) {
  const activePlaying = isCurrent && isPlaying;

  return (
    <li className={`track-row ${isCurrent ? 'is-current' : ''}`}>
      <div className="track-row__lead">
        <span className="track-row__index" aria-hidden="true">
          {index + 1}
        </span>
        <button
          type="button"
          className="track-row__play"
          onClick={() => onPlay(song)}
          aria-label={
            activePlaying
              ? `Pausar ${song.title} de ${song.artist}`
              : `Reproducir ${song.title} de ${song.artist}`
          }
        >
          {activePlaying ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        </button>
        <AlbumArt moodId={song.coverMood} size="sm" isPlaying={activePlaying} />
        <div className="track-row__titles">
          <span className="track-row__title">{song.title}</span>
          <span className="track-row__artist">{song.artist}</span>
        </div>
      </div>

      <span className="track-row__album">{song.album}</span>
      <span className="track-row__genre">{song.genre}</span>
      <span className="track-row__duration">{song.duration}</span>

      <div className="track-row__actions">
        <button
          type="button"
          className={`icon-action-btn ${song.isFavorite ? 'is-favorited' : ''}`}
          onClick={() => onToggleFavorite(song.id)}
          aria-pressed={song.isFavorite}
          aria-label={
            song.isFavorite
              ? `Quitar ${song.title} de favoritas`
              : `Agregar ${song.title} a favoritas`
          }
        >
          <Heart size={18} fill={song.isFavorite ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {song.addedByUser && (
          <button
            type="button"
            className="icon-action-btn track-row__delete"
            onClick={() => onDelete(song.id)}
            aria-label={`Eliminar ${song.title} de la biblioteca`}
          >
            <Trash2 size={17} aria-hidden="true" />
          </button>
        )}
      </div>
    </li>
  );
}
