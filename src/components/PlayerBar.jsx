import { Heart, Pause, Play, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { useMusic } from '../context/MusicContext';
import { formatSeconds } from '../utils/time';
import { AlbumArt } from './AlbumArt';
import './PlayerBar.css';

export function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    progressSec,
    volume,
    isMuted,
    setVolume,
    setIsMuted,
    togglePlay,
    nextSong,
    prevSong,
    seekTo,
    toggleFavorite,
  } = useMusic();

  if (!currentSong) return null;

  const volumePercent = Math.round((isMuted ? 0 : volume) * 100);
  const progressPercent = currentSong.durationSec
    ? Math.round((progressSec / currentSong.durationSec) * 100)
    : 0;

  return (
    <aside className="player-bar" aria-label="Reproductor de música">
      <div className="player-bar__track">
        <AlbumArt moodId={currentSong.coverMood} size="sm" isPlaying={isPlaying} />
        <div className="player-bar__meta">
          <strong className="player-bar__title">{currentSong.title}</strong>
          <span className="player-bar__artist">{currentSong.artist}</span>
        </div>
        <button
          type="button"
          className={`icon-action-btn ${currentSong.isFavorite ? 'is-favorited' : ''}`}
          onClick={() => toggleFavorite(currentSong.id)}
          aria-pressed={currentSong.isFavorite}
          aria-label={
            currentSong.isFavorite
              ? `Quitar ${currentSong.title} de favoritas`
              : `Agregar ${currentSong.title} a favoritas`
          }
        >
          <Heart
            size={18}
            fill={currentSong.isFavorite ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        </button>
      </div>

      <div className="player-bar__controls">
        <div className="player-bar__buttons">
          <button
            type="button"
            className="player-btn"
            onClick={prevSong}
            aria-label="Canción anterior"
          >
            <SkipBack size={19} aria-hidden="true" />
          </button>

          <button
            type="button"
            className="player-btn player-btn--main"
            onClick={togglePlay}
            aria-label={isPlaying ? 'Pausar reproducción' : 'Reproducir canción'}
          >
            {isPlaying ? <Pause size={20} aria-hidden="true" /> : <Play size={20} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="player-btn"
            onClick={nextSong}
            aria-label="Siguiente canción"
          >
            <SkipForward size={19} aria-hidden="true" />
          </button>
        </div>

        <div className="player-bar__progress">
          <span className="player-bar__time">{formatSeconds(progressSec)}</span>
          <input
            type="range"
            className="player-range"
            min={0}
            max={currentSong.durationSec}
            value={progressSec}
            style={{ '--progress': `${progressPercent}%` }}
            onChange={(e) => seekTo(Number(e.target.value))}
            aria-label="Progreso de reproducción"
            aria-valuetext={`${formatSeconds(progressSec)} de ${currentSong.duration}`}
          />
          <span className="player-bar__time">{currentSong.duration}</span>
        </div>
      </div>

      <div className="player-bar__volume">
        <button
          type="button"
          className="icon-action-btn"
          onClick={() => setIsMuted((prev) => !prev)}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Activar sonido' : 'Silenciar sonido'}
        >
          {isMuted || volume === 0 ? (
            <VolumeX size={18} aria-hidden="true" />
          ) : (
            <Volume2 size={18} aria-hidden="true" />
          )}
        </button>
        <input
          type="range"
          className="player-range player-range--volume"
          min={0}
          max={100}
          value={volumePercent}
          style={{ '--progress': `${volumePercent}%` }}
          onChange={(e) => {
            const nextVol = Number(e.target.value) / 100;
            setVolume(nextVol);
            if (nextVol > 0 && isMuted) setIsMuted(false);
          }}
          aria-label="Volumen"
        />
      </div>
    </aside>
  );
}
