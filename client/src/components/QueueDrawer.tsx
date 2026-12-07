import { Disc3 } from 'lucide-react';
import { formatTime, playerActions, usePlayerState } from '../stores/player';
import { useI18n } from '../i18n';

export function QueueDrawer() {
  const player = usePlayerState();
  const { t } = useI18n();

  if (!player.isQueueOpen) return null;

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-black/75 md:static md:inset-auto md:z-20 md:bg-transparent md:shrink-0"
      onClick={(e) => {
        if (e.target === e.currentTarget) playerActions.toggleQueue(false);
      }}
    >
      <aside className="w-full max-w-sm md:w-84 h-full bg-theme-bg border-l-2 border-theme-border flex flex-col shrink-0 select-none shadow-2xl transition-all font-mono text-xs">
        <div className="h-9 px-2 border-b border-theme-border-dim bg-theme-panel flex items-center justify-between shrink-0 text-theme-accent">
          <div className="flex items-center gap-1.5 font-bold">
            <span>┌──[ {t('queue.title')} ]</span>
            <span className="text-theme-highlight">({player.queue.length})</span>
          </div>

          <div className="flex items-center gap-1">
            {player.queue.length > 0 && (
              <button
                type="button"
                onClick={() => playerActions.clearQueue()}
                className="text-[10px] px-1 bg-theme-panel text-theme-danger hover:bg-theme-danger hover:text-theme-accent-contrast font-bold border border-theme-danger transition-colors cursor-pointer"
                title={t('queue.clear')}
              >
                [CLEAR]
              </button>
            )}
            <button
              type="button"
              onClick={() => playerActions.toggleQueue(false)}
              className="text-[10px] px-1 bg-theme-card text-theme-accent hover:bg-theme-accent hover:text-theme-accent-contrast font-bold border border-theme-border-dim transition-colors cursor-pointer"
              title="Close (ESC)"
            >
              [X]─┐
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-1.5 space-y-0.5">
          {player.queue.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-4 text-theme-text-dim text-xs">
              <Disc3 className="w-8 h-8 mb-2 opacity-30 text-theme-accent" />
              &gt;&gt; {t('queue.empty')} &lt;&lt;
            </div>
          ) : (
            player.queue.map((track, index) => {
              const active = index === player.queueIndex;
              return (
                <div
                  key={`${track.id}-${index}`}
                  className={`group flex items-center justify-between px-2 py-1 text-xs border transition-colors cursor-pointer ${
                    active
                      ? 'bg-theme-accent text-theme-accent-contrast font-extrabold border-theme-accent'
                      : 'border-theme-border-subtle hover:bg-theme-active-bg hover:text-theme-text-bright text-theme-text'
                  }`}
                >
                  <div
                    onClick={() => playerActions.jumpToQueueIndex(index)}
                    className="flex items-center gap-1.5 min-w-0 flex-1"
                  >
                    <span
                      className={`text-[10px] font-mono w-5 shrink-0 ${
                        active
                          ? 'text-theme-accent-contrast font-bold'
                          : 'text-theme-text-dim group-hover:text-theme-text-bright'
                      }`}
                    >
                      {active ? '►' : `${String(index + 1).padStart(2, '0')}.`}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`font-bold truncate ${
                          active
                            ? 'text-theme-accent-contrast'
                            : 'text-theme-text group-hover:text-theme-text-bright'
                        }`}
                      >
                        {track.title}
                      </p>
                      <p
                        className={`text-[9px] truncate ${
                          active
                            ? 'text-theme-accent-contrast opacity-80'
                            : 'text-theme-accent group-hover:text-theme-text-bright group-hover:opacity-80'
                        }`}
                      >
                        {track.artistName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0 ml-1.5">
                    <span
                      className={`text-[9px] font-mono tabular-nums ${
                        active
                          ? 'text-theme-accent-contrast'
                          : 'text-theme-text-dim group-hover:text-theme-text-bright'
                      }`}
                    >
                      {formatTime(track.duration)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        playerActions.removeFromQueue(index);
                      }}
                      className={`text-xs font-bold px-1 transition-colors cursor-pointer ${
                        active
                          ? 'text-theme-accent-contrast hover:text-theme-danger'
                          : 'text-theme-text-dim hover:text-theme-danger'
                      }`}
                      title="Remove"
                    >
                      [X]
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
