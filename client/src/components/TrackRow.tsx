import { useState } from 'react';
import { TuiButton } from '@udrk/retro-ui';
import type { Track } from '@quarter-note/shared';
import { formatTime, playerActions, usePlayerState } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';
import { AddToPlaylistModal } from './AddToPlaylistModal';

export interface TrackRowProps {
  track: Track;
  index?: number;
  playlistContext?: Track[];
  showAlbum?: boolean;
}

export function TrackRow({ track, index, playlistContext, showAlbum }: TrackRowProps) {
  const player = usePlayerState();
  useFavoritesState();
  const { t } = useI18n();

  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const [showMobileActions, setShowMobileActions] = useState(false);

  const isCurrent = player.currentTrack?.id === track.id;
  const fav = isFavorite('track', track.id);

  return (
    <div
      className={`group flex items-center justify-between px-2 py-1.5 md:py-1 text-xs select-none transition-colors border-b border-theme-border-subtle font-mono cursor-pointer ${
        isCurrent
          ? 'bg-theme-accent text-theme-accent-contrast font-extrabold border-theme-accent'
          : 'text-theme-text hover:bg-theme-active-bg hover:text-theme-text-bright'
      }`}
    >
      <div
        onClick={() => playerActions.playTrack(track, playlistContext)}
        className="flex items-center gap-1.5 sm:gap-2 min-w-0 flex-1"
      >
        <span
          className={`w-6 sm:w-7 text-center font-mono text-[10px] shrink-0 ${
            isCurrent
              ? 'text-theme-accent-contrast font-extrabold'
              : 'text-theme-text-dim group-hover:text-theme-text-bright'
          }`}
        >
          {isCurrent ? (
            <span>►►</span>
          ) : (
            <>
              <span className="group-hover:hidden">
                {index !== undefined ? String(index + 1).padStart(2, '0') : '..'}.
              </span>
              <span className="hidden group-hover:inline font-bold">►</span>
            </>
          )}
        </span>

        <div className="min-w-0 flex-1 flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
          <p
            className={`font-bold truncate ${
              isCurrent
                ? 'text-theme-accent-contrast'
                : 'text-theme-text group-hover:text-theme-text-bright'
            }`}
          >
            {track.title}
          </p>
          <p
            className={`text-[10px] truncate ${
              isCurrent
                ? 'text-theme-accent-contrast opacity-80'
                : 'text-theme-accent group-hover:text-theme-text-bright opacity-85'
            }`}
          >
            {track.artistName}
          </p>
        </div>

        {showAlbum && (
          <div
            className={`hidden md:block w-1/4 min-w-0 truncate text-[10px] ${
              isCurrent
                ? 'text-theme-accent-contrast opacity-80'
                : 'text-theme-text-dim group-hover:text-theme-text-bright group-hover:opacity-70'
            }`}
          >
            [{track.albumTitle}]
          </div>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0 ml-1.5 sm:ml-2">
        <div className="hidden md:flex opacity-0 group-hover:opacity-100 items-center gap-1 transition-opacity">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playerActions.playNext(track);
            }}
            className={`px-1 text-[10px] font-bold border transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-theme-bg text-theme-accent border-theme-bg hover:bg-theme-accent hover:text-theme-accent-contrast'
                : 'bg-theme-panel text-theme-accent border-theme-border-dim hover:bg-theme-accent hover:text-theme-accent-contrast'
            }`}
            title="Play next (↳)"
          >
            [↳]
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              playerActions.addToQueue(track);
            }}
            className={`px-1 text-[10px] font-bold border transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-theme-bg text-theme-accent border-theme-bg hover:bg-theme-accent hover:text-theme-accent-contrast'
                : 'bg-theme-panel text-theme-accent border-theme-border-dim hover:bg-theme-accent hover:text-theme-accent-contrast'
            }`}
            title="Add to queue (+QUEUE)"
          >
            [+C]
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowPlaylistModal(true);
            }}
            className={`px-1 text-[10px] font-bold border transition-colors cursor-pointer ${
              isCurrent
                ? 'bg-theme-bg text-theme-accent border-theme-bg hover:bg-theme-accent hover:text-theme-accent-contrast'
                : 'bg-theme-panel text-theme-accent border-theme-border-dim hover:bg-theme-accent hover:text-theme-accent-contrast'
            }`}
            title="Add to playlist (+LIST)"
          >
            [+L]
          </button>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            void toggleFavorite('track', track.id);
          }}
          className={`px-0.5 text-[11px] font-bold transition-all cursor-pointer ${
            fav
              ? isCurrent
                ? 'text-theme-accent-contrast'
                : 'text-theme-danger'
              : isCurrent
              ? 'text-theme-accent-contrast opacity-60'
              : 'text-theme-text-dim hover:text-theme-danger opacity-75 md:opacity-40 md:group-hover:opacity-100 group-hover:text-theme-text-bright'
          }`}
          title={fav ? 'Remove from favorites' : 'Add to favorites'}
        >
          <span>{fav ? '[★]' : '[☆]'}</span>
        </button>

        <span
          className={`w-10 sm:w-11 text-right font-mono text-[10px] tabular-nums ${
            isCurrent
              ? 'text-theme-accent-contrast'
              : 'text-theme-text-dim group-hover:text-theme-text-bright group-hover:opacity-80'
          }`}
        >
          {formatTime(track.duration)}
        </span>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setShowMobileActions(true);
          }}
          className={`md:hidden px-1.5 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
            isCurrent
              ? 'bg-theme-bg text-theme-accent border-theme-bg'
              : 'bg-theme-panel text-theme-accent border-theme-border-dim hover:border-theme-accent'
          }`}
          aria-label={t('track.moreActions')}
          title={t('track.moreActions')}
        >
          [...]
        </button>
      </div>

      {showMobileActions && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 font-mono font-normal text-theme-text md:hidden"
          onClick={(e) => {
            e.stopPropagation();
            if (e.target === e.currentTarget) setShowMobileActions(false);
          }}
        >
          <div className="bg-theme-panel border-2 border-theme-border w-full max-w-xs shadow-2xl overflow-hidden select-none">
            <div className="px-3 py-2 border-b border-theme-border-dim bg-theme-header-bg flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-xs font-bold text-theme-header-fg">
                  ■ [ {t('track.actionsTitle')} ]
                </h3>
                <p className="text-[10px] text-theme-header-fg opacity-80 truncate">
                  &gt; {track.title}
                </p>
              </div>
              <TuiButton
                type="button"
                variant="ghost"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMobileActions(false);
                }}
                className="py-0.5 px-1.5 text-xs shrink-0"
              >
                [X]
              </TuiButton>
            </div>

            <div className="p-2 space-y-1.5 bg-theme-surface">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playerActions.playNext(track);
                  setShowMobileActions(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-theme-text border border-theme-border-subtle bg-theme-panel hover:bg-theme-active-bg hover:border-theme-accent transition-colors cursor-pointer"
              >
                <span className="text-theme-accent font-bold shrink-0">[↳]</span>
                <span className="font-bold">{t('track.playNext')}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playerActions.addToQueue(track);
                  setShowMobileActions(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-theme-text border border-theme-border-subtle bg-theme-panel hover:bg-theme-active-bg hover:border-theme-accent transition-colors cursor-pointer"
              >
                <span className="text-theme-accent font-bold shrink-0">[+C]</span>
                <span className="font-bold">{t('track.addToQueue')}</span>
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setShowMobileActions(false);
                  setShowPlaylistModal(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-theme-text border border-theme-border-subtle bg-theme-panel hover:bg-theme-active-bg hover:border-theme-accent transition-colors cursor-pointer"
              >
                <span className="text-theme-accent font-bold shrink-0">[+L]</span>
                <span className="font-bold">{t('track.addToPlaylist')}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {showPlaylistModal && (
        <AddToPlaylistModal track={track} onClose={() => setShowPlaylistModal(false)} />
      )}
    </div>
  );
}
