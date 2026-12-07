import { useEffect, useState, type FormEvent } from 'react';
import { TuiButton } from '@udrk/retro-ui';
import type { Playlist, Track } from '@quarter-note/shared';
import { addTracksToPlaylist, createPlaylist, fetchPlaylists } from '../api/client';

export interface AddToPlaylistModalProps {
  track: Track;
  onClose: () => void;
}

export function AddToPlaylistModal({ track, onClose }: AddToPlaylistModalProps) {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [addedTo, setAddedTo] = useState<string | null>(null);

  useEffect(() => {
    fetchPlaylists()
      .then(setPlaylists)
      .catch((err) => console.error('Failed to load playlists:', err));
  }, []);

  async function handleAddTo(playlistId: string) {
    try {
      await addTracksToPlaylist(playlistId, [track.id]);
      setAddedTo(playlistId);
      setTimeout(onClose, 600);
    } catch (err) {
      console.error('Failed to add track to playlist:', err);
    }
  }

  async function handleCreateAndAdd(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      setIsCreating(true);
      const pl = await createPlaylist(newName.trim());
      await addTracksToPlaylist(pl.id, [track.id]);
      setAddedTo(pl.id);
      setTimeout(onClose, 600);
    } catch (err) {
      console.error('Failed to create playlist:', err);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 font-mono"
      onClick={(e) => {
        e.stopPropagation();
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-theme-panel border-2 border-theme-border w-full max-w-sm shadow-2xl overflow-hidden select-none">
        <div className="px-4 py-2 border-b border-theme-border-dim bg-theme-header-bg flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold text-theme-header-fg">■ [ ADD TO PLAYLIST ]</h3>
            <p className="text-[10px] text-theme-header-fg opacity-80 truncate max-w-[240px]">
              &gt; {track.title}
            </p>
          </div>
          <TuiButton
            type="button"
            variant="ghost"
            onClick={onClose}
            className="py-0.5 px-1.5 text-xs"
          >
            [X]
          </TuiButton>
        </div>

        <div className="p-3 border-b border-theme-border-subtle bg-theme-surface">
          <form onSubmit={handleCreateAndAdd} className="flex items-center gap-2">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              type="text"
              placeholder="New playlist name..."
              className="flex-1 bg-theme-bg text-xs text-theme-highlight px-2.5 py-1.5 border border-theme-border-dim focus:outline-none focus:border-theme-accent"
            />
            <TuiButton
              type="submit"
              variant="accent"
              disabled={!newName.trim() || isCreating}
              className="py-1.5 px-3 text-xs"
            >
              [+ CREATE]
            </TuiButton>
          </form>
        </div>

        <div className="max-h-60 overflow-y-auto p-2 space-y-1 bg-theme-surface">
          {playlists.length === 0 ? (
            <div className="text-center py-6 text-xs text-theme-text-dim italic">
              No playlists created.
            </div>
          ) : (
            playlists.map((pl) => (
              <button
                key={pl.id}
                type="button"
                onClick={() => void handleAddTo(pl.id)}
                className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-theme-text border border-theme-border-subtle hover:bg-theme-active-bg hover:border-theme-accent hover:text-theme-text-bright transition-colors group cursor-pointer"
              >
                <span className="truncate">&gt; {pl.name}</span>
                {addedTo === pl.id ? (
                  <span className="text-theme-success font-bold">[✓ ADDED]</span>
                ) : (
                  <span className="text-[10px] text-theme-text-dim group-hover:text-theme-text-bright group-hover:opacity-80">
                    [{pl.trackCount} tracks]
                  </span>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
