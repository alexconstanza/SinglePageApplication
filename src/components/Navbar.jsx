import { Heart, Home, Library, Music2, PlusCircle, Sun, Moon } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useMusic } from '../context/MusicContext';
import './Navbar.css';

export function Navbar() {
  const { songs, theme, toggleTheme } = useMusic();
  const favoritesCount = songs.filter((song) => song.isFavorite).length;

  return (
    <header className="site-sidebar">
      <div className="site-sidebar__top">
        <NavLink to="/" className="brand-link">
          <span className="brand-badge" aria-hidden="true">
            <Music2 size={20} />
          </span>
          <span className="brand-text">
            <strong>Kodigo</strong> Music
          </span>
        </NavLink>

        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-pressed={theme === 'dark'}
          aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        >
          {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
          <span className="theme-toggle__label">{theme === 'dark' ? 'Claro' : 'Oscuro'}</span>
        </button>
      </div>

      <nav className="site-nav" aria-label="Principal">
        <ul className="site-nav__list">
          <li>
            <NavLink
              to="/"
              end
              className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
            >
              <Home size={19} aria-hidden="true" />
              <span>Inicio</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/biblioteca"
              className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
            >
              <Library size={19} aria-hidden="true" />
              <span>Biblioteca</span>
            </NavLink>
          </li>
          <li>
            <NavLink
              to="/agregar"
              className={({ isActive }) => `site-nav__link ${isActive ? 'is-active' : ''}`}
            >
              <PlusCircle size={19} aria-hidden="true" />
              <span>Agregar</span>
            </NavLink>
          </li>
        </ul>
      </nav>

      <div className="sidebar-stats" aria-label="Resumen de tu biblioteca">
        <div className="sidebar-stat">
          <span className="sidebar-stat__label">Canciones</span>
          <strong className="sidebar-stat__value">{songs.length}</strong>
        </div>
        <div className="sidebar-stat">
          <span className="sidebar-stat__label">
            <Heart size={14} aria-hidden="true" />
            Favoritas
          </span>
          <strong className="sidebar-stat__value">{favoritesCount}</strong>
        </div>
      </div>
    </header>
  );
}
