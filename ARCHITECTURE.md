# Architecture & Modularity: Quarter Note ♩

> **Quarter Note** is a minimal, blazing-fast, self-hosted music streamer designed for local home networks (ZimaBlade, CasaOS, Docker) featuring an authentic retro BBS / curses TUI aesthetic.

---

## 1. High-Level Architecture & Component Interaction

```mermaid
flowchart TD
    subgraph Presentation ["Presentation Layer (React + @udrk/retro-ui)"]
        UI["Windowed TUI (@udrk/retro-ui + views/*.tsx)"]
        Theme["Theme Provider (@udrk/retro-ui useTheme)"]
        I18n["i18n Engine (en.json, it.json)"]
        AudioEng["HTML5 Audio & Favorites Stores (stores/player.ts, favorites.ts)"]
    end

    subgraph Core ["Core / API Layer (Fastify + TypeScript)"]
        Routes["API Endpoints (/api/library, /api/scan, /api/playlists, /api/favorites)"]
        Scanner["Scanner Service (music-metadata, sharp)"]
        Streamer["HTTP 206 Partial Content Audio Streamer"]
    end

    subgraph Storage ["Storage & Adapters"]
        Repo["Modular Repositories (artists, albums, tracks, playlists, favorites, settings)"]
        SQLite["node:sqlite DatabaseSync (quarter.db in WAL Mode)"]
        Thumbnails["WebP Thumbnail Cache (/data/covers)"]
        MusicMount["/music (Read-Only Host Mount)"]
    end

    Presentation -->|HTTP REST & Range Audio| Core
    Core --> Repo
    Repo --> SQLite
    Scanner -->|Index Audio Files| MusicMount
    Scanner -->|Save 250x250 WebP| Thumbnails
    Scanner -->|Upsert Metadata| Repo
    Streamer -->|Stream bit-perfect bytes| MusicMount
```

---

## 2. Decoupled Layering

1. **Presentation (Client - `client/src/`)**:
   - Purely declarative components wrapped in `<TuiWindow>` frames.
   - **Theme-Decoupled**: Zero hardcoded hex colors; styling is driven by CSS semantic theme tokens (`var(--theme-bg)`, `var(--theme-accent)`, `var(--theme-border)`).
   - **i18n-Ready**: Zero hardcoded text in components; all user-facing strings are resolved via `t('key')` from `locales/en.json` and `locales/it.json`.
   - **Compact Modules**: View and sub-components are kept under 250 lines (e.g. `FavoriteContainerBox.tsx`, `FavoriteTrackRow.tsx`, `FavoriteMediaCard.tsx`).

2. **Core / API (`server/src/routes/` & `server/src/scanner/`)**:
   - Manages asynchronous library scanning, HTTP 206 Partial Content Range streaming, and Fastify route plugins.
   - Zero background polling daemons or cloud network calls.

3. **Storage & Persistence (`server/src/db/`)**:
   - Storage queries are modularized into domain-specific repositories (`repositories/artists.ts`, `albums.ts`, `tracks.ts`, `playlists.ts`, `favorites.ts`, `settings.ts`).
   - Relies on Node 24 native `node:sqlite` (`DatabaseSync` in WAL mode) for zero C++ native dependency bloat and instant startup.

---

## 3. Formal Extension Points

Quarter Note is designed with clear extension points to allow adding new capabilities without refactoring the core:

### Extension Point 1: Adding a New Retro UI Theme
Themes (`--theme-*` tokens) and `useTheme` are provided by `@udrk/retro-ui`. Add new shared themes there, or add app-specific CSS overrides in `client/src/assets/main.css`.

### Extension Point 2: Adding a New Language / Translation
1. Create a new dictionary file `client/src/i18n/locales/<lang>.json` copying the keys from `en.json`.
2. Register the locale in `client/src/i18n/index.ts`:
   ```typescript
   import es from './locales/es.json';
   export type Locale = 'en' | 'it' | 'es';
   availableLocales.push({ id: 'es', name: 'Español' });
   ```

### Extension Point 3: Adding a New Storage Repository Module
1. Create a dedicated repository in `server/src/db/repositories/<domain>.ts`.
2. Re-export the module in `server/src/db/repository.ts`.
3. Add in-memory tests in `server/src/db/repositories/<domain>.test.ts` using Node's built-in `node:test` and `node:sqlite`.

### Extension Point 4: Adding a New Audio Format / Codec
1. Update `SUPPORTED_AUDIO_EXTENSIONS` in `server/src/scanner/scanner.ts`.
2. Ensure `stream.ts` maps the appropriate MIME type for the extension.

### Extension Point 5: Adding a New TUI Screen
1. Create `client/src/views/<Feature>View.tsx` using `@udrk/retro-ui` primitives.
2. Register the route (`react-router-dom`) and hotkey handler in `client/src/App.tsx`, and add the navigation entry in `client/src/components/Sidebar.tsx`.

---

## 4. Testing & Verification

Run the test suite using Node 24's native test runner (zero external testing dependencies):

```bash
npm test
```

Build all packages:
```bash
npm run build
```
