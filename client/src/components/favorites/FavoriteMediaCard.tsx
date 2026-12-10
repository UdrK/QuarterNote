import type { DragEvent } from 'react';
import type { FavoriteItem, FavoriteItemType } from '@quarter-note/shared';
import { useI18n } from '../../i18n';

export interface FavoriteMediaCardProps {
  item: FavoriteItem;
  containerId: string;
  isDragged: boolean;
  canMove?: boolean;
  onDragStart: (event: DragEvent<HTMLDivElement>, item: FavoriteItem, containerId: string) => void;
  onDragEnd: () => void;
  onToggleFavorite: (itemType: FavoriteItemType, itemId: string) => void;
  onNavigate: (item: FavoriteItem) => void;
  onPlayAlbum: (albumId: string) => void;
  onPlayPlaylist: (playlistId: string) => void;
  onMoveRequest: (item: FavoriteItem, containerId: string) => void;
}

export function FavoriteMediaCard({
  item,
  containerId,
  isDragged,
  canMove,
  onDragStart,
  onDragEnd,
  onToggleFavorite,
  onNavigate,
  onPlayAlbum,
  onPlayPlaylist,
  onMoveRequest,
}: FavoriteMediaCardProps) {
  const { t } = useI18n();

  const badgeStyle =
    item.itemType === 'artist'
      ? 'bg-theme-accent text-theme-accent-contrast'
      : item.itemType === 'album'
      ? 'bg-theme-highlight text-black'
      : 'bg-theme-success text-theme-accent-contrast';

  const badgeText =
    item.itemType === 'artist'
      ? t('favorites.artistBadge')
      : item.itemType === 'album'
      ? t('favorites.albumBadge')
      : t('favorites.playlistBadge');

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item, containerId)}
      onDragEnd={onDragEnd}
      onClick={() => onNavigate(item)}
      className={`group relative min-w-0 overflow-hidden flex flex-col p-2 bg-theme-panel border border-theme-border-dim hover:border-theme-accent hover:bg-theme-card transition-colors cursor-pointer select-none ${
        isDragged ? 'opacity-30 bg-theme-panel border-theme-accent' : ''
      }`}
    >
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center gap-1 min-w-0">
          <span
            className="text-theme-text-dim group-hover:text-theme-accent cursor-grab font-bold shrink-0 text-xs"
            title={t('favorites.dragToMove')}
          >
            [::]
          </span>
          <span className={`text-[8px] font-bold px-1 uppercase ${badgeStyle}`}>
            {badgeText}
          </span>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {canMove && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onMoveRequest(item, containerId);
              }}
              className="text-theme-accent hover:text-theme-highlight text-xs font-bold cursor-pointer"
              title={t('favorites.moveTo')}
            >
              {t('favorites.moveBtn')}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(item.itemType, item.itemId);
            }}
            className="px-1 text-[9px] font-bold border border-theme-danger bg-theme-bg text-theme-danger cursor-pointer"
            title={t('favorites.removeFromFavorites')}
          >
            {t('favorites.shortActive')}
          </button>
        </div>
      </div>

      {item.itemType === 'artist' && (
        <div className="flex flex-col items-center text-center my-1">
          <div className="w-full max-w-16 aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-accent overflow-hidden mb-1">
            <img
              src={item.artist?.imageUrl || `/api/artists/${item.itemId}/image`}
              alt={item.artist?.name || 'Artist'}
              className="w-full h-full object-cover pointer-events-none"
              loading="lazy"
            />
          </div>
          <h4 className="text-xs font-bold text-theme-text group-hover:text-theme-highlight truncate w-full">
            {item.artist?.name || 'Artist'}
          </h4>
          <p className="text-[9px] text-theme-accent opacity-80">
            {t('favorites.albumsCount', { count: item.artist?.albumCount || 0 })}
          </p>
        </div>
      )}

      {item.itemType === 'album' && (
        <div className="flex flex-col">
          <div className="relative aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-highlight overflow-hidden mb-1">
            <img
              src={`/api/cover/${item.itemId}`}
              alt={item.album?.title || 'Album'}
              className="w-full h-full object-cover pointer-events-none"
              loading="lazy"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayAlbum(item.itemId);
              }}
              className="absolute bottom-1 right-1 bg-theme-highlight text-black font-bold px-1.5 py-0.5 md:px-1 md:py-0 text-[9px] md:text-[8px] opacity-95 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
              title={t('favorites.playAlbum')}
            >
              [▶]
            </button>
          </div>
          <h4
            className="text-xs font-bold text-theme-text group-hover:text-theme-highlight truncate"
            title={item.album?.title}
          >
            {item.album?.title || 'Album'}
          </h4>
          <p className="text-[9px] text-theme-accent truncate opacity-80">
            &gt; {item.album?.artistName}
          </p>
        </div>
      )}

      {item.itemType === 'playlist' && (
        <div className="flex flex-col">
          <div className="relative aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-success overflow-hidden mb-1">
            <img
              src={item.playlist?.coverUrl || `/api/playlists/${item.itemId}/cover`}
              alt={item.playlist?.name || 'Playlist'}
              className="w-full h-full object-cover pointer-events-none"
              loading="lazy"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPlayPlaylist(item.itemId);
              }}
              className="absolute bottom-1 right-1 bg-theme-success text-theme-accent-contrast font-bold px-1.5 py-0.5 md:px-1 md:py-0 text-[9px] md:text-[8px] opacity-95 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
              title={t('favorites.playPlaylist')}
            >
              [▶]
            </button>
          </div>
          <h4 className="text-xs font-bold text-theme-text group-hover:text-theme-success truncate">
            {item.playlist?.name || 'Playlist'}
          </h4>
          <p className="text-[9px] text-theme-text-dim">
            {t('favorites.tracksCount', { count: item.playlist?.trackCount || 0 })}
          </p>
        </div>
      )}
    </div>
  );
}
