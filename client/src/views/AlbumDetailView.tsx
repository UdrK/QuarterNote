import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { Album, Track } from '@quarter-note/shared';
import { fetchAlbum } from '../api/client';
import { formatTime, playerActions } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';
import { TrackRow } from '../components/TrackRow';

export function AlbumDetailView() {
  const { id: albumId = '' } = useParams();
  const navigate = useNavigate();
  useFavoritesState();
  const { t } = useI18n();

  const [album, setAlbum] = useState<Album | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);

  useEffect(() => {
    if (!albumId) return;
    fetchAlbum(albumId)
      .then((data) => {
        setAlbum(data.album);
        setTracks(data.tracks);
      })
      .catch((err) => console.error('Failed to load album:', err));
  }, [albumId]);

  function playAll() {
    if (tracks.length > 0) {
      playerActions.playTrack(tracks[0], tracks);
    }
  }

  function playShuffled() {
    if (tracks.length > 0) {
      const shuffled = [...tracks].sort(() => Math.random() - 0.5);
      playerActions.playTrack(shuffled[0], shuffled);
    }
  }

  const albumFav = album ? isFavorite('album', album.id) : false;

  return (
    <TuiWindow
      title={album ? `ALBUM: ${album.title}` : 'LOADING...'}
      badge={album ? `${tracks.length} TRACKS / ${formatTime(album.duration)}` : ''}
    >
      <div className="space-y-4 font-mono select-none">
        <div className="flex flex-wrap items-center gap-2 text-xs border-b border-theme-border-subtle pb-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim px-2 py-0.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <span>[&lt; BACK]</span>
          </button>
          <span className="hidden sm:inline text-theme-text-dim">
            &gt; CATALOG &gt; ALBUMS &gt;
          </span>
          {album && <span className="text-theme-accent font-bold truncate">[{album.title}]</span>}
        </div>

        {album ? (
          <div className="border border-theme-border-dim bg-theme-panel p-3 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-32 h-32 sm:w-36 sm:h-36 bg-theme-card border-2 border-theme-border overflow-hidden shrink-0">
              <img
                src={album.coverUrl}
                alt={album.title}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="space-y-1.5 w-full min-w-0 flex-1 text-center sm:text-left">
              <div className="text-[10px] text-theme-accent font-bold">
                ┌──[ ALBUM DETAILS ]
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-theme-text-bright truncate">
                {album.title}
              </h1>
              <p
                onClick={() => navigate(`/artists/${album.artistId}`)}
                className="text-xs font-bold text-theme-accent hover:underline cursor-pointer"
              >
                &gt; ARTIST: {album.artistName}
              </p>

              <div className="text-[11px] text-theme-text-dim space-x-2 pt-0.5">
                <span>
                  YEAR: <span className="text-theme-text font-bold">{album.year || 'N/A'}</span>
                </span>
                <span>|</span>
                <span>
                  TRACKS: <span className="text-theme-success font-bold">{tracks.length}</span>
                </span>
                <span>|</span>
                <span>DURATION: {formatTime(album.duration)}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={playAll}
                  className="bg-theme-success hover:opacity-90 text-theme-accent-contrast font-extrabold px-3 py-1 text-xs border border-theme-success transition-colors cursor-pointer"
                >
                  <span>[ ▶ PLAY ALL ]</span>
                </button>
                <button
                  type="button"
                  onClick={playShuffled}
                  className="bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim px-3 py-1 text-xs font-bold transition-colors cursor-pointer"
                >
                  <span>[ ⇄ SHUFFLE ]</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleFavorite('album', album.id)}
                  className={`px-3 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                    albumFav
                      ? 'bg-theme-danger text-theme-accent-contrast border-theme-danger'
                      : 'bg-theme-panel text-theme-text-dim border-theme-border-dim hover:border-theme-accent hover:text-theme-accent'
                  }`}
                >
                  <span>{albumFav ? t('favorites.inFavorites') : t('favorites.addFavorite')}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <TuiLoader
            banner="QN-TUI // ALBUM DETAILS"
            steps={[
              { label: 'DB: LOADING ALBUM METADATA', status: 'OK' },
              { label: 'TRACKS: READING TRACKLIST', status: 'OK' },
            ]}
            prompt="LOADING..."
          />
        )}

        <div className="space-y-2">
          <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-accent">
            <span className="truncate">┌──[ TRACKLIST ]───────────────────────────────────</span>
            <span className="text-theme-highlight shrink-0">({tracks.length} TRACKS)─┐</span>
          </div>
          <div className="border border-theme-border-dim bg-theme-surface">
            {tracks.map((track, idx) => (
              <TrackRow
                key={track.id}
                track={track}
                index={idx}
                playlistContext={tracks}
              />
            ))}
          </div>
        </div>
      </div>
    </TuiWindow>
  );
}
