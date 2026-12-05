import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { PlayerBar } from './components/PlayerBar';
import { MusicProvider, useMusic } from './context/MusicContext';
import { AddSongPage } from './pages/AddSongPage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';

function AppLayout() {
  const { statusMessage } = useMusic();

  return (
    <div className="app-shell">
      <a href="#main-heading" className="skip-link visually-hidden">
        Saltar al contenido principal
      </a>

      <Navbar />

      <main className="app-main">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/biblioteca" element={<LibraryPage />} />
          <Route path="/agregar" element={<AddSongPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <PlayerBar />

      <div className="visually-hidden" aria-live="polite">
        {statusMessage}
      </div>
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <MusicProvider>
        <AppLayout />
      </MusicProvider>
    </BrowserRouter>
  );
}

export default App;
