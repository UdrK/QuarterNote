import { useState, type DragEvent } from 'react';
import type { FavoriteContainer, FavoriteItem, FavoriteItemType } from '@quarter-note/shared';
import { useI18n } from '../../i18n';
import { FavoriteTrackRow } from './FavoriteTrackRow';
import { FavoriteMediaCard } from './FavoriteMediaCard';

export interface FavoriteContainerBoxProps {
  container: FavoriteContainer;
  dragOverContainerId: string | null;
  draggedItemId?: string | null;
  editingDividerId: string | null;
  canMove?: boolean;
  onDragOver: (event: DragEvent<HTMLElement>, containerId: string) => void;
  onDragEnter: (containerId: string) => void;
  onDragLeave: (event: DragEvent<HTMLElement>, containerId: string) => void;
  onDrop: (event: DragEvent<HTMLElement>, containerId: string) => void;
  onDragStart: (event: DragEvent<HTMLDivElement>, item: FavoriteItem, containerId: string) => void;
  onDragEnd: () => void;
  onStartRename: (container: FavoriteContainer) => void;
  onSaveRename: (id: string, title: string) => void;
  onCancelRename: () => void;
  onDelete: (id: string, title: string) => void;
  onToggleFavorite: (itemType: FavoriteItemType, itemId: string) => void;
  onNavigate: (item: FavoriteItem) => void;
  onPlayTrack: (item: FavoriteItem) => void;
  onPlayAlbum: (albumId: string) => void;
  onPlayPlaylist: (playlistId: string) => void;
  onMoveRequest: (item: FavoriteItem, containerId: string) => void;
}

export function FavoriteContainerBox({
  container,
  dragOverContainerId,
  draggedItemId,
  editingDividerId,
  canMove,
  onDragOver,
  onDragEnter,
  onDragLeave,
  onDrop,
  onDragStart,
  onDragEnd,
  onStartRename,
  onSaveRename,
  onCancelRename,
  onDelete,
  onToggleFavorite,
  onNavigate,
  onPlayTrack,
  onPlayAlbum,
  onPlayPlaylist,
  onMoveRequest,
}: FavoriteContainerBoxProps) {
  const { t } = useI18n();
  const [renameTitle, setRenameTitle] = useState(container.title);

  const isDragOver = dragOverContainerId === container.id;
  const trackItems = container.items.filter((i) => i.itemType === 'track');
  const mediaItems = container.items.filter((i) => i.itemType !== 'track');

  function handleStartRename() {
    setRenameTitle(container.title);
    onStartRename(container);
  }

  function handleSaveRename() {
    if (!renameTitle.trim()) return;
    onSaveRename(container.id, renameTitle.trim());
  }

  return (
    <section
      className={`space-y-2 p-2 transition-colors border ${
        isDragOver ? 'border-theme-accent bg-theme-panel' : 'border-transparent'
      }`}
      onDragOver={(e) => onDragOver(e, container.id)}
      onDragEnter={() => onDragEnter(container.id)}
      onDragLeave={(e) => onDragLeave(e, container.id)}
      onDrop={(e) => onDrop(e, container.id)}
    >
      <div className="relative flex items-center py-1 group/divider">
        <div
          className={`flex-grow border-t ${
            isDragOver
              ? 'border-theme-accent'
              : 'border-theme-border-dim group-hover/divider:border-theme-accent/60'
          }`}
        />

        <div
          className={`flex items-center gap-2 px-3 py-0.5 bg-theme-panel border transition-all ${
            isDragOver
              ? 'border-theme-accent text-theme-highlight bg-theme-active-bg'
              : 'border-theme-border-dim group-hover/divider:border-theme-accent'
          }`}
        >
          {editingDividerId === container.id ? (
            <>
              <input
                value={renameTitle}
                onChange={(e) => setRenameTitle(e.target.value)}
                type="text"
                autoFocus
                className="bg-theme-bg text-xs text-theme-highlight font-bold px-1 py-0.5 border border-theme-highlight focus:outline-none w-36 uppercase font-mono"
                onKeyUp={(e) => {
                  if (e.key === 'Enter') handleSaveRename();
                  else if (e.key === 'Escape') onCancelRename();
                }}
              />
              <button
                type="button"
                onClick={handleSaveRename}
                className="text-theme-success text-xs font-bold px-1 cursor-pointer"
              >
                [✓]
              </button>
              <button
                type="button"
                onClick={onCancelRename}
                className="text-theme-text-dim text-xs font-bold px-1 cursor-pointer"
              >
                [X]
              </button>
            </>
          ) : (
            <>
              <span
                className={`text-xs font-bold uppercase tracking-wider ${
                  isDragOver ? 'text-theme-highlight' : 'text-theme-accent'
                }`}
              >
                ╔═[ {container.title} ]═╗
              </span>

              <div className="flex items-center gap-1 ml-1">
                <button
                  type="button"
                  onClick={handleStartRename}
                  title="Rename category"
                  className="text-[10px] text-theme-text-dim hover:text-theme-accent cursor-pointer"
                >
                  [✎]
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(container.id, container.title)}
                  title="Delete category"
                  className="text-[10px] text-theme-text-dim hover:text-theme-danger cursor-pointer"
                >
                  [✕]
                </button>
              </div>
            </>
          )}
        </div>

        <div
          className={`flex-grow border-t ${
            isDragOver
              ? 'border-theme-accent'
              : 'border-theme-border-dim group-hover/divider:border-theme-accent/60'
          }`}
        />
      </div>

      {container.items.length === 0 ? (
        <div
          className={`border border-dashed p-4 text-center transition-colors ${
            isDragOver
              ? 'border-theme-accent bg-theme-panel text-theme-accent'
              : 'border-theme-border-dim text-theme-text-dim'
          }`}
        >
          <p className="text-xs font-bold">
            {isDragOver ? t('favorites.dropHere') : t('favorites.dragPrompt')}
          </p>
        </div>
      ) : (
        <div className="space-y-2">
          {trackItems.length > 0 && (
            <div className="border border-theme-border-dim bg-theme-panel space-y-0.5">
              {trackItems.map((item, idx) => (
                <FavoriteTrackRow
                  key={item.id}
                  item={item}
                  index={idx}
                  containerId={container.id}
                  isDragged={draggedItemId === item.id}
                  canMove={canMove}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  onToggleFavorite={onToggleFavorite}
                  onPlay={onPlayTrack}
                  onMoveRequest={onMoveRequest}
                />
              ))}
            </div>
          )}

          {mediaItems.length > 0 && (
            <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2">
              {mediaItems.map((item) => (
                <FavoriteMediaCard
                  key={item.id}
                  item={item}
                  containerId={container.id}
                  isDragged={draggedItemId === item.id}
                  canMove={canMove}
                  onDragStart={onDragStart}
                  onDragEnd={onDragEnd}
                  onToggleFavorite={onToggleFavorite}
                  onNavigate={onNavigate}
                  onPlayAlbum={onPlayAlbum}
                  onPlayPlaylist={onPlayPlaylist}
                  onMoveRequest={onMoveRequest}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
