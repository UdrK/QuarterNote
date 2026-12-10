import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Loader2 } from 'lucide-react';
import { TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { Playlist, PlaylistTrack } from '@quarter-note/shared';
import {
  deletePlaylist,
  fetchPlaylist,
  removeTrackFromPlaylist,
  uploadPlaylistImage,
} from '../api/client';
import { formatTime, playerActions } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';
import { TrackRow } from '../components/TrackRow';

export function PlaylistDetailView() {
  const { id: playlistId = '' } = useParams();
  const navigate = useNavigate();
  useFavoritesState();
  const { t } = useI18n();

  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [playlistTracks, setPlaylistTracks] = useState<PlaylistTrack[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [imageTimestamp, setImageTimestamp] = useState(() => Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!playlistId) return;
    fetchPlaylist(playlistId)
      .then((data) => {
        setPlaylist(data.playlist);
        setPlaylistTracks(data.tracks);
      })
      .catch((err) => console.error('Failed to load playlist:', err));
  }, [playlistId]);

  const rawTracks = useMemo(() => playlistTracks.map((pt) => pt.track), [playlistTracks]);
  const playlistCoverUrl = `/api/playlists/${playlistId}/cover?t=${imageTimestamp}`;

  function playAll() {
    if (rawTracks.length > 0) playerActions.playTrack(rawTracks[0], rawTracks);
  }

  function playShuffled() {
    if (rawTracks.length > 0) {
      const shuffled = [...rawTracks].sort(() => Math.random() - 0.5);
      playerActions.playTrack(shuffled[0], shuffled);
    }
  }

  async function handleRemove(ptId: string) {
    try {
      await removeTrackFromPlaylist(playlistId, ptId);
      setPlaylistTracks((prev) => prev.filter((pt) => pt.id !== ptId));
    } catch (err) {
      console.error('Failed to remove track:', err);
    }
  }

  async function handleDelete() {
    if (!confirm('Permanently delete this playlist?')) return;
    try {
      await deletePlaylist(playlistId);
      navigate('/playlists');
    } catch (err) {
      console.error('Failed to delete playlist:', err);
    }
  }

  function handleFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        await uploadPlaylistImage(playlistId, reader.result as string);
        setImageTimestamp(Date.now());
      } catch (err) {
        console.error('Error uploading playlist photo:', err);
        alert('Error uploading playlist cover.');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  }

  const plFav = playlist ? isFavorite('playlist', playlist.id) : false;

  return (
    <TuiWindow
      title={playlist ? `PLAYLIST: ${playlist.name}` : 'LOADING...'}
      badge={
        playlist ? `${playlistTracks.length} TRACKS / ${formatTime(playlist.totalDuration)}` : ''
      }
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
            &gt; COLLECTIONS &gt; PLAYLISTS &gt;
          </span>
          {playlist && (
            <span className="text-theme-accent font-bold truncate">[{playlist.name}]</span>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelected}
        />

        {playlist ? (
          <div className="border border-theme-border-dim bg-theme-panel p-3 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="relative group shrink-0">
              <div className="w-28 h-28 sm:w-32 sm:h-32 bg-theme-card border-2 border-theme-border overflow-hidden">
                <img
                  src={playlistCoverUrl}
                  alt={playlist.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                type="button"
                className="hidden md:flex absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex-col items-center justify-center gap-1 text-theme-accent transition-opacity cursor-pointer border-2 border-theme-accent"
                title="Change playlist cover"
              >
                {isUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span className="text-[8px] font-bold">[COVER]</span>
                  </>
                )}
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                type="button"
                className="md:hidden absolute bottom-1 right-1 bg-theme-bg text-theme-accent border border-theme-accent px-1.5 py-0.5 text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                title="Change playlist cover"
              >
                {isUploading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <Camera className="w-3 h-3" />
                    <span>[COVER]</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5 w-full min-w-0 flex-1 text-center sm:text-left">
              <div className="text-[10px] text-theme-accent font-bold">
                ┌──[ PLAYLIST DETAILS ]
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-theme-text-bright truncate">
                {playlist.name}
              </h1>
              <div className="text-[11px] text-theme-text-dim space-x-2">
                <span>
                  TRACKS:{' '}
                  <span className="text-theme-success font-bold">{playlistTracks.length}</span>
                </span>
                <span>|</span>
                <span>TOTAL DURATION: {formatTime(playlist.totalDuration)}</span>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={playAll}
                  disabled={rawTracks.length === 0}
                  className="bg-theme-success hover:opacity-90 text-theme-accent-contrast font-extrabold px-3 py-1 text-xs border border-theme-success transition-colors cursor-pointer disabled:opacity-40"
                >
                  <span>[ ▶ PLAY ]</span>
                </button>
                <button
                  type="button"
                  onClick={playShuffled}
                  disabled={rawTracks.length === 0}
                  className="bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim px-3 py-1 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
                >
                  <span>[ ⇄ SHUFFLE ]</span>
                </button>
                <button
                  type="button"
                  onClick={() => void toggleFavorite('playlist', playlist.id)}
                  className={`px-3 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                    plFav
                      ? 'bg-theme-danger text-theme-accent-contrast border-theme-danger'
                      : 'bg-theme-panel text-theme-text-dim border-theme-border-dim hover:border-theme-danger hover:text-theme-danger'
                  }`}
                >
                  <span>{plFav ? t('favorites.inFavorites') : t('favorites.addFavorite')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  className="bg-theme-panel hover:bg-theme-danger hover:text-theme-accent-contrast text-theme-danger px-3 py-1 text-xs font-bold border border-theme-danger transition-colors cursor-pointer"
                  title="Delete playlist"
                >
                  <span>{t('common.delete')}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <TuiLoader
            banner="QN-TUI // PLAYLIST DETAILS"
            steps={[
              { label: 'DB: LOADING PLAYLIST METADATA', status: 'OK' },
              { label: 'TRACKS: READING SEQUENCE', status: 'OK' },
            ]}
            prompt="LOADING..."
          />
        )}

        {playlistTracks.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-accent">
              <span className="truncate">┌──[ INCLUDED TRACKS ]───────────────────────────</span>
              <span className="text-theme-highlight shrink-0">({playlistTracks.length})─┐</span>
            </div>
            <div className="border border-theme-border-dim bg-theme-surface">
              {playlistTracks.map((pt, idx) => (
                <div
                  key={pt.id}
                  className="flex items-center justify-between border-b border-theme-border-subtle hover:bg-theme-active-bg group"
                >
                  <div className="flex-1 min-w-0">
                    <TrackRow
                      track={pt.track}
                      index={idx}
                      playlistContext={rawTracks}
                      showAlbum
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRemove(pt.id)}
                    className="text-theme-text-dim hover:text-theme-danger text-xs font-bold px-2 py-1 mr-1 cursor-pointer group-hover:text-theme-text-bright group-hover:opacity-70"
                    title="Remove from playlist"
                  >
                    [X]
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
