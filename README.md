# Single Page Application — Kodigo Music

Aplicación web de tipo **Single Page Application (SPA)** desarrollada con **ReactJS** y **Vite**, que simula una plataforma moderna de música digital llamada **Kodigo Music**. Incluye navegación declarativa sin recarga de página, gestión centralizada de estado, reproductor de audio persistente, biblioteca filtrable y formulario de registro de canciones con validaciones accesibles.

> **Proyecto:** Single Page Application  
> **Aplicación:** Kodigo Music  
> **Creador:** Edgar Constanza

---

## Tabla de contenidos

- [Características principales](#características-principales)
- [Stack tecnológico](#stack-tecnológico)
- [Arquitectura del proyecto](#arquitectura-del-proyecto)
- [Flujo de estado y datos](#flujo-de-estado-y-datos)
- [Rutas de la aplicación](#rutas-de-la-aplicación)
- [Componentes reutilizables](#componentes-reutilizables)
- [Validaciones del formulario y accesibilidad](#validaciones-del-formulario-y-accesibilidad)
- [Diseño visual y responsive](#diseño-visual-y-responsive)
- [Instalación y ejecución local](#instalación-y-ejecución-local)
- [Despliegue en producción](#despliegue-en-producción)
- [Autor](#autor)

---

## Características principales

- **Navegación SPA fluida**: cambio instantáneo entre **Inicio**, **Biblioteca** y **Agregar** mediante `react-router-dom`, actualizando dinámicamente el título del documento (`document.title`) y el estado activo del enlace (`aria-current="page"`).
- **Reproductor persistente**: barra inferior fija disponible en todas las rutas con reproducción/pausa, pista anterior y siguiente, barra de progreso interactiva, control de volumen, silencio y estado de favoritos.
- **Vista previa sonora integrada (`Web Audio API`)**: motor ligero de síntesis armónica (`AudioPreviewEngine`) que reproduce un acompañamiento melódico acorde a cada canción sin depender de archivos MP3 externos ni enlaces que puedan expirar.
- **Catálogo y playlists curadas**: filtrado por género musical en la vista principal y apertura directa de playlists temáticas en la biblioteca.
- **Biblioteca interactiva con búsqueda**: buscador en tiempo real por título, artista, álbum o género, pestañas de filtro (*Todas*, *Favoritas*, *Agregadas por mí*) y opción de eliminar canciones añadidas por el usuario.
- **Formulario con validaciones estrictas**: impide enviar campos vacíos o con espacios, valida longitud mínima, género obligatorio y duración en formato `mm:ss`, e incluye vista previa en tiempo real de la tarjeta.
- **Persistencia local**: las canciones agregadas, favoritos y preferencia de tema (claro por defecto u oscuro opcional) se guardan en `localStorage`.

---

## Stack tecnológico

| Tecnología | Versión / Estándar | Rol en el proyecto |
| :--- | :--- | :--- |
| **React** | `^19.3.1` | Construcción de la interfaz basada en componentes y manejo de estado (`useState`, `useEffect`, `useContext`, `useMemo`, `useRef`, `useId`). |
| **React DOM** | `^19.3.1` | Montaje y renderizado de la SPA en el navegador. |
| **React Router DOM** | `^7.18.7` | Enrutamiento del lado del cliente (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Link`, `Navigate`, `useNavigate`, `useSearchParams`). |
| **Vite** | `^8.4.0` + `@vitejs/plugin-react` | Entorno de desarrollo con HMR y empaquetado optimizado para producción. |
| **Lucide React** | `^1.87.0` | Iconografía vectorial ligera y accesible. |
| **CSS3 Moderno** | Variables CSS, Grid, Flexbox | Sistema de tokens de diseño, tema claro/oscuro, `accent-color` y diseño responsive. |
| **Web Audio API** | Estándar del navegador | Generación de vista previa de audio en tiempo real al reproducir una pista. |
| **Web Storage API** | `localStorage` | Persistencia del catálogo personalizado y preferencia de tema. |

---

## Arquitectura del proyecto

El proyecto sigue una arquitectura modular por responsabilidades, separando **páginas (rutas)**, **componentes reutilizables**, **contexto global**, **datos iniciales**, **utilidades** y **estilos**:

```text
SinglePageApplication/
├── index.html                  # Documento raíz, meta color-scheme y fuentes (Fraunces + Instrument Sans)
├── netlify.toml                # Configuración de build y redirecciones SPA para Netlify
├── vercel.json                 # Configuración de rewrites SPA para Vercel
├── vite.config.js              # Configuración de Vite con plugin de React
├── package.json                # Dependencias y scripts (dev, build, preview)
├── public/
│   ├── _redirects              # Regla /* -> /index.html 200 para Netlify Drop / estáticos
│   └── favicon.svg             # Ícono vectorial de Kodigo Music
└── src/
    ├── main.jsx                # Punto de entrada React (StrictMode + estilos globales)
    ├── App.jsx                 # Shell principal, BrowserRouter, rutas, Skip Link y región aria-live
    ├── context/
    │   └── MusicContext.jsx    # Estado global, persistencia en localStorage y control del reproductor
    ├── data/
    │   └── initialData.js      # Catálogo inicial de canciones, géneros, paletas de portada y playlists
    ├── utils/
    │   ├── audioPreview.js     # Motor Web Audio API (AudioPreviewEngine)
    │   └── time.js             # Conversión y formateo de duración (parseDurationToSeconds, formatSeconds)
    ├── styles/
    │   ├── tokens.css          # Tokens de color (tema claro predeterminado y oscuro), tipografía y contraste
    │   └── global.css          # Reset, layout principal (.app-shell), utilidades y media queries
    ├── components/
    │   ├── Navbar.jsx / .css         # Barra lateral en escritorio / cabecera adaptable en móvil
    │   ├── PlayerBar.jsx / .css      # Reproductor persistente inferior
    │   ├── SongCard.jsx / .css       # Tarjeta reutilizable de canción
    │   ├── PlaylistCard.jsx / .css   # Tarjeta reutilizable de playlist
    │   ├── TrackRow.jsx / .css       # Fila reutilizable para la lista de biblioteca
    │   ├── AlbumArt.jsx / .css       # Carátula generativa SVG/CSS con animación de reproducción
    │   └── AddSongForm.jsx / .css    # Formulario controlado y validado para agregar canciones
    └── pages/
        ├── HomePage.jsx / .css       # Ruta "/": Hero, playlists y catálogo filtrable por género
        ├── LibraryPage.jsx / .css    # Ruta "/biblioteca": Buscador, filtros y lista de pistas
        └── AddSongPage.jsx / .css    # Ruta "/agregar": Formulario + vista previa en vivo
```

---

## Flujo de estado y datos

La gestión de estado centralizada vive en [`MusicProvider`](src/context/MusicContext.jsx), evitando duplicación entre rutas:

1. **Estado principal (`useState`)**:
   - `songs`: lista de canciones inicializada desde `localStorage` (o `INITIAL_SONGS` si es la primera visita).
   - `playlists`: colecciones curadas (`Coding Flow`, `Noches de Neón`, `Éxitos Kodigo`, `Energía Indie`).
   - `currentSongId`, `isPlaying`, `progressSec`, `volume`, `isMuted`: estado completo de reproducción.
   - `theme`: tema activo (`'light'` por defecto, conmutables entre claro y oscuro).
   - `statusMessage`: mensajes anunciados mediante una región `aria-live="polite"` en `App.jsx`.
2. **Efectos secundarios (`useEffect`)**:
   - Sincronización automática de `songs` y `theme` con `localStorage`.
   - Aplicación de `data-theme` y `color-scheme` en `<html>`.
   - Temporizador de progreso por segundo mientras `isPlaying` está activo, con avance automático a la siguiente canción al finalizar.
   - Sincronización del motor `audioPreview` al reproducir, pausar, cambiar de canción o ajustar volumen.

---

## Rutas de la aplicación

Configuradas en [`src/App.jsx`](src/App.jsx) mediante `BrowserRouter`:

| Ruta | Página | Descripción |
| :--- | :--- | :--- |
| `/` | `HomePage` | Banner destacado con reproducción rápida, playlists curadas, filtros por género y cuadrícula de canciones. |
| `/biblioteca` | `LibraryPage` | Buscador `<search>` en tiempo real, filtros (`Todas`, `Favoritas`, `Agregadas por mí` o `?playlist=<id>`) y lista de pistas. |
| `/agregar` | `AddSongPage` | Formulario de creación de canciones junto a una vista previa en tiempo real de `SongCard`. |
| `*` | `Navigate` | Redirección automática a `/` ante rutas inexistentes. |

---

## Componentes reutilizables

- **`Navbar`**: mantiene un único árbol semántico `<nav aria-label="Principal">` que se presenta como barra lateral fija en escritorio y navegación compacta superior en móvil, con contador dinámico de canciones/favoritas y selector de tema.
- **`SongCard`**: tarjeta usada tanto en el catálogo de `HomePage` como en modo vista previa (`isPreview`) dentro de `AddSongPage`.
- **`PlaylistCard`**: tarjeta reutilizable que muestra portada, descripción, conteo real de canciones y enlace directo a la playlist filtrada en `/biblioteca`.
- **`TrackRow`**: fila semántica (`<li>`) para listas de reproducción con botón de reproducir/pausar, favorito y eliminación condicional para temas creados por el usuario.
- **`AlbumArt`**: carátula escalable en tamaños `sm`, `md` y `lg` con 4 paletas visuales y ecualizador animado (respetando `prefers-reduced-motion`).
- **`PlayerBar`**: controles multimedia completos con sliders nativos estilizados mediante `accent-color` y fallback CSS.
- **`AddSongForm`**: formulario reutilizable desacoplado de la página que comunica cambios al borrador para alimentar la vista previa en vivo.

---

## Validaciones del formulario y accesibilidad

[`AddSongForm`](src/components/AddSongForm.jsx) implementa validación controlada en React con criterios modernos de accesibilidad:

- **Bloqueo de campos vacíos**: ningún campo obligatorio acepta cadenas vacías ni compuestas únicamente por espacios (`trim()`).
- **Reglas por campo**:
  - **Título, Artista y Álbum**: obligatorios, mínimo `2` caracteres.
  - **Género musical**: selección obligatoria en `<select>` (rechaza la opción vacía inicial).
  - **Duración**: obligatoria, validada con expresión regular `^\d{1,2}:[0-5]\d$` (formato `mm:ss`, por ejemplo `3:24`) mediante `parseDurationToSeconds`.
- **Momento de validación no intrusivo**: valida al salir del campo (`onBlur`), limpia errores inmediatamente al corregir (`onChange`) y, al enviar (`onSubmit`), marca todos los campos inválidos con `aria-invalid="true"`, los vincula con `aria-describedby` y mueve el foco automáticamente al primer campo con error.
- **Accesibilidad general**: enlace de salto (`Saltar al contenido principal`), etiquetas `<label htmlFor>`, jerarquía única de `<h1>` por vista, soporte para `forced-colors: active` y `prefers-reduced-motion: reduce`.

---

## Diseño visual y responsive

- **Paleta clara predeterminada**: fondo marfil editorial cálido (`#f6f1e9`) con superficies crema (`#fffdf9`), acentos bronce (`#8a5611`) y modo oscuro alternativo en terciopelo ciruela (`#0d0a14`) con champán dorado (`#e5b96b`).
- **Tipografía**:
  - **Display / Títulos**: **Fraunces** (serif editorial moderna de eje óptico variable).
  - **Interfaz / Texto**: **Instrument Sans** (sans-serif geométrica de alta legibilidad).
- **Adaptabilidad**:
  - **Escritorio (`> 900px`)**: barra lateral fija + área principal fluida + reproductor de 3 columnas.
  - **Móvil (`<= 900px`)**: barra superior compacta con enlaces envolventes, cuadrícula adaptable de una o más columnas y controles táctiles mínimos de `44px–52px` sin desbordamiento horizontal.

---

## Instalación y ejecución local

### Requisitos previos
- **Node.js** `18+` (probado con `v24.21.0`)
- **npm** `9+`

### Pasos

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd SinglePageApplication

# 2. Instalar dependencias
npm install

# 3. Iniciar servidor de desarrollo
npm run dev
```

### Scripts disponibles

| Comando | Descripción |
| :--- | :--- |
| `npm run dev` | Inicia el servidor local de Vite con recarga rápida (HMR). |
| `npm run build` | Compila la aplicación optimizada en la carpeta `dist/`. |
| `npm run preview` | Sirve localmente la compilación de producción (`dist/`) para verificación previa al despliegue. |

---

## Despliegue en producción

El proyecto está preconfigurado para evitar errores `404` al recargar rutas del lado del cliente (`/biblioteca`, `/agregar`):

### Netlify
- **Con GitHub**: conecta el repositorio en Netlify; [`netlify.toml`](netlify.toml) define automáticamente `command = "npm run build"`, `publish = "dist"` y la redirección `/* -> /index.html (200)`.
- **Con Netlify Drop**: ejecuta `npm run build` y arrastra únicamente la carpeta `dist/` en [app.netlify.com/drop](https://app.netlify.com/drop). La carpeta `dist/` ya incluye `index.html`, `_redirects`, `favicon.svg` y `assets/`.

### Vercel
- Importa el repositorio en Vercel; [`vercel.json`](vercel.json) reescribe todas las rutas hacia `/index.html`.

---

## Autor

Desarrollado por **Edgar Constanza** — Proyecto **Single Page Application (Kodigo Music)**.
