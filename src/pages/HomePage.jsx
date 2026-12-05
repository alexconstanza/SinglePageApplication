import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Pause, Play, PlusCircle, Sparkles } from 'lucide-react';
import { AlbumArt } from '../components/AlbumArt';
import { PlaylistCard } from '../components/PlaylistCard';
import { SongCard } from '../components/SongCard';
import { useMusic } from '../context/MusicContext';
import { GENRES } from '../data/initialData';
import './HomePage.css';

export function HomePage() {
  const { songs, playlists, currentSong, isPlaying, playSong, toggleFavorite } = useMusic();
  const [selectedGenre, setSelectedGenre] = useState('Todos');
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Inicio | Kodigo Music';
  }, []);

  const featuredSong = currentSong || songs[0];

  const filteredSongs = useMemo(() => {
    if (selectedGenre === 'Todos') return songs;
    return songs.filter((song) => song.genre === selectedGenre);
  }, [songs, selectedGenre]);

  const handleOpenPlaylist = (playlist) => {
    navigate(`/biblioteca?playlist=${encodeURIComponent(playlist.id)}`);
  };

  return (
    <div className="page-container">
      <section className="hero-banner" aria-labelledby="main-heading">
        <div className="hero-banner__content">
          <span className="hero-badge">
            <Sparkles size={15} aria-hidden="true" />
            <span>Edición Kodigo Studio</span>
          </span>
          <h1 id="main-heading" tabIndex={-1} className="hero-title">
            Tu música digital, sin fricciones
          </h1>
          <p className="hero-copy">
            Explora playlists diseñadas para concentrarte, escucha vistas previas al instante y
            construye tu biblioteca personal en Kodigo Music.
          </p>

          <div className="hero-actions">
            {featuredSong && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => playSong(featuredSong)}
              >
                {isPlaying && currentSong?.id === featuredSong.id ? (
                  <>
                    <Pause size={18} aria-hidden="true" />
                    <span>Pausar: {featuredSong.title}</span>
                  </>
                ) : (
                  <>
                    <Play size={18} aria-hidden="true" />
                    <span>Reproducir: {featuredSong.title}</span>
                  </>
                )}
              </button>
            )}
            <Link to="/agregar" className="btn-secondary">
              <PlusCircle size={18} aria-hidden="true" />
              <span>Agregar canción</span>
            </Link>
          </div>
        </div>

        {featuredSong && (
          <div className="hero-featured-card">
            <AlbumArt
              moodId={featuredSong.coverMood}
              size="lg"
              isPlaying={isPlaying && currentSong?.id === featuredSong.id}
            />
            <div className="hero-featured-meta">
              <span className="hero-featured-kicker">Sonando ahora</span>
              <strong>{featuredSong.title}</strong>
              <span>
                {featuredSong.artist} · {featuredSong.genre}
              </span>
            </div>
          </div>
        )}
      </section>

      <section className="section-block" aria-labelledby="playlists-heading">
        <div className="section-header">
          <div>
            <h2 id="playlists-heading" className="section-title">
              Playlists curadas
            </h2>
            <p className="section-subtitle">
              Selecciones temáticas listas para acompañar tu jornada.
            </p>
          </div>
        </div>

        <div className="playlists-grid">
          {playlists.map((playlist) => {
            const count = playlist.songIds.filter((id) =>
              songs.some((s) => s.id === id)
            ).length;
            return (
              <PlaylistCard
                key={playlist.id}
                playlist={playlist}
                trackCount={count}
                onSelect={handleOpenPlaylist}
              />
            );
          })}
        </div>
      </section>

      <section className="section-block" aria-labelledby="explore-heading">
        <div className="section-header">
          <div>
            <h2 id="explore-heading" className="section-title">
              Explorar catálogo
            </h2>
            <p className="section-subtitle">
              Filtra por género musical o reproduce directamente cualquier canción.
            </p>
          </div>
        </div>

        <div className="genre-pills" role="group" aria-label="Filtrar por género musical">
          {['Todos', ...GENRES].map((genre) => (
            <button
              key={genre}
              type="button"
              className={`filter-chip ${selectedGenre === genre ? 'is-active' : ''}`}
              aria-pressed={selectedGenre === genre}
              onClick={() => setSelectedGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>

        <div className="cards-grid">
          {filteredSongs.map((song) => (
            <SongCard
              key={song.id}
              song={song}
              isCurrent={currentSong?.id === song.id}
              isPlaying={isPlaying}
              onPlay={playSong}
              onToggleFavorite={toggleFavorite}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
