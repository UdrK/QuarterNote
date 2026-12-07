import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { TuiLoader, TuiWindow } from '@udrk/retro-ui';
import type { SearchResponse } from '@quarter-note/shared';
import { searchLibrary } from '../api/client';
import { TrackRow } from '../components/TrackRow';
import { useI18n } from '../i18n';

export function SearchView() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { t } = useI18n();

  const query = searchParams.get('q') || '';
  const [results, setResults] = useState<SearchResponse>({
    artists: [],
    albums: [],
    tracks: [],
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!query.trim()) {
      setResults({ artists: [], albums: [], tracks: [] });
      return;
    }
    setIsLoading(true);
    searchLibrary(query)
      .then(setResults)
      .catch((err) => console.error('Search error:', err))
      .finally(() => setIsLoading(false));
  }, [query]);

  const totalResults =
    results.artists.length + results.albums.length + results.tracks.length;

  return (
    <TuiWindow title={t('search.title')} badge={`${totalResults} MATCHES`}>
      <div className="space-y-4 font-mono select-none">
        <div className="border-b border-theme-border-subtle pb-2 text-xs">
          <span className="text-theme-text-dim">&gt; Search query: </span>
          <span className="text-theme-highlight font-bold">&quot;{query}&quot;</span>
        </div>

        {isLoading ? (
          <TuiLoader
            banner="QN-TUI // INSTANT SEARCH"
            steps={[
              { label: 'INDEX: SCANNING ARTISTS & ALBUMS', status: 'OK' },
              { label: 'TRACKS: MATCHING QUERY', status: 'OK' },
            ]}
            prompt={t('common.loading')}
          />
        ) : totalResults === 0 && query ? (
          <div className="border border-dashed border-theme-border-dim p-10 text-center text-theme-text-dim">
            <Search className="w-8 h-8 mx-auto mb-2 opacity-30 text-theme-accent" />
            <p className="text-xs">&gt;&gt; {t('search.noResults', { query })} &lt;&lt;</p>
          </div>
        ) : null}

        {results.artists.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-accent">
              <span className="truncate">
                ┌──[ {t('search.artists')} ]────────────────────
              </span>
              <span className="text-theme-highlight shrink-0">({results.artists.length})─┐</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {results.artists.map((artist) => (
                <div
                  key={artist.id}
                  onClick={() => navigate(`/artists/${artist.id}`)}
                  className="flex items-center gap-2 p-1.5 bg-theme-panel border border-theme-border-dim hover:border-theme-accent hover:bg-theme-card cursor-pointer group transition-colors"
                >
                  <div className="w-8 h-8 bg-theme-bg border border-theme-border-dim shrink-0 overflow-hidden">
                    <img
                      src={`/api/artists/${artist.id}/image`}
                      alt={artist.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-theme-text truncate group-hover:text-theme-highlight transition-colors">
                      {artist.name}
                    </p>
                    <p className="text-[9px] text-theme-text-dim">
                      {t('favorites.albumsCount', { count: artist.albumCount })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {results.albums.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-highlight">
              <span className="truncate">
                ┌──[ {t('search.albums')} ]──────────────────────
              </span>
              <span className="text-theme-highlight shrink-0">({results.albums.length})─┐</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
              {results.albums.map((album) => (
                <div
                  key={album.id}
                  onClick={() => navigate(`/albums/${album.id}`)}
                  className="p-1.5 bg-theme-panel border border-theme-border-dim hover:border-theme-highlight hover:bg-theme-card cursor-pointer group transition-colors"
                >
                  <div className="aspect-square bg-theme-bg border border-theme-border-dim mb-1 overflow-hidden">
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-xs font-bold text-theme-text truncate group-hover:text-theme-highlight transition-colors">
                    {album.title}
                  </p>
                  <p className="text-[9px] text-theme-accent truncate opacity-80">
                    &gt; {album.artistName}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {results.tracks.length > 0 && (
          <div className="space-y-2">
            <div className="border-b border-theme-border-subtle pb-1 flex items-center justify-between gap-2 text-xs font-bold text-theme-success">
              <span className="truncate">
                ┌──[ {t('search.tracks')} ]─────────────────────
              </span>
              <span className="text-theme-highlight shrink-0">({results.tracks.length})─┐</span>
            </div>
            <div className="border border-theme-border-dim bg-theme-panel">
              {results.tracks.map((track, idx) => (
                <TrackRow
                  key={track.id}
                  track={track}
                  index={idx}
                  playlistContext={results.tracks}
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
