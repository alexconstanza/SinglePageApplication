import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { PlusCircle, Search, X } from 'lucide-react';
import { TrackRow } from '../components/TrackRow';
import { useMusic } from '../context/MusicContext';
import './LibraryPage.css';

export function LibraryPage() {
  const {
    songs,
    playlists,
    currentSong,
    isPlaying,
    playSong,
    toggleFavorite,
    deleteSong,
  } = useMusic();

  const [searchParams, setSearchParams] = useSearchParams();
  const playlistParam = searchParams.get('playlist') || '';

  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState('all');

  useEffect(() => {
    document.title = 'Biblioteca | Kodigo Music';
  }, []);

  const activePlaylist = useMemo(
    () => playlists.find((pl) => pl.id === playlistParam) || null,
    [playlists, playlistParam]
  );

  const visibleSongs = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return songs.filter((song) => {
      if (activePlaylist && !activePlaylist.songIds.includes(song.id)) {
        return false;
      }
      if (!activePlaylist && filterMode === 'favorites' && !song.isFavorite) {
        return false;
      }
      if (!activePlaylist && filterMode === 'custom' && !song.addedByUser) {
        return false;
      }
      if (!normalizedQuery) return true;

      return (
        song.title.toLowerCase().includes(normalizedQuery) ||
        song.artist.toLowerCase().includes(normalizedQuery) ||
        song.album.toLowerCase().includes(normalizedQuery) ||
        song.genre.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [songs, activePlaylist, filterMode, query]);

  const clearPlaylistFilter = () => {
    searchParams.delete('playlist');
    setSearchParams(searchParams);
  };

  return (
    <div className="page-container">
      <header className="library-header">
        <div>
          <h1 id="main-heading" tabIndex={-1} className="page-title">
            {activePlaylist ? `Playlist: ${activePlaylist.name}` : 'Tu Biblioteca'}
          </h1>
          <p className="page-lead">
            {activePlaylist
              ? activePlaylist.description
              : 'Busca canciones, filtra tus favoritas o administra los temas que agregaste.'}
          </p>
        </div>

        <Link to="/agregar" className="btn-primary">
          <PlusCircle size={18} aria-hidden="true" />
          <span>Nueva canción</span>
        </Link>
      </header>

      <section className="library-controls" aria-label="Controles de biblioteca">
        <search className="library-search">
          <form onSubmit={(e) => e.preventDefault()} className="library-search__form">
            <label htmlFor="library-search-input" className="visually-hidden">
              Buscar por título, artista, álbum o género
            </label>
            <Search size={18} className="library-search__icon" aria-hidden="true" />
            <input
              id="library-search-input"
              type="search"
              placeholder="Buscar canción, artista, álbum o género…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            {query && (
              <button
                type="button"
                className="library-search__clear"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </form>
        </search>

        <div className="library-filters" role="group" aria-label="Filtrar biblioteca">
          {activePlaylist ? (
            <button type="button" className="filter-chip is-active" onClick={clearPlaylistFilter}>
              <span>Ver toda la biblioteca</span>
              <X size={15} aria-hidden="true" />
            </button>
          ) : (
            <>
              <button
                type="button"
                className={`filter-chip ${filterMode === 'all' ? 'is-active' : ''}`}
                aria-pressed={filterMode === 'all'}
                onClick={() => setFilterMode('all')}
              >
                Todas ({songs.length})
              </button>
              <button
                type="button"
                className={`filter-chip ${filterMode === 'favorites' ? 'is-active' : ''}`}
                aria-pressed={filterMode === 'favorites'}
                onClick={() => setFilterMode('favorites')}
              >
                Favoritas ({songs.filter((s) => s.isFavorite).length})
              </button>
              <button
                type="button"
                className={`filter-chip ${filterMode === 'custom' ? 'is-active' : ''}`}
                aria-pressed={filterMode === 'custom'}
                onClick={() => setFilterMode('custom')}
              >
                Agregadas por mí ({songs.filter((s) => s.addedByUser).length})
              </button>
            </>
          )}
        </div>
      </section>

      <section className="section-block" aria-labelledby="tracks-list-heading">
        <div className="section-header">
          <h2 id="tracks-list-heading" className="section-title">
            Lista de canciones ({visibleSongs.length})
          </h2>
        </div>

        {visibleSongs.length > 0 ? (
          <ul className="track-list">
            {visibleSongs.map((song, idx) => (
              <TrackRow
                key={song.id}
                song={song}
                index={idx}
                isCurrent={currentSong?.id === song.id}
                isPlaying={isPlaying}
                onPlay={playSong}
                onToggleFavorite={toggleFavorite}
                onDelete={deleteSong}
              />
            ))}
          </ul>
        ) : (
          <div className="library-empty">
            <p>No encontramos canciones que coincidan con tu filtro actual.</p>
            <div className="library-empty__actions">
              {query && (
                <button type="button" className="btn-secondary" onClick={() => setQuery('')}>
                  Limpiar búsqueda
                </button>
              )}
              <Link to="/agregar" className="btn-primary">
                <PlusCircle size={18} aria-hidden="true" />
                <span>Agregar nueva canción</span>
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
