import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Disc3 } from 'lucide-react';
import { TuiInput, TuiLoader, TuiSelect, TuiWindow } from '@udrk/retro-ui';
import type { Album } from '@quarter-note/shared';
import { fetchAlbum, fetchAlbums } from '../api/client';
import { playerActions } from '../stores/player';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';

export function AlbumsView() {
  const navigate = useNavigate();
  const { t } = useI18n();
  useFavoritesState();

  const [albums, setAlbums] = useState<Album[]>([]);
  const [filterText, setFilterText] = useState('');
  const [sortBy, setSortBy] = useState<'title' | 'artist' | 'year'>('title');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAlbums()
      .then(setAlbums)
      .catch((err) => console.error('Failed to load albums:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredAlbums = useMemo(() => {
    const q = filterText.toLowerCase();
    const list = albums.filter(
      (a) =>
        a.title.toLowerCase().includes(q) || a.artistName.toLowerCase().includes(q)
    );
    list.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'artist') return a.artistName.localeCompare(b.artistName);
      if (sortBy === 'year') return (b.year || 0) - (a.year || 0);
      return 0;
    });
    return list;
  }, [albums, filterText, sortBy]);

  async function playAlbum(album: Album) {
    try {
      const { tracks } = await fetchAlbum(album.id);
      if (tracks.length > 0) {
        playerActions.playTrack(tracks[0], tracks);
      }
    } catch (err) {
      console.error('Failed to play album:', err);
    }
  }

  return (
    <TuiWindow
      title={t('albums.title')}
      badge={t('albums.badge', { count: albums.length })}
      hotkey="F3"
    >
      <div className="space-y-3 font-mono select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border-subtle pb-2">
          <div className="text-[11px] text-theme-text-dim">
            &gt; Browse album covers (Hotkey: [F3] or [2])
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TuiInput
              prompt="> FILTER:"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              onClear={() => setFilterText('')}
              type="text"
              placeholder="Title or artist..."
              wrapperClassName="flex-1 min-w-0 sm:flex-initial"
              className="sm:w-44"
            />

            <TuiSelect
              prompt="SORT:"
              value={sortBy}
              onChange={(val) => setSortBy(val)}
              options={[
                { value: 'title', label: 'TITLE' },
                { value: 'artist', label: 'ARTIST' },
                { value: 'year', label: 'YEAR' },
              ]}
            />
          </div>
        </div>

        {isLoading ? (
          <TuiLoader
            banner="QN-TUI // ALBUMS CATALOG"
            steps={[
              { label: 'DB: READING ALBUM METADATA', status: 'OK' },
              { label: 'SORT: INDEXING CATALOG', status: 'OK' },
            ]}
            prompt={t('common.loading')}
          />
        ) : filteredAlbums.length === 0 ? (
          <div className="border border-dashed border-theme-border-dim p-10 text-center text-theme-text-dim">
            <Disc3 className="w-8 h-8 mx-auto mb-2 opacity-30 text-theme-accent" />
            <p className="text-xs">&gt;&gt; NO MATCHING ALBUMS &lt;&lt;</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2.5">
            {filteredAlbums.map((album) => {
              const fav = isFavorite('album', album.id);
              return (
                <div
                  key={album.id}
                  onClick={() => navigate(`/albums/${album.id}`)}
                  className="group p-2 bg-theme-panel border border-theme-border-dim hover:border-theme-accent hover:bg-theme-card transition-colors cursor-pointer flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-accent overflow-hidden">
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        loading="lazy"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div>
                      <h3
                        className="text-xs font-bold text-theme-text truncate group-hover:text-theme-highlight transition-colors"
                        title={album.title}
                      >
                        {album.title}
                      </h3>
                      <p
                        className="text-[10px] text-theme-accent truncate mt-0.5 opacity-80"
                        title={album.artistName}
                      >
                        &gt; {album.artistName}
                      </p>
                    </div>
                  </div>

                  <div className="pt-1.5 border-t border-theme-border-subtle mt-2 flex items-center justify-between gap-1 text-xs">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void toggleFavorite('album', album.id);
                      }}
                      className={`px-1.5 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                        fav
                          ? 'bg-theme-panel text-theme-danger border-theme-danger'
                          : 'border-theme-border-dim text-theme-text-dim hover:border-theme-danger hover:text-theme-danger'
                      }`}
                      title={fav ? t('favorites.removeFromFavorites') : t('favorites.addFavorite')}
                    >
                      <span>{fav ? t('favorites.shortActive') : t('favorites.shortAdd')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        void playAlbum(album);
                      }}
                      className="bg-theme-highlight text-black font-extrabold px-1.5 py-0.5 text-[10px] border border-theme-highlight hover:opacity-90 transition-opacity cursor-pointer"
                      title={t('favorites.playAlbum')}
                    >
                      <span>▶ PLAY</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
