import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_PLAYLISTS, INITIAL_SONGS } from '../data/initialData';
import { audioPreview } from '../utils/audioPreview';
import { parseDurationToSeconds } from '../utils/time';

const SONGS_STORAGE_KEY = 'kodigo_music_songs_v1';
const THEME_STORAGE_KEY = 'kodigo_music_theme_v2';

const MusicContext = createContext(null);

function loadStoredSongs() {
  try {
    const raw = window.localStorage.getItem(SONGS_STORAGE_KEY);
    if (!raw) return INITIAL_SONGS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  } catch {
    // Fall back to starter catalog if localStorage is unavailable or malformed
  }
  return INITIAL_SONGS;
}

function loadStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function MusicProvider({ children }) {
  const [songs, setSongs] = useState(loadStoredSongs);
  const [playlists, setPlaylists] = useState(INITIAL_PLAYLISTS);
  const [currentSongId, setCurrentSongId] = useState(() => loadStoredSongs()[0]?.id ?? null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progressSec, setProgressSec] = useState(0);
  const [volume, setVolume] = useState(0.65);
  const [isMuted, setIsMuted] = useState(false);
  const [theme, setTheme] = useState(loadStoredTheme);
  const [statusMessage, setStatusMessage] = useState('');

  const songsRef = useRef(songs);
  songsRef.current = songs;

  const currentSong = useMemo(
    () => songs.find((song) => song.id === currentSongId) || songs[0] || null,
    [songs, currentSongId]
  );

  // Persist songs in localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(SONGS_STORAGE_KEY, JSON.stringify(songs));
    } catch {
      // Ignore quota errors
    }
  }, [songs]);

  // Apply and persist theme preference on root <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Keep Web Audio synth preview in sync with playback state
  useEffect(() => {
    if (isPlaying && currentSong) {
      audioPreview.start(currentSong.chordFreqs, volume, isMuted);
    } else {
      audioPreview.pause();
    }
  }, [isPlaying, currentSongId]);

  useEffect(() => {
    audioPreview.setVolume(volume, isMuted);
  }, [volume, isMuted]);

  useEffect(() => {
    return () => {
      audioPreview.pause();
    };
  }, []);

  // Advance playback timer while playing
  useEffect(() => {
    if (!isPlaying || !currentSong) return undefined;

    const timer = window.setInterval(() => {
      setProgressSec((prev) => {
        if (prev + 1 >= currentSong.durationSec) {
          const list = songsRef.current;
          const idx = list.findIndex((s) => s.id === currentSong.id);
          const next = list[(idx + 1) % list.length];
          if (next) {
            setCurrentSongId(next.id);
            setStatusMessage(`Reproduciendo siguiente canción: ${next.title} de ${next.artist}.`);
          }
          return 0;
        }
        return prev + 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [isPlaying, currentSong]);

  const playSong = (song) => {
    if (!song) return;
    if (currentSong?.id === song.id) {
      const nextState = !isPlaying;
      setIsPlaying(nextState);
      setStatusMessage(
        nextState
          ? `Reproduciendo ${song.title} de ${song.artist}.`
          : `Pausado ${song.title}.`
      );
      return;
    }
    setCurrentSongId(song.id);
    setProgressSec(0);
    setIsPlaying(true);
    setStatusMessage(`Reproduciendo ${song.title} de ${song.artist}.`);
  };

  const togglePlay = () => {
    if (!currentSong) return;
    const nextState = !isPlaying;
    setIsPlaying(nextState);
    setStatusMessage(
      nextState
        ? `Reproduciendo ${currentSong.title} de ${currentSong.artist}.`
        : `Reproduciendo en pausa: ${currentSong.title}.`
    );
  };

  const nextSong = () => {
    if (songs.length === 0) return;
    const idx = songs.findIndex((s) => s.id === currentSong?.id);
    const next = songs[(idx + 1) % songs.length];
    setCurrentSongId(next.id);
    setProgressSec(0);
    setIsPlaying(true);
    setStatusMessage(`Siguiente canción: ${next.title} de ${next.artist}.`);
  };

  const prevSong = () => {
    if (songs.length === 0) return;
    if (progressSec > 3) {
      setProgressSec(0);
      return;
    }
    const idx = songs.findIndex((s) => s.id === currentSong?.id);
    const prevIdx = idx <= 0 ? songs.length - 1 : idx - 1;
    const prev = songs[prevIdx];
    setCurrentSongId(prev.id);
    setProgressSec(0);
    setIsPlaying(true);
    setStatusMessage(`Canción anterior: ${prev.title} de ${prev.artist}.`);
  };

  const seekTo = (seconds) => {
    if (!currentSong) return;
    const clamped = Math.max(0, Math.min(currentSong.durationSec, Number(seconds) || 0));
    setProgressSec(clamped);
  };

  const toggleFavorite = (songId) => {
    setSongs((prev) =>
      prev.map((song) => {
        if (song.id !== songId) return song;
        const nextFav = !song.isFavorite;
        setStatusMessage(
          nextFav
            ? `${song.title} agregada a tus favoritas.`
            : `${song.title} eliminada de tus favoritas.`
        );
        return { ...song, isFavorite: nextFav };
      })
    );
  };

  const addSong = ({ title, artist, album, genre, duration, coverMood, isFavorite }) => {
    const durationSec = parseDurationToSeconds(duration) ?? 180;
    const newSong = {
      id: `km-user-${Date.now()}`,
      title: title.trim(),
      artist: artist.trim(),
      album: album.trim(),
      genre,
      duration: duration.trim(),
      durationSec,
      coverMood: coverMood || 'emerald',
      plays: 'Nueva',
      isFavorite: Boolean(isFavorite),
      addedByUser: true,
      chordFreqs: [220, 261.63, 329.63, 440],
    };

    setSongs((prev) => [newSong, ...prev]);
    setStatusMessage(`Canción ${newSong.title} agregada a tu biblioteca.`);
    return newSong;
  };

  const deleteSong = (songId) => {
    const target = songs.find((s) => s.id === songId);
    if (!target) return;

    const remaining = songs.filter((s) => s.id !== songId);
    setSongs(remaining);
    setPlaylists((prev) =>
      prev.map((pl) => ({
        ...pl,
        songIds: pl.songIds.filter((id) => id !== songId),
      }))
    );

    if (currentSongId === songId) {
      setIsPlaying(false);
      setProgressSec(0);
      setCurrentSongId(remaining[0]?.id ?? null);
    }

    setStatusMessage(`Canción ${target.title} eliminada de tu biblioteca.`);
  };

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const value = {
    songs,
    playlists,
    currentSong,
    isPlaying,
    progressSec,
    volume,
    isMuted,
    theme,
    statusMessage,
    setVolume,
    setIsMuted,
    playSong,
    togglePlay,
    nextSong,
    prevSong,
    seekTo,
    toggleFavorite,
    addSong,
    deleteSong,
    toggleTheme,
  };

  return <MusicContext.Provider value={value}>{children}</MusicContext.Provider>;
}

export function useMusic() {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic debe utilizarse dentro de MusicProvider');
  }
  return ctx;
}
