import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Camera, Loader2 } from 'lucide-react';
import { TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { Album, Artist, Track } from '@quarter-note/shared';
import { fetchArtist, uploadArtistImage } from '../api/client';
import { playerActions } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';
import { TrackRow } from '../components/TrackRow';

export function ArtistDetailView() {
  const { id: artistId = '' } = useParams();
  const navigate = useNavigate();
  useFavoritesState();
  const { t } = useI18n();

  const [artist, setArtist] = useState<Artist | null>(null);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [imageTimestamp, setImageTimestamp] = useState(() => Date.now());
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!artistId) return;
    fetchArtist(artistId)
      .then((data) => {
        setArtist(data.artist);
        setAlbums(data.albums);
        setTracks(data.tracks);
      })
      .catch((err) => console.error('Failed to load artist:', err));
  }, [artistId]);

  const artistImageUrl = `/api/artists/${artistId}/image?t=${imageTimestamp}`;

  function playAll() {
    if (tracks.length > 0) {
      playerActions.playTrack(tracks[0], tracks);
    }
  }

  function handleFileSelected(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        await uploadArtistImage(artistId, base64);
        setImageTimestamp(Date.now());
      } catch (err) {
        console.error('Error uploading artist photo:', err);
        alert('Error uploading artist photo.');
      } finally {
        setIsUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    };
    reader.readAsDataURL(file);
  }

  const artistFav = artist ? isFavorite('artist', artist.id) : false;

  return (
    <TuiWindow
      title={artist ? `ARTIST: ${artist.name}` : 'LOADING...'}
      badge={artist ? `${albums.length} ALBUMS / ${tracks.length} TRACKS` : ''}
    >
      <div className="space-y-4 font-mono select-none">
        <div className="flex flex-wrap items-center gap-2 text-xs border-b border-theme-border-subtle pb-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="bg-theme-panel hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim px-2 py-0.5 text-xs font-bold transition-colors cursor-pointer shrink-0"
          >
            <span>&lt; BACK</span>
          </button>
          <span className="hidden sm:inline text-theme-text-dim">
            &gt; DIRECTORY &gt; ARTISTS &gt;
          </span>
          {artist && <span className="text-theme-accent font-bold truncate">{artist.name}</span>}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileSelected}
        />

        {artist ? (
          <div className="border border-theme-border-dim bg-theme-panel p-3 flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="relative group shrink-0">
              <div className="w-24 h-24 sm:w-28 sm:h-28 bg-theme-card border-2 border-theme-border overflow-hidden">
                <img
                  src={artistImageUrl}
                  alt={artist.name}
                  className="w-full h-full object-cover"
                />
              </div>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                type="button"
                className="hidden md:flex absolute inset-0 bg-black/80 opacity-0 group-hover:opacity-100 flex-col items-center justify-center gap-1 text-theme-accent transition-opacity cursor-pointer border-2 border-theme-accent"
                title="Change artist photo"
              >
                {isUploading ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Camera className="w-4 h-4" />
                    <span className="text-[8px] font-bold">[PHOTO]</span>
                  </>
                )}
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                type="button"
                className="md:hidden absolute bottom-1 right-1 bg-theme-bg text-theme-accent border border-theme-accent px-1.5 py-0.5 text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                title="Change artist photo"
              >
                {isUploading ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  <>
                    <Camera className="w-3 h-3" />
                    <span>[PHOTO]</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5 w-full min-w-0 flex-1 text-center sm:text-left">
              <div className="text-[10px] text-theme-accent font-bold">
                ┌──[ ARTIST DETAILS ]
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-theme-text-bright truncate">
                {artist.name}
              </h1>
              <p className="text-xs text-theme-text-dim">
                DISCOGRAPHY:{' '}
                <span className="text-theme-accent font-bold">{albums.length} ALBUMS</span> |
                TRACKS: <span className="text-theme-success font-bold">{tracks.length} TRACKS</span>
              </p>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1.5">
                <button
                  type="button"
                  onClick={playAll}
                  className="bg-theme-success hover:opacity-90 text-theme-accent-contrast font-extrabold px-3 py-1 text-xs border border-theme-success transition-colors cursor-pointer"
                >
                  <span>▶ PLAY ALL</span>
                </button>

                <button
                  type="button"
                  onClick={() => void toggleFavorite('artist', artist.id)}
                  className={`px-3 py-1 text-xs font-bold border transition-colors cursor-pointer ${
                    artistFav
                      ? 'bg-theme-danger text-theme-accent-contrast border-theme-danger'
                      : 'bg-theme-panel text-theme-text-dim border-theme-border-dim hover:border-theme-accent hover:text-theme-accent'
                  }`}
                >
                  <span>{artistFav ? t('favorites.inFavorites') : t('favorites.addFavorite')}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <TuiLoader
            banner="QN-TUI // ARTIST DETAILS"
            steps={[
              { label: 'DB: LOADING ARTIST PROFILE', status: 'OK' },
              { label: 'DISCOGRAPHY: READING ALBUMS', status: 'OK' },
            ]}
            prompt="LOADING..."
          />
        )}

        {albums.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-accent">
              <span className="truncate">┌──[ AVAILABLE ALBUMS ]─────────────────────────</span>
              <span className="text-theme-highlight shrink-0">({albums.length})─┐</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
              {albums.map((alb) => {
                const albFav = isFavorite('album', alb.id);
                return (
                  <div
                    key={alb.id}
                    onClick={() => navigate(`/albums/${alb.id}`)}
                    className="group p-2 bg-theme-panel border border-theme-border-dim hover:border-theme-accent hover:bg-theme-active-bg transition-colors cursor-pointer flex flex-col justify-between"
                  >
                    <div className="space-y-1.5">
                      <div className="aspect-square bg-theme-card border border-theme-border-dim group-hover:border-theme-accent overflow-hidden">
                        <img
                          src={alb.coverUrl}
                          alt={alb.title}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-theme-text group-hover:text-theme-text-bright truncate transition-colors">
                          {alb.title}
                        </p>
                        <p className="text-[10px] text-theme-text-dim">YEAR: {alb.year || 'N/A'}</p>
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-theme-border-subtle mt-2 flex items-center justify-between text-xs">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          void toggleFavorite('album', alb.id);
                        }}
                        className={`px-1.5 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                          albFav
                            ? 'bg-theme-panel text-theme-danger border-theme-danger'
                            : 'border-theme-border-dim text-theme-text-dim hover:border-theme-danger hover:text-theme-danger'
                        }`}
                        title={albFav ? t('favorites.removeFromFavorites') : t('favorites.addFavorite')}
                      >
                        <span>{albFav ? t('favorites.shortActive') : t('favorites.shortAdd')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tracks.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-accent">
              <span className="truncate">┌──[ COMPLETE TRACKLIST ]────────────────────────</span>
              <span className="text-theme-highlight shrink-0">({tracks.length} TRACKS)─┐</span>
            </div>
            <div className="border border-theme-border-dim bg-theme-surface">
              {tracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  playlistContext={tracks}
                  showAlbum
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
