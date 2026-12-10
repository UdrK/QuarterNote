import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users } from 'lucide-react';
import { TuiInput, TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { Artist } from '@quarter-note/shared';
import { fetchArtists } from '../api/client';
import { isFavorite, toggleFavorite, useFavoritesState } from '../stores/favorites';
import { useI18n } from '../i18n';

export function ArtistsView() {
  const navigate = useNavigate();
  const { t } = useI18n();
  useFavoritesState();

  const [artists, setArtists] = useState<Artist[]>([]);
  const [filterText, setFilterText] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchArtists()
      .then(setArtists)
      .catch((err) => console.error('Failed to load artists:', err))
      .finally(() => setIsLoading(false));
  }, []);

  const filteredArtists = useMemo(
    () =>
      artists.filter((a) =>
        a.name.toLowerCase().includes(filterText.toLowerCase())
      ),
    [artists, filterText]
  );

  async function handleToggleFavorite(e: MouseEvent, artistId: string) {
    e.stopPropagation();
    try {
      await toggleFavorite('artist', artistId);
    } catch (err) {
      console.error('Failed to toggle favorite:', err);
    }
  }

  return (
    <TuiWindow
      title={t('artists.title')}
      badge={t('artists.badge', { count: artists.length })}
      hotkey="F2"
    >
      <div className="space-y-3 font-mono select-none">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-theme-border-subtle pb-2">
          <div className="text-[11px] text-theme-text-dim">
            &gt; Select an artist to browse their discography (Hotkey: [F2] or [1])
          </div>

          <TuiInput
            prompt="> FILTER:"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            onClear={() => setFilterText('')}
            type="text"
            placeholder="Artist name..."
            className="sm:w-48"
          />
        </div>

        {isLoading ? (
          <TuiLoader
            banner="QN-TUI // ARTISTS DIRECTORY"
            steps={[
              { label: 'DB: QUERYING INDEXED ARTISTS', status: 'OK' },
              { label: 'CACHE: PREPARING COVER ART', status: 'OK' },
            ]}
            prompt={t('common.loading')}
          />
        ) : filteredArtists.length === 0 ? (
          <div className="border border-dashed border-theme-border-dim p-10 text-center text-theme-text-dim">
            <Users className="w-8 h-8 mx-auto mb-2 opacity-30 text-theme-accent" />
            <p className="text-xs">&gt;&gt; NO MATCHING ARTISTS &lt;&lt;</p>
          </div>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] gap-2.5">
            {filteredArtists.map((artist) => {
              const fav = isFavorite('artist', artist.id);
              return (
                <div
                  key={artist.id}
                  onClick={() => navigate(`/artists/${artist.id}`)}
                  className="min-w-0 overflow-hidden flex flex-col justify-between p-2.5 border border-theme-border-dim bg-theme-panel hover:border-theme-accent hover:bg-theme-card transition-colors cursor-pointer group"
                >
                  <div className="flex flex-col items-center text-center w-full">
                    <div className="w-full max-w-24 aspect-square bg-theme-bg border border-theme-border-dim group-hover:border-theme-accent overflow-hidden mb-2 relative">
                      <img
                        src={artist.imageUrl || `/api/artists/${artist.id}/image`}
                        alt={artist.name}
                        className="w-full h-full object-cover"
                        loading="lazy"
                      />
                      <div className="absolute bottom-0 right-0 bg-theme-bg text-[7px] text-theme-accent px-0.5 border-t border-l border-theme-border-dim">
                        IMG
                      </div>
                    </div>

                    <h3
                      className="text-xs font-bold text-theme-text group-hover:text-theme-highlight truncate w-full transition-colors"
                      title={artist.name}
                    >
                      {artist.name}
                    </h3>
                    <p className="text-[10px] text-theme-accent opacity-80 mt-0.5">
                      {t('favorites.albumsCount', { count: artist.albumCount })}
                    </p>
                  </div>

                  <div className="pt-1.5 border-t border-theme-border-subtle mt-2 flex items-center justify-between text-xs">
                    <button
                      type="button"
                      onClick={(e) => void handleToggleFavorite(e, artist.id)}
                      className={`px-1.5 py-0.5 text-[10px] font-bold border transition-colors cursor-pointer ${
                        fav
                          ? 'bg-theme-panel text-theme-danger border-theme-danger'
                          : 'border-theme-border-dim text-theme-text-dim hover:border-theme-danger hover:text-theme-danger'
                      }`}
                      title={fav ? t('favorites.removeFromFavorites') : t('favorites.addFavorite')}
                    >
                      <span>{fav ? t('favorites.shortActive') : t('favorites.shortAdd')}</span>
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
