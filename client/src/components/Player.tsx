import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Disc3 } from 'lucide-react';
import type { PlaybackRate } from '@quarter-note/shared';
import {
  formatTime,
  getEqSpectrumString,
  playerActions,
  usePlayerState,
} from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';

const SPEED_PRESETS: PlaybackRate[] = [0.5, 0.75, 0.85, 1.0, 1.15, 1.25, 1.5, 2.0];
const EQ_BARS = [
  '▁▂▃▅▆▇█▇▆▅▃▂',
  '▂▃▅▆▇█▇▆▅▃▂▁',
  '▃▅▆▇█▇▆▅▃▂▁▂',
  '▅▆▇█▇▆▅▃▂▁▂▃',
  '▆▇█▇▆▅▃▂▁▂▃▅',
  '▇█▇▆▅▃▂▁▂▃▅▆',
  '█▇▆▅▃▂▁▂▃▅▆▇',
];
const BAR_LEVELS: Record<string, number> = {
  '▁': 14,
  '▂': 26,
  '▃': 38,
  '▄': 50,
  '▅': 63,
  '▆': 75,
  '▇': 88,
  '█': 100,
};

export function Player() {
  const navigate = useNavigate();
  const { t } = useI18n();
  const player = usePlayerState();
  useFavoritesState();

  const [isSpeedMenuOpen, setIsSpeedMenuOpen] = useState(false);
  const [showAsciiArt, setShowAsciiArt] = useState(false);
  const [eqFrame, setEqFrame] = useState(0);
  const [eqDisplay, setEqDisplay] = useState(EQ_BARS[0]);

  useEffect(() => {
    if (!player.isPlaying) return;

    let rafId: number | null = null;
    let lastUpdate = 0;
    let frame = 0;

    const tick = (now: number) => {
      const live = getEqSpectrumString();
      if (live !== null) {
        if (now - lastUpdate >= 45) {
          setEqDisplay(live);
          lastUpdate = now;
        }
      } else if (now - lastUpdate >= 140) {
        frame = (frame + 1) % EQ_BARS.length;
        setEqFrame(frame);
        setEqDisplay(EQ_BARS[frame]);
        lastUpdate = now;
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [player.isPlaying]);

  function navigateToAlbum() {
    if (player.currentTrack?.albumId) {
      navigate(`/albums/${player.currentTrack.albumId}`);
    }
  }

  const total = player.duration || 1;
  const current = player.currentTime || 0;
  const barLength = 26;
  const filled = Math.min(barLength, Math.max(0, Math.round((current / total) * barLength)));
  const asciiBar = '█'.repeat(filled) + '░'.repeat(barLength - filled);
  const currentTrackFav = player.currentTrack
    ? isFavorite('track', player.currentTrack.id)
    : false;

  return (
    <footer className="bg-theme-bg border-t-2 border-theme-border px-2 sm:px-3 py-1.5 shrink-0 select-none z-30 font-mono text-xs">
      <div className="flex items-center justify-between text-[10px] text-theme-text-dim pb-1 border-b border-theme-border-subtle mb-1.5 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="text-theme-accent font-extrabold truncate">
            {t('player.consoleTitle')}
          </span>
          {player.isPlaying ? (
            <span className="hidden sm:inline-flex items-center gap-1 text-theme-success font-bold shrink-0">
              <span>[EQ:</span>
              <span className="inline-flex items-end h-[10px]" aria-hidden="true">
                {Array.from(eqDisplay).map((ch, i) => (
                  <span
                    key={i}
                    className="w-[4px] bg-current transition-[height] duration-75"
                    style={{ height: `${BAR_LEVELS[ch] ?? 14}%` }}
                  />
                ))}
              </span>
              <span>]</span>
            </span>
          ) : (
            <span className="hidden sm:inline text-theme-text-dim shrink-0">
              {t('player.paused')}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAsciiArt((v) => !v)}
            className="text-[9px] px-1 bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim transition-colors cursor-pointer"
          >
            [{showAsciiArt ? 'COVER: PHOTO' : 'COVER: ASCII'}]
          </button>
          <span className="hidden sm:inline text-theme-text-dim">──┐</span>
        </div>
      </div>

      <div className="grid grid-cols-[1fr_auto] md:flex md:items-center md:justify-between gap-2 md:gap-3">
        <div className="col-span-1 order-1 flex items-center gap-2 md:gap-2.5 min-w-0 md:w-1/4 md:min-w-[220px]">
          <div
            onClick={navigateToAlbum}
            className="w-10 h-10 md:w-12 md:h-12 bg-theme-card border border-theme-border shrink-0 overflow-hidden cursor-pointer relative"
          >
            {showAsciiArt ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-[7px] text-theme-success font-bold leading-none bg-theme-panel">
                <span>.-----.</span>
                <span>|{player.isPlaying && eqFrame % 2 === 0 ? '(o) (o)' : '(O) (O)'}|</span>
                <span>`====='</span>
              </div>
            ) : player.currentTrack ? (
              <img
                src={`/api/cover/${player.currentTrack.albumId}`}
                alt={player.currentTrack.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-theme-text-dim">
                <Disc3 className="w-6 h-6" />
              </div>
            )}
          </div>

          {player.currentTrack ? (
            <>
              <div className="min-w-0 pr-1 flex-1">
                <div className="flex items-center gap-1">
                  <span className="text-theme-success text-[10px]">
                    {player.isPlaying ? '▶' : '❚❚'}
                  </span>
                  <p
                    className="text-xs font-bold text-theme-highlight truncate"
                    title={player.currentTrack.title}
                  >
                    {player.currentTrack.title}
                  </p>
                </div>
                <p
                  onClick={navigateToAlbum}
                  className="text-[10px] text-theme-accent truncate hover:underline cursor-pointer"
                  title={player.currentTrack.artistName}
                >
                  &gt; {player.currentTrack.artistName}
                </p>
              </div>

              <button
                type="button"
                onClick={() => void toggleFavorite('track', player.currentTrack!.id)}
                className={`px-1.5 py-1 md:px-1.5 md:py-0.5 text-[10px] font-bold border hover:border-theme-danger shrink-0 transition-colors cursor-pointer ${
                  currentTrackFav
                    ? 'bg-theme-panel text-theme-danger border-theme-danger'
                    : 'border-theme-border-dim text-theme-text-dim hover:text-theme-danger'
                }`}
                title={
                  currentTrackFav ? t('favorites.removeFromFavorites') : t('favorites.addFavorite')
                }
              >
                <span>{currentTrackFav ? t('favorites.shortActive') : t('favorites.shortAdd')}</span>
              </button>
            </>
          ) : (
            <div className="min-w-0">
              <p className="text-[10px] text-theme-text-dim truncate">
                &gt; {t('player.noTrack').toUpperCase()}
              </p>
            </div>
          )}
        </div>

        <div className="col-span-2 order-3 md:order-2 flex flex-col items-center gap-1.5 md:gap-1 w-full md:w-2/4 md:max-w-xl">
          <div className="flex items-center justify-center gap-1 sm:gap-1.5 text-xs w-full">
            <button
              type="button"
              onClick={() => playerActions.toggleShuffle()}
              className={`px-1.5 py-1 md:py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                player.shuffle
                  ? 'bg-theme-highlight text-black border-theme-highlight'
                  : 'text-theme-text-dim border-theme-border-dim hover:border-theme-accent'
              }`}
              title="Shuffle playback"
            >
              <span className="sm:hidden">[⇄]</span>
              <span className="hidden sm:inline">[⇄ {t('player.shuffle')}]</span>
            </button>

            <button
              type="button"
              onClick={() => playerActions.prev()}
              className="px-2.5 sm:px-2 py-1 md:py-0.5 text-[11px] font-bold bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim transition-colors cursor-pointer"
              title="Previous (P)"
            >
              <span>[&lt;&lt;]</span>
            </button>

            <button
              type="button"
              onClick={() => playerActions.togglePlay()}
              className={`px-3 sm:px-4 py-1 md:py-0.5 text-xs font-extrabold border-2 transition-all cursor-pointer ${
                player.isPlaying
                  ? 'bg-theme-highlight text-black border-theme-highlight'
                  : 'bg-theme-success text-theme-accent-contrast border-theme-success'
              }`}
              title={player.isPlaying ? 'Pause (Space)' : 'Play (Space)'}
            >
              {player.isPlaying ? <span>[ ❚❚ PAUSE ]</span> : <span>[ ▶ PLAY ]</span>}
            </button>

            <button
              type="button"
              onClick={() => playerActions.next()}
              className="px-2.5 sm:px-2 py-1 md:py-0.5 text-[11px] font-bold bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim transition-colors cursor-pointer"
              title="Next (N)"
            >
              <span>[&gt;&gt;]</span>
            </button>

            <button
              type="button"
              onClick={() => playerActions.toggleRepeat()}
              className={`px-1.5 py-1 md:py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                player.repeatMode !== 'off'
                  ? 'bg-theme-highlight text-black border-theme-highlight'
                  : 'text-theme-text-dim border-theme-border-dim hover:border-theme-accent'
              }`}
              title={`Repeat: ${player.repeatMode}`}
            >
              <span className="sm:hidden">
                [↻{player.repeatMode === 'one' ? '1' : player.repeatMode === 'all' ? 'A' : ''}]
              </span>
              <span className="hidden sm:inline">[↻ {player.repeatMode.toUpperCase()}]</span>
            </button>
          </div>

          <div className="flex items-center gap-2 w-full">
            <span className="text-[10px] font-bold text-theme-highlight w-9 sm:w-10 text-right tabular-nums shrink-0">
              {formatTime(player.currentTime)}
            </span>

            <div className="flex-1 flex flex-col items-center min-w-0">
              <input
                type="range"
                min={0}
                max={player.duration || 100}
                value={player.currentTime}
                onChange={(e) => playerActions.seek(parseFloat(e.target.value))}
                className="w-full h-1.5 cursor-pointer"
              />
              <div className="hidden md:flex w-full justify-between text-[8px] text-theme-accent opacity-70 font-mono tracking-tighter mt-0.5">
                <span>[{asciiBar}]</span>
                <span className="text-theme-text-dim">
                  {Math.round((current / total) * 100)}%
                </span>
              </div>
            </div>

            <span className="text-[10px] text-theme-text-dim w-9 sm:w-10 text-left tabular-nums shrink-0">
              {formatTime(player.duration)}
            </span>
          </div>
        </div>

        <div className="col-span-1 order-2 md:order-3 flex items-center justify-end gap-1.5 md:gap-2 md:w-1/4 md:min-w-[220px] relative">
          <div className="relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsSpeedMenuOpen((v) => !v);
              }}
              className={`px-1.5 py-1 md:py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                player.playbackRate !== 1.0
                  ? 'bg-theme-highlight text-black border-theme-highlight'
                  : 'text-theme-text border-theme-border-dim hover:border-theme-accent'
              }`}
              title="Playback speed"
            >
              <span>[{player.playbackRate}x]</span>
            </button>

            {isSpeedMenuOpen && (
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-10 right-0 w-44 bg-theme-bg border-2 border-theme-border p-2 z-50 text-xs space-y-1.5 select-none shadow-[0_0_20px_rgba(0,0,0,0.5)]"
              >
                <div className="flex items-center justify-between pb-1 border-b border-theme-border-dim text-[10px] text-theme-accent font-bold">
                  <span>┌──[ {t('player.speed')} ]</span>
                  <button
                    type="button"
                    onClick={() => setIsSpeedMenuOpen(false)}
                    className="text-theme-text-dim hover:text-theme-danger"
                  >
                    [X]─┐
                  </button>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {SPEED_PRESETS.map((speed) => (
                    <button
                      key={speed}
                      type="button"
                      onClick={() => {
                        playerActions.setRate(speed);
                        setIsSpeedMenuOpen(false);
                      }}
                      className={`py-1 text-[10px] font-bold border transition-colors cursor-pointer ${
                        player.playbackRate === speed
                          ? 'bg-theme-highlight text-black border-theme-highlight'
                          : 'bg-theme-panel text-theme-accent border-theme-border-dim hover:border-theme-accent'
                      }`}
                    >
                      {speed}x
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-1 border border-theme-border-dim px-1.5 py-0.5 bg-theme-bg">
            <span className="text-[9px] text-theme-accent font-bold">{t('player.volume')}:</span>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={player.volume}
              onChange={(e) => playerActions.setVolume(parseFloat(e.target.value))}
              className="w-14 h-1 cursor-pointer"
              title="Volume"
            />
            <span className="text-[9px] text-theme-highlight tabular-nums w-6 text-right">
              {Math.round(player.volume * 100)}%
            </span>
          </div>

          <button
            type="button"
            onClick={() => playerActions.toggleQueue()}
            className={`px-1.5 py-1 md:py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
              player.isQueueOpen
                ? 'bg-theme-accent text-theme-accent-contrast border-theme-accent'
                : 'text-theme-text border-theme-border-dim hover:border-theme-accent'
            }`}
            title="Show / Hide queue (Q)"
          >
            <span>[Q: {player.queue.length}]</span>
          </button>
        </div>
      </div>
    </footer>
  );
}
