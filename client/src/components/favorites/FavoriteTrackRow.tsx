import type { DragEvent } from 'react';
import type { FavoriteItem, FavoriteItemType } from '@quarter-note/shared';
import { formatTime } from '../../stores/player';
import { useI18n } from '../../i18n';

export interface FavoriteTrackRowProps {
  item: FavoriteItem;
  index: number;
  containerId: string;
  isDragged: boolean;
  canMove?: boolean;
  onDragStart: (event: DragEvent<HTMLDivElement>, item: FavoriteItem, containerId: string) => void;
  onDragEnd: () => void;
  onToggleFavorite: (itemType: FavoriteItemType, itemId: string) => void;
  onPlay: (item: FavoriteItem) => void;
  onMoveRequest: (item: FavoriteItem, containerId: string) => void;
}

export function FavoriteTrackRow({
  item,
  index,
  containerId,
  isDragged,
  canMove,
  onDragStart,
  onDragEnd,
  onToggleFavorite,
  onPlay,
  onMoveRequest,
}: FavoriteTrackRowProps) {
  const { t } = useI18n();

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, item, containerId)}
      onDragEnd={onDragEnd}
      className={`group flex items-center justify-between px-2 py-1 text-xs select-none transition-colors border-b border-theme-border-subtle hover:bg-theme-active-bg hover:text-theme-highlight ${
        isDragged ? 'opacity-30 bg-theme-panel border-theme-accent' : ''
      }`}
    >
      <div className="flex items-center gap-1.5 min-w-0 flex-1">
        <span
          className="text-theme-border-dim group-hover:text-theme-accent cursor-grab font-bold px-0.5 shrink-0"
          title={t('favorites.dragToMove')}
        >
          [::]
        </span>

        <div
          onClick={() => onPlay(item)}
          className="flex items-center gap-2 min-w-0 flex-1 cursor-pointer"
        >
          <span className="w-5 text-center text-theme-text-dim group-hover:text-theme-text-bright text-[10px]">
            {String(index + 1).padStart(2, '0')}.
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-bold text-theme-text group-hover:text-theme-text-bright truncate">
              {item.track?.title || 'Track'}
            </p>
            <p className="text-[9px] text-theme-accent group-hover:text-theme-text-bright opacity-80 truncate">
              {item.track?.artistName} • {item.track?.albumTitle}
            </p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-2">
        {canMove && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onMoveRequest(item, containerId);
            }}
            className="text-theme-accent hover:text-theme-highlight text-xs font-bold cursor-pointer px-0.5"
            title={t('favorites.moveTo')}
          >
            {t('favorites.moveBtn')}
          </button>
        )}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavorite('track', item.itemId);
          }}
          className="px-1 text-[10px] font-bold border border-theme-danger bg-theme-panel text-theme-danger cursor-pointer"
          title={t('favorites.removeFromFavorites')}
        >
          {t('favorites.shortActive')}
        </button>
        {item.track && (
          <span className="w-11 text-right text-[10px] text-theme-text-dim tabular-nums">
            {formatTime(item.track.duration)}
          </span>
        )}
      </div>
    </div>
  );
}
