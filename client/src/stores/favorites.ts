import { useSyncExternalStore } from 'react';
import type { FavoriteContainer, FavoriteItemType } from '@quarter-note/shared';
import {
  fetchFavorites,
  fetchFavoriteIds,
  toggleFavoriteApi,
  createContainerApi,
  updateContainerApi,
  deleteContainerApi,
  reorderContainersApi,
  moveFavoriteItemApi,
} from '../api/client';

export interface FavoritesState {
  containers: FavoriteContainer[];
  favoriteArtistIds: Set<string>;
  favoriteAlbumIds: Set<string>;
  favoriteTrackIds: Set<string>;
  favoritePlaylistIds: Set<string>;
  pendingAdd: { type: FavoriteItemType; id: string } | null;
  isLoading: boolean;
  isInitialized: boolean;
}

let state: FavoritesState = {
  containers: [],
  favoriteArtistIds: new Set<string>(),
  favoriteAlbumIds: new Set<string>(),
  favoriteTrackIds: new Set<string>(),
  favoritePlaylistIds: new Set<string>(),
  pendingAdd: null,
  isLoading: false,
  isInitialized: false,
};

const listeners = new Set<() => void>();

function updateState(patch: Partial<FavoritesState>): void {
  state = { ...state, ...patch };
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getFavoritesState(): FavoritesState {
  return state;
}

export function useFavoritesState(): FavoritesState {
  return useSyncExternalStore(subscribe, getFavoritesState, getFavoritesState);
}

export function isFavorite(type: FavoriteItemType, id: string): boolean {
  if (type === 'artist') return state.favoriteArtistIds.has(id);
  if (type === 'album') return state.favoriteAlbumIds.has(id);
  if (type === 'track') return state.favoriteTrackIds.has(id);
  if (type === 'playlist') return state.favoritePlaylistIds.has(id);
  return false;
}

export function clearPendingAdd(): void {
  updateState({ pendingAdd: null });
}

export async function initFavorites(): Promise<void> {
  if (state.isInitialized) return;
  try {
    const ids = await fetchFavoriteIds();
    updateState({
      favoriteArtistIds: new Set(ids.artists),
      favoriteAlbumIds: new Set(ids.albums),
      favoriteTrackIds: new Set(ids.tracks),
      favoritePlaylistIds: new Set(ids.playlists),
      isInitialized: true,
    });
  } catch (err) {
    console.error('Failed to load favorite IDs:', err);
  }
}

export async function loadFavorites(): Promise<void> {
  updateState({ isLoading: true });
  try {
    const containers = await fetchFavorites();
    const artists = new Set<string>();
    const albums = new Set<string>();
    const tracks = new Set<string>();
    const playlists = new Set<string>();

    for (const c of containers) {
      for (const item of c.items) {
        if (item.itemType === 'artist') artists.add(item.itemId);
        else if (item.itemType === 'album') albums.add(item.itemId);
        else if (item.itemType === 'track') tracks.add(item.itemId);
        else if (item.itemType === 'playlist') playlists.add(item.itemId);
      }
    }

    updateState({
      containers,
      favoriteArtistIds: artists,
      favoriteAlbumIds: albums,
      favoriteTrackIds: tracks,
      favoritePlaylistIds: playlists,
      isInitialized: true,
    });
  } catch (err) {
    console.error('Failed to load favorite containers:', err);
  } finally {
    updateState({ isLoading: false });
  }
}

function setKeyForType(type: FavoriteItemType): keyof Pick<
  FavoritesState,
  'favoriteArtistIds' | 'favoriteAlbumIds' | 'favoriteTrackIds' | 'favoritePlaylistIds'
> {
  if (type === 'artist') return 'favoriteArtistIds';
  if (type === 'album') return 'favoriteAlbumIds';
  if (type === 'track') return 'favoriteTrackIds';
  return 'favoritePlaylistIds';
}

export async function toggleFavorite(
  type: FavoriteItemType,
  id: string,
  containerId?: string
): Promise<boolean> {
  const currentlyFavorited = isFavorite(type, id);

  if (!currentlyFavorited && !containerId) {
    updateState({ pendingAdd: { type, id } });
    if (state.containers.length === 0 && !state.isLoading) {
      void loadFavorites();
    }
    return false;
  }

  const key = setKeyForType(type);
  const nextSet = new Set(state[key]);
  if (currentlyFavorited) {
    nextSet.delete(id);
  } else {
    nextSet.add(id);
  }
  updateState({ [key]: nextSet } as Partial<FavoritesState>);

  try {
    const res = await toggleFavoriteApi(type, id, containerId);

    if (state.containers.length > 0) {
      if (!res.favorited) {
        updateState({
          containers: state.containers.map((c) => ({
            ...c,
            items: c.items.filter((item) => !(item.itemType === type && item.itemId === id)),
          })),
        });
      } else if (res.item) {
        const destExists = state.containers.some((c) => c.id === res.item?.containerId);
        if (destExists) {
          const item = res.item;
          updateState({
            containers: state.containers.map((c) =>
              c.id === item.containerId ? { ...c, items: [...c.items, item] } : c
            ),
          });
        } else {
          await loadFavorites();
        }
      }
    }

    return res.favorited;
  } catch (err) {
    const rollbackSet = new Set(state[key]);
    if (currentlyFavorited) {
      rollbackSet.add(id);
    } else {
      rollbackSet.delete(id);
    }
    updateState({ [key]: rollbackSet } as Partial<FavoritesState>);
    console.error('Failed to toggle favorite:', err);
    throw err;
  }
}

export async function createDivider(title: string): Promise<FavoriteContainer> {
  const container = await createContainerApi(title);
  updateState({ containers: [...state.containers, container] });
  return container;
}

export async function renameDivider(id: string, newTitle: string): Promise<void> {
  const updated = await updateContainerApi(id, { title: newTitle });
  updateState({
    containers: state.containers.map((c) => (c.id === id ? { ...c, title: updated.title } : c)),
  });
}

export async function deleteDivider(id: string): Promise<void> {
  await deleteContainerApi(id);
  updateState({ containers: state.containers.filter((c) => c.id !== id) });
}

export async function reorderDividers(orderedIds: string[]): Promise<void> {
  await reorderContainersApi(orderedIds);
  const sorted = [...state.containers].sort(
    (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)
  );
  updateState({ containers: sorted });
}

export async function moveItem(favoriteId: string, targetContainerId: string): Promise<void> {
  await moveFavoriteItemApi(favoriteId, targetContainerId);

  let foundItem: FavoriteContainer['items'][number] | null = null;
  const stripped = state.containers.map((c) => {
    const idx = c.items.findIndex((item) => item.id === favoriteId);
    if (idx !== -1) {
      foundItem = { ...c.items[idx], containerId: targetContainerId };
      return { ...c, items: c.items.filter((_, i) => i !== idx) };
    }
    return c;
  });

  if (foundItem) {
    const moved = foundItem;
    updateState({
      containers: stripped.map((c) =>
        c.id === targetContainerId ? { ...c, items: [...c.items, moved] } : c
      ),
    });
  }
}
