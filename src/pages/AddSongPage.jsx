import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Play } from 'lucide-react';
import { AddSongForm } from '../components/AddSongForm';
import { SongCard } from '../components/SongCard';
import { useMusic } from '../context/MusicContext';
import './AddSongPage.css';

const INITIAL_DRAFT = {
  title: '',
  artist: '',
  album: '',
  genre: '',
  duration: '',
  coverMood: 'emerald',
  isFavorite: false,
};

export function AddSongPage() {
  const { addSong, playSong } = useMusic();
  const [draft, setDraft] = useState(INITIAL_DRAFT);
  const [lastCreatedSong, setLastCreatedSong] = useState(null);

  useEffect(() => {
    document.title = 'Agregar canción | Kodigo Music';
  }, []);

  const handleSongAdded = (values) => {
    const created = addSong(values);
    setLastCreatedSong(created);
    return created;
  };

  return (
    <div className="page-container">
      <header className="add-page-header">
        <h1 id="main-heading" tabIndex={-1} className="page-title">
          Agregar canción a Kodigo Music
        </h1>
        <p className="page-lead">
          Registra un nuevo tema en tu biblioteca personal. Todos los campos son validados para
          garantizar información completa.
        </p>
      </header>

      <div className="add-page-grid">
        <AddSongForm values={draft} onValuesChange={setDraft} onSongAdded={handleSongAdded} />

        <aside className="add-preview-panel" aria-label="Vista previa de tarjeta">
          <h2 className="add-preview-panel__title">Vista previa en tiempo real</h2>
          <p className="add-preview-panel__desc">
            Así lucirá tu canción dentro del catálogo de Kodigo Music.
          </p>

          <SongCard
            isPreview
            song={{
              id: 'preview',
              title: draft.title || 'Título de la canción',
              artist: draft.artist || 'Artista o banda',
              album: draft.album || 'Álbum',
              genre: draft.genre || 'Género',
              duration: draft.duration || '3:24',
              coverMood: draft.coverMood,
              isFavorite: draft.isFavorite,
            }}
          />

          {lastCreatedSong && (
            <div className="add-preview-actions">
              <button
                type="button"
                className="btn-primary"
                onClick={() => playSong(lastCreatedSong)}
              >
                <Play size={17} aria-hidden="true" />
                <span>Reproducir ahora</span>
              </button>
              <Link to="/biblioteca" className="btn-secondary">
                <span>Ir a Biblioteca</span>
                <ArrowRight size={17} aria-hidden="true" />
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
