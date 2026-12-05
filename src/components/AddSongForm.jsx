import { useId, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import { COVER_MOODS, GENRES } from '../data/initialData';
import { parseDurationToSeconds } from '../utils/time';
import './AddSongForm.css';

const INITIAL_VALUES = {
  title: '',
  artist: '',
  album: '',
  genre: '',
  duration: '',
  coverMood: 'emerald',
  isFavorite: false,
};

function validateField(name, value) {
  const trimmed = typeof value === 'string' ? value.trim() : '';

  switch (name) {
    case 'title':
      if (!trimmed) return 'Error: Ingresa el título de la canción.';
      if (trimmed.length < 2) return 'Error: El título debe tener al menos 2 caracteres.';
      return '';
    case 'artist':
      if (!trimmed) return 'Error: Ingresa el nombre del artista o banda.';
      if (trimmed.length < 2) return 'Error: El artista debe tener al menos 2 caracteres.';
      return '';
    case 'album':
      if (!trimmed) return 'Error: Ingresa el nombre del álbum o sencillo.';
      if (trimmed.length < 2) return 'Error: El álbum debe tener al menos 2 caracteres.';
      return '';
    case 'genre':
      if (!trimmed) return 'Error: Selecciona un género musical de la lista.';
      return '';
    case 'duration':
      if (!trimmed) return 'Error: Ingresa la duración de la canción.';
      if (!parseDurationToSeconds(trimmed)) {
        return 'Error: Usa el formato mm:ss, por ejemplo 3:45 (segundos entre 00 y 59).';
      }
      return '';
    default:
      return '';
  }
}

export function AddSongForm({ values, onValuesChange, onSongAdded }) {
  const formHeadingId = useId();
  const titleRef = useRef(null);
  const artistRef = useRef(null);
  const albumRef = useRef(null);
  const genreRef = useRef(null);
  const durationRef = useRef(null);

  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [submittedSong, setSubmittedSong] = useState(null);

  const fieldRefs = {
    title: titleRef,
    artist: artistRef,
    album: albumRef,
    genre: genreRef,
    duration: durationRef,
  };

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;

    onValuesChange((prev) => ({ ...prev, [name]: nextValue }));
    setSubmittedSong(null);

    if (name === 'genre') {
      setTouched((prev) => ({ ...prev, genre: true }));
      setErrors((prev) => ({ ...prev, genre: validateField('genre', nextValue) }));
      return;
    }

    // Clear error as soon as the user fixes an already-flagged field
    if (errors[name]) {
      const nextErr = validateField(name, nextValue);
      setErrors((prev) => ({ ...prev, [name]: nextErr }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    if (!(name in fieldRefs)) return;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const orderedFields = ['title', 'artist', 'album', 'genre', 'duration'];
    const nextErrors = {};
    const nextTouched = { ...touched };

    for (const field of orderedFields) {
      nextTouched[field] = true;
      nextErrors[field] = validateField(field, values[field]);
    }

    setTouched(nextTouched);
    setErrors(nextErrors);

    const firstInvalid = orderedFields.find((field) => nextErrors[field]);
    if (firstInvalid) {
      fieldRefs[firstInvalid]?.current?.focus();
      return;
    }

    const created = onSongAdded(values);
    setSubmittedSong(created);
    onValuesChange(INITIAL_VALUES);
    setTouched({});
    setErrors({});
  };

  const renderError = (name, errorId) => {
    if (!touched[name] || !errors[name]) return null;
    return (
      <div id={errorId} className="field-error">
        <AlertCircle size={16} aria-hidden="true" />
        <span>{errors[name]}</span>
      </div>
    );
  };

  const getDescribedBy = (name, hintId, errorId) => {
    const ids = [];
    if (hintId) ids.push(hintId);
    if (touched[name] && errors[name]) ids.push(errorId);
    return ids.length ? ids.join(' ') : undefined;
  };

  return (
    <form
      className="add-song-form"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby={formHeadingId}
    >
      <div className="add-song-form__header">
        <h2 id={formHeadingId} className="add-song-form__heading">
          Datos de la canción
        </h2>
        <p className="add-song-form__note">
          Los campos marcados con <span aria-hidden="true">*</span> son obligatorios.
        </p>
      </div>

      {submittedSong && (
        <div className="form-success-banner" role="status">
          <CheckCircle2 size={20} aria-hidden="true" />
          <div>
            <strong>¡Canción agregada!</strong>{' '}
            <span>
              &ldquo;{submittedSong.title}&rdquo; de {submittedSong.artist} ya está disponible en tu biblioteca.
            </span>
          </div>
        </div>
      )}

      <div className="form-field">
        <label htmlFor="song-title">
          Título de la canción <span aria-hidden="true">*</span>
        </label>
        <input
          ref={titleRef}
          id="song-title"
          name="title"
          type="text"
          required
          minLength={2}
          maxLength={80}
          placeholder="Ej. Código Estelar"
          value={values.title}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(touched.title && errors.title)}
          aria-describedby={getDescribedBy('title', null, 'song-title-error')}
          enterKeyHint="next"
        />
        {renderError('title', 'song-title-error')}
      </div>

      <div className="form-field">
        <label htmlFor="song-artist">
          Artista o banda <span aria-hidden="true">*</span>
        </label>
        <input
          ref={artistRef}
          id="song-artist"
          name="artist"
          type="text"
          required
          minLength={2}
          maxLength={60}
          placeholder="Ej. Sintetizador Sur"
          value={values.artist}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(touched.artist && errors.artist)}
          aria-describedby={getDescribedBy('artist', null, 'song-artist-error')}
          enterKeyHint="next"
        />
        {renderError('artist', 'song-artist-error')}
      </div>

      <div className="form-field">
        <label htmlFor="song-album">
          Álbum o sencillo <span aria-hidden="true">*</span>
        </label>
        <input
          ref={albumRef}
          id="song-album"
          name="album"
          type="text"
          required
          minLength={2}
          maxLength={60}
          placeholder="Ej. Frecuencias 2026"
          value={values.album}
          onChange={handleChange}
          onBlur={handleBlur}
          aria-invalid={Boolean(touched.album && errors.album)}
          aria-describedby={getDescribedBy('album', null, 'song-album-error')}
          enterKeyHint="next"
        />
        {renderError('album', 'song-album-error')}
      </div>

      <div className="form-row-split">
        <div className="form-field">
          <label htmlFor="song-genre">
            Género musical <span aria-hidden="true">*</span>
          </label>
          <select
            ref={genreRef}
            id="song-genre"
            name="genre"
            required
            value={values.genre}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.genre && errors.genre)}
            aria-describedby={getDescribedBy('genre', null, 'song-genre-error')}
          >
            <option value="">Selecciona un género…</option>
            {GENRES.map((genre) => (
              <option key={genre} value={genre}>
                {genre}
              </option>
            ))}
          </select>
          {renderError('genre', 'song-genre-error')}
        </div>

        <div className="form-field">
          <label htmlFor="song-duration">
            Duración <span aria-hidden="true">*</span>
          </label>
          <span id="song-duration-hint" className="field-hint">
            Formato mm:ss (ejemplo: 3:24)
          </span>
          <input
            ref={durationRef}
            id="song-duration"
            name="duration"
            type="text"
            required
            placeholder="3:24"
            value={values.duration}
            onChange={handleChange}
            onBlur={handleBlur}
            aria-invalid={Boolean(touched.duration && errors.duration)}
            aria-describedby={getDescribedBy('duration', 'song-duration-hint', 'song-duration-error')}
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="done"
          />
          {renderError('duration', 'song-duration-error')}
        </div>
      </div>

      <fieldset className="form-fieldset">
        <legend>Estilo visual de portada</legend>
        <div className="mood-options">
          {COVER_MOODS.map((mood) => (
            <label key={mood.id} htmlFor={`mood-${mood.id}`} className="mood-option">
              <input
                type="radio"
                id={`mood-${mood.id}`}
                name="coverMood"
                value={mood.id}
                checked={values.coverMood === mood.id}
                onChange={handleChange}
              />
              <span
                className="mood-swatch"
                style={{ background: `linear-gradient(135deg, ${mood.from}, ${mood.to})` }}
                aria-hidden="true"
              />
              <span>{mood.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="form-checkbox">
        <input
          type="checkbox"
          id="song-favorite"
          name="isFavorite"
          checked={values.isFavorite}
          onChange={handleChange}
        />
        <label htmlFor="song-favorite">Marcar como favorita al guardar</label>
      </div>

      <div className="form-actions">
        <button type="submit" className="btn-primary form-submit-btn">
          <Plus size={18} aria-hidden="true" />
          <span>Agregar canción a Kodigo Music</span>
        </button>
      </div>
    </form>
  );
}
