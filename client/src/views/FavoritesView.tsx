import { useEffect, useState, type DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { TuiButton, TuiWindow } from '@udrk/retro-ui';
import type { FavoriteContainer, FavoriteItem } from '@quarter-note/shared';
import {
  createDivider,
  deleteDivider,
  loadFavorites,
  moveItem,
  renameDivider,
  toggleFavorite,
  useFavoritesState,
} from '../stores/favorites';
import { playerActions } from '../stores/player';
import { fetchAlbum, fetchPlaylist } from '../api/client';
import { useI18n } from '../i18n';
import { FavoriteDividerModal } from '../components/favorites/FavoriteDividerModal';
import { FavoriteContainerBox } from '../components/favorites/FavoriteContainerBox';

export function FavoritesView() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const favorites = useFavoritesState();

  const [showNewDividerDialog, setShowNewDividerDialog] = useState(false);
  const [editingDividerId, setEditingDividerId] = useState<string | null>(null);
  const [movingItemState, setMovingItemState] = useState<{
    item: FavoriteItem;
    fromContainerId: string;
  } | null>(null);

  const [draggedItem, setDraggedItem] = useState<FavoriteItem | null>(null);
  const [draggedFromContainerId, setDraggedFromContainerId] = useState<string | null>(null);
  const [dragOverContainerId, setDragOverContainerId] = useState<string | null>(null);

  useEffect(() => {
    void loadFavorites();
  }, []);

  function handleDragStart(
    event: DragEvent<HTMLDivElement>,
    item: FavoriteItem,
    containerId: string
  ) {
    setDraggedItem(item);
    setDraggedFromContainerId(containerId);
    event.dataTransfer.setData('text/plain', item.id);
    event.dataTransfer.effectAllowed = 'move';
  }

  function handleDragEnd() {
    setDraggedItem(null);
    setDraggedFromContainerId(null);
    setDragOverContainerId(null);
  }

  function handleDragOver(event: DragEvent<HTMLElement>, containerId: string) {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
    if (dragOverContainerId !== containerId) {
      setDragOverContainerId(containerId);
    }
  }

  function handleDragEnter(containerId: string) {
    setDragOverContainerId(containerId);
  }

  function handleDragLeave(event: DragEvent<HTMLElement>, containerId: string) {
    const related = event.relatedTarget as Node | null;
    if (!event.currentTarget.contains(related) && dragOverContainerId === containerId) {
      setDragOverContainerId(null);
    }
  }

  async function handleDrop(event: DragEvent<HTMLElement>, targetContainerId: string) {
    event.preventDefault();
    const item = draggedItem;
    const fromContainerId = draggedFromContainerId;
    handleDragEnd();

    if (!item || !fromContainerId || fromContainerId === targetContainerId) return;
    try {
      await moveItem(item.id, targetContainerId);
    } catch (err) {
      console.error('Failed to move favorite item:', err);
    }
  }

  async function handleCreateDivider(title: string) {
    try {
      await createDivider(title);
      setShowNewDividerDialog(false);
    } catch (err) {
      console.error('Failed to create divider:', err);
    }
  }

  async function handleSaveRename(id: string, newTitle: string) {
    try {
      await renameDivider(id, newTitle);
      setEditingDividerId(null);
    } catch (err) {
      console.error('Failed to rename divider:', err);
    }
  }

  async function handleDeleteContainer(id: string, title: string) {
    if (!confirm(t('favorites.deleteConfirm', { title }))) return;
    try {
      await deleteDivider(id);
    } catch (err) {
      console.error('Failed to delete divider:', err);
    }
  }

  async function playAlbumItem(albumId: string) {
    try {
      const { tracks } = await fetchAlbum(albumId);
      if (tracks.length > 0) playerActions.playTrack(tracks[0], tracks);
    } catch (err) {
      console.error('Failed to play album:', err);
    }
  }

  async function playPlaylistItem(playlistId: string) {
    try {
      const { tracks } = await fetchPlaylist(playlistId);
      const raw = tracks.map((pt) => pt.track);
      if (raw.length > 0) playerActions.playTrack(raw[0], raw);
    } catch (err) {
      console.error('Failed to play playlist:', err);
    }
  }

  async function confirmMoveToContainer(targetContainerId: string) {
    if (!movingItemState) return;
    const { item, fromContainerId } = movingItemState;
    setMovingItemState(null);
    if (fromContainerId === targetContainerId) return;
    try {
      await moveItem(item.id, targetContainerId);
    } catch (err) {
      console.error('Failed to move favorite item:', err);
    }
  }

  function handleNavigate(item: FavoriteItem) {
    if (item.itemType === 'artist') navigate(`/artists/${item.itemId}`);
    else if (item.itemType === 'album') navigate(`/albums/${item.itemId}`);
    else if (item.itemType === 'playlist') navigate(`/playlists/${item.itemId}`);
    else if (item.itemType === 'track' && item.track) playerActions.playTrack(item.track);
  }

  return (
    <TuiWindow
      title={t('favorites.title')}
      badge={t('favorites.categoriesBadge', { count: favorites.containers.length })}
      hotkey="F4"
    >
      <div className="space-y-4 font-mono select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border-dim pb-2">
          <div className="text-[11px] text-theme-text-dim">{t('favorites.subtitle')}</div>

          <button
            type="button"
            onClick={() => setShowNewDividerDialog(true)}
            className="bg-theme-accent hover:opacity-90 text-theme-accent-contrast font-extrabold px-3 py-1 text-xs border border-theme-accent transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>{t('favorites.createCategory')}</span>
          </button>
        </div>

        <FavoriteDividerModal
          open={showNewDividerDialog}
          onCreate={(title) => void handleCreateDivider(title)}
          onClose={() => setShowNewDividerDialog(false)}
        />

        <div className="space-y-6">
          {favorites.containers.map((container: FavoriteContainer) => (
            <FavoriteContainerBox
              key={container.id}
              container={container}
              dragOverContainerId={dragOverContainerId}
              draggedItemId={draggedItem?.id}
              editingDividerId={editingDividerId}
              canMove={favorites.containers.length > 1}
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={(e, cId) => void handleDrop(e, cId)}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              onStartRename={(c) => setEditingDividerId(c.id)}
              onSaveRename={(id, title) => void handleSaveRename(id, title)}
              onCancelRename={() => setEditingDividerId(null)}
              onDelete={(id, title) => void handleDeleteContainer(id, title)}
              onToggleFavorite={(type, id) => void toggleFavorite(type, id)}
              onNavigate={handleNavigate}
              onPlayTrack={(item) => item.track && playerActions.playTrack(item.track)}
              onPlayAlbum={(id) => void playAlbumItem(id)}
              onPlayPlaylist={(id) => void playPlaylistItem(id)}
              onMoveRequest={(item, fromContainerId) =>
                setMovingItemState({ item, fromContainerId })
              }
            />
          ))}
        </div>

        {movingItemState && (
          <div
            className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 font-mono"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMovingItemState(null);
            }}
          >
            <div className="bg-theme-panel border-2 border-theme-border w-full max-w-sm shadow-2xl overflow-hidden">
              <div className="px-3 py-2 border-b border-theme-border-dim bg-theme-header-bg flex items-center justify-between">
                <h3 className="text-xs font-bold text-theme-header-fg">
                  ■ [ {t('favorites.moveTitle')} ]
                </h3>
                <TuiButton
                  type="button"
                  variant="ghost"
                  onClick={() => setMovingItemState(null)}
                  className="py-0.5 px-1.5 text-xs"
                >
                  [X]
                </TuiButton>
              </div>
              <div className="p-2 space-y-1 bg-theme-surface max-h-72 overflow-y-auto">
                {favorites.containers
                  .filter((c) => c.id !== movingItemState.fromContainerId)
                  .map((target) => (
                    <button
                      key={target.id}
                      type="button"
                      onClick={() => void confirmMoveToContainer(target.id)}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs text-theme-text border border-theme-border-subtle hover:bg-theme-active-bg hover:border-theme-accent hover:text-theme-text-bright transition-colors cursor-pointer"
                    >
                      <span className="font-bold uppercase truncate">&gt; {target.title}</span>
                      <span className="text-[10px] text-theme-text-dim shrink-0 ml-2">
                        [{target.items.length}]
                      </span>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
