import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes, useNavigate } from 'react-router-dom';
import { CrtScanlines, useHotkeys, useTheme } from '@udrk/retro-ui';
import { Header, type HeaderHandle } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Player } from './components/Player';
import { QueueDrawer } from './components/QueueDrawer';
import { FooterBar } from './components/FooterBar';
import { HelpModal } from './components/HelpModal';
import { AddToFavoriteModal } from './components/AddToFavoriteModal';
import { clearPendingAdd, initFavorites, useFavoritesState } from './stores/favorites';
import { playerActions, usePlayerState } from './stores/player';
import { ArtistsView } from './views/ArtistsView';
import { ArtistDetailView } from './views/ArtistDetailView';
import { AlbumsView } from './views/AlbumsView';
import { AlbumDetailView } from './views/AlbumDetailView';
import { FavoritesView } from './views/FavoritesView';
import { PlaylistsView } from './views/PlaylistsView';
import { PlaylistDetailView } from './views/PlaylistDetailView';
import { SearchView } from './views/SearchView';
import { SettingsView } from './views/SettingsView';

function DefaultRedirect() {
  const defaultView = localStorage.getItem('qn_default_view') || 'artists';
  return <Navigate to={`/${defaultView}`} replace />;
}

export function App() {
  const navigate = useNavigate();
  const headerRef = useRef<HeaderHandle>(null);

  useTheme({ storageKey: 'quarter_note_theme', defaultTheme: 'cyan' });

  const [crtMode, setCrtMode] = useState(
    () => localStorage.getItem('quarter_note_crt_mode') === 'true'
  );
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const favorites = useFavoritesState();
  const player = usePlayerState();

  useEffect(() => {
    void initFavorites();
  }, []);

  const toggleCrt = useCallback(() => {
    setCrtMode((prev) => {
      const next = !prev;
      localStorage.setItem('quarter_note_crt_mode', String(next));
      return next;
    });
  }, []);

  const focusSearch = useCallback(() => {
    headerRef.current?.focusSearch();
  }, []);

  // Escape closes active overlays or blurs focused input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (favorites.pendingAdd) {
        clearPendingAdd();
        return;
      }
      if (showHelpModal) {
        setShowHelpModal(false);
        return;
      }
      if (isMobileMenuOpen) {
        setIsMobileMenuOpen(false);
        return;
      }
      if (player.isQueueOpen) {
        playerActions.toggleQueue(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        target.blur();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [favorites.pendingAdd, showHelpModal, isMobileMenuOpen, player.isQueueOpen]);

  useHotkeys([
    { key: 'F1', handler: () => setShowHelpModal((v) => !v) },
    { key: '?', handler: () => setShowHelpModal((v) => !v) },
    { key: 'F2', handler: () => navigate('/artists') },
    { key: '1', handler: () => navigate('/artists') },
    { key: 'F3', handler: () => navigate('/albums') },
    { key: '2', handler: () => navigate('/albums') },
    { key: 'F4', handler: () => navigate('/favorites') },
    { key: '3', handler: () => navigate('/favorites') },
    { key: 'F5', handler: () => navigate('/playlists') },
    { key: '4', handler: () => navigate('/playlists') },
    { key: 'F6', handler: () => navigate('/settings') },
    { key: '5', handler: () => navigate('/settings') },
    { key: ' ', handler: () => playerActions.togglePlay() },
    { key: '/', handler: () => focusSearch() },
    { key: 'q', handler: () => playerActions.toggleQueue() },
    { key: 'n', handler: () => playerActions.next() },
    { key: 'p', handler: () => playerActions.prev() },
    { key: 'c', handler: () => toggleCrt() },
  ]);

  return (
    <div className="flex flex-col h-dvh w-screen overflow-hidden bg-theme-bg text-theme-text font-mono relative">
      <CrtScanlines enabled={crtMode} />

      <Header
        ref={headerRef}
        mobileMenuOpen={isMobileMenuOpen}
        onToggleMenu={() => setIsMobileMenuOpen((v) => !v)}
        onOpenHelp={() => setShowHelpModal(true)}
      />

      <div className="flex-1 min-h-0 flex overflow-hidden relative">
        <Sidebar
          mobileOpen={isMobileMenuOpen}
          crtMode={crtMode}
          onCloseMobile={() => setIsMobileMenuOpen(false)}
          onToggleCrt={toggleCrt}
        />

        <div className="flex-1 min-w-0 min-h-0 flex overflow-hidden bg-theme-bg">
          <main className="flex-1 min-w-0 overflow-y-auto bg-theme-bg p-2 md:p-3.5">
            <Routes>
              <Route path="/" element={<DefaultRedirect />} />
              <Route path="/artists" element={<ArtistsView />} />
              <Route path="/artists/:id" element={<ArtistDetailView />} />
              <Route path="/albums" element={<AlbumsView />} />
              <Route path="/albums/:id" element={<AlbumDetailView />} />
              <Route path="/favorites" element={<FavoritesView />} />
              <Route path="/playlists" element={<PlaylistsView />} />
              <Route path="/playlists/:id" element={<PlaylistDetailView />} />
              <Route path="/search" element={<SearchView />} />
              <Route path="/settings" element={<SettingsView />} />
              <Route path="/tracks" element={<Navigate to="/artists" replace />} />
            </Routes>
          </main>

          <QueueDrawer />
        </div>
      </div>

      <Player />

      <FooterBar
        crtMode={crtMode}
        onOpenHelp={() => setShowHelpModal(true)}
        onFocusSearch={focusSearch}
        onToggleCrt={toggleCrt}
      />

      <HelpModal open={showHelpModal} onClose={() => setShowHelpModal(false)} />

      <AddToFavoriteModal />
    </div>
  );
}
