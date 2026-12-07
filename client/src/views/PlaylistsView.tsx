import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ListMusic } from 'lucide-react';
import { TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { Playlist } from '@quarter-note/shared';
import { createPlaylist, deletePlaylist, fetchPlaylists } from '../api/client';
import { formatTime } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';

export function PlaylistsView() {
  const navigate = useNavigate();
  const { t } = useI18n();
  useFavoritesState();

  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newName, setNewName] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchPlaylists()
      .then(setPlaylists)
      .catch((err) => console.error('Failed to load playlists:', err))
      .finally(() => setIsLoading(false));
  }, []);

  async function handleCreate() {
    if (!newName.trim()) return;
    try {
      const pl = await createPlaylist(newName.trim());
      setNewName('');
      setShowCreate(false);
      navigate(`/playlists/${pl.id}`);
    } catch (err) {
      console.error('Failed to create playlist:', err);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this playlist?')) return;
    try {
      await deletePlaylist(id);
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      console.error('Failed to delete playlist:', err);
    }
  }

  return (
    <TuiWindow
      title={t('playlists.title')}
      badge={t('playlists.badge', { count: playlists.length })}
      hotkey="F5"
    >
      <div className="space-y-3 font-mono select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border-subtle pb-2">
          <div className="text-[11px] text-theme-text-dim">
            &gt; Custom music collections (Hotkey: [F5] or [4])
          </div>

          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="bg-theme-accent hover:opacity-90 text-theme-accent-contrast font-extrabold px-3 py-1 text-xs border border-theme-accent transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>{t('playlists.createPlaylist')}</span>
          </button>
        </div>

        {showCreate && (
          <div className="p-2.5 border-2 border-theme-accent bg-theme-panel flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <span className="text-theme-accent text-xs font-bold shrink-0">&gt; NAME:</span>
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              type="text"
              autoFocus
              placeholder={t('playlists.namePlaceholder')}
              className="flex-1 min-w-0 bg-theme-bg text-xs text-theme-highlight px-2 py-1 border border-theme-border-dim focus:outline-none focus:border-theme-highlight font-mono"
              onKeyUp={(e) => {
                if (e.key === 'Enter') void handleCreate();
              }}
            />
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => void handleCreate()}
                disabled={!newName.trim()}
                className="bg-theme-accent hover:opacity-90 text-theme-accent-contrast font-bold px-3 py-1 text-xs border border-theme-accent cursor-pointer"
              >
                {t('common.save')}
              </button>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="bg-theme-card text-theme-text-dim hover:text-theme-text-bright px-2 py-1 text-xs border border-theme-border-dim cursor-pointer"
              >
                {t('common.cancel')}
              </button>
            </div>
          </div>
        )}

        {isLoading ? (
          <TuiLoader
            banner="QN-TUI // PLAYLISTS ARCHIVE"
            steps={[
              { label: 'DB: READING SAVED PLAYLISTS', status: 'OK' },
              { label: 'TRACKS: COMPUTING DURATIONS', status: 'OK' },
            ]}
            prompt={t('common.loading')}
          />
        ) : playlists.length === 0 ? (
          <div className="border border-dashed border-theme-border-dim p-10 text-center text-theme-text-dim">
            <ListMusic className="w-8 h-8 mx-auto mb-2 opacity-30 text-theme-accent" />
            <p className="text-xs">&gt;&gt; {t('playlists.noPlaylists')} &lt;&lt;</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5">
            {playlists.map((pl) => {
              const fav = isFavorite('playlist', pl.id);
              return (
                <div
                  key={pl.id}
                  onClick={() => navigate(`/playlists/${pl.id}`)}
                  className="group p-2 bg-theme-panel border border-theme-border-dim hover:border-theme-accent hover:bg-theme-card transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-accent overflow-hidden">
                      <img
                        src={pl.coverUrl || `/api/playlists/${pl.id}/cover`}
                        alt={pl.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                    </div>

                    <div>
                      <h3 className="text-xs font-bold text-theme-text truncate group-hover:text-theme-highlight transition-colors">
                        {pl.name}
                      </h3>
                      <p className="text-[9px] text-theme-text-dim">
                        {t('favorites.tracksCount', { count: pl.trackCount })} •{' '}
                        {formatTime(pl.totalDuration)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-theme-border-subtle mt-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleFavorite('playlist', pl.id);
                      }}
                      className={`font-bold transition-colors cursor-pointer ${
                        fav ? 'text-theme-danger' : 'text-theme-text-dim hover:text-theme-danger'
                      }`}
                      title={fav ? t('favorites.removeFromFavorites') : 'Add to favorites'}
                    >
                      <span>{fav ? '[★]' : '[☆]'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void handleDelete(pl.id);
                      }}
                      className="text-theme-text-dim hover:text-theme-danger text-[10px] font-bold cursor-pointer"
                      title="Delete playlist"
                    >
                      {t('common.delete')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
