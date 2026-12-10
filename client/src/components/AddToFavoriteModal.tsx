import { useEffect, useState, type FormEvent } from 'react';
import { TuiBadge, TuiButton } from '@udrk/retro-ui';
import {
  clearPendingAdd,
  createDivider,
  loadFavorites,
  toggleFavorite,
  useFavoritesState,
} from '../stores/favorites';
import { useI18n } from '../i18n';

export function AddToFavoriteModal() {
  const favorites = useFavoritesState();
  const { t } = useI18n();

  const [newName, setNewName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [addedTo, setAddedTo] = useState<string | null>(null);

  useEffect(() => {
    if (favorites.pendingAdd) {
      setNewName('');
      setAddedTo(null);
      if (favorites.containers.length === 0 && !favorites.isLoading) {
        void loadFavorites();
      }
    }
  }, [favorites.pendingAdd, favorites.containers.length, favorites.isLoading]);

  if (!favorites.pendingAdd) return null;
  const pending = favorites.pendingAdd;

  async function handleAddTo(containerId: string) {
    if (addedTo) return;
    try {
      await toggleFavorite(pending.type, pending.id, containerId);
      setAddedTo(containerId);
      setTimeout(() => clearPendingAdd(), 400);
    } catch (err) {
      console.error('Failed to add favorite to category:', err);
    }
  }

  async function handleCreateAndAdd(e: FormEvent) {
    e.preventDefault();
    if (!newName.trim() || isCreating) return;
    try {
      setIsCreating(true);
      const container = await createDivider(newName.trim());
      await toggleFavorite(pending.type, pending.id, container.id);
      setAddedTo(container.id);
      setTimeout(() => clearPendingAdd(), 400);
    } catch (err) {
      console.error('Failed to create favorite category:', err);
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <div
      className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 font-mono"
      onClick={(e) => {
        if (e.target === e.currentTarget) clearPendingAdd();
      }}
    >
      <div className="bg-theme-panel border-2 border-theme-border w-full max-w-sm shadow-2xl overflow-hidden select-none">
        <div className="px-4 py-2 border-b border-theme-border-dim bg-theme-header-bg flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-bold text-theme-header-fg">
              ■ [ {t('favorites.addToTitle')} ]
            </h3>
            <p className="text-[10px] text-theme-header-fg opacity-80 truncate">
              &gt; {t('favorites.selectCategory')}
            </p>
          </div>
          <TuiButton
            type="button"
            variant="ghost"
            onClick={clearPendingAdd}
            className="py-0.5 px-1.5 text-xs shrink-0"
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
              placeholder={t('favorites.newCategoryPlaceholder')}
              className="flex-1 min-w-0 bg-theme-bg text-xs text-theme-highlight px-2.5 py-1.5 border border-theme-border-dim focus:outline-none focus:border-theme-accent"
            />
            <TuiButton
              type="submit"
              variant="accent"
              disabled={!newName.trim() || isCreating}
              className="py-1.5 px-3 text-xs shrink-0"
            >
              {t('favorites.createBtn')}
            </TuiButton>
          </form>
        </div>

        <div className="max-h-60 overflow-y-auto p-2 space-y-1 bg-theme-surface">
          {favorites.isLoading ? (
            <div className="text-center py-6 text-xs text-theme-text-dim">
              {t('common.loading')}
            </div>
          ) : favorites.containers.length === 0 ? (
            <div className="text-center py-6 text-xs text-theme-text-dim italic">
              {t('favorites.noCategories')}
            </div>
          ) : (
            favorites.containers.map((container) => (
              <button
                key={container.id}
                type="button"
                onClick={() => void handleAddTo(container.id)}
                className="w-full flex items-center justify-between px-2.5 py-2 text-xs text-theme-text border border-theme-border-subtle hover:bg-theme-active-bg hover:border-theme-accent hover:text-theme-text-bright transition-colors group cursor-pointer"
              >
                <span className="font-bold uppercase truncate">&gt; {container.title}</span>
                {addedTo === container.id ? (
                  <TuiBadge variant="success" className="shrink-0 ml-2">
                    {t('favorites.added')}
                  </TuiBadge>
                ) : (
                  <span className="text-[10px] text-theme-text-dim group-hover:text-theme-text-bright group-hover:opacity-80 shrink-0 ml-2">
                    [{container.items.length}]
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
