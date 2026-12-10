import { useState } from 'react';
import { TuiButton } from '@udrk/retro-ui';
import { useI18n } from '../../i18n';

export interface FavoriteDividerModalProps {
  open: boolean;
  onCreate: (title: string) => void;
  onClose: () => void;
}

export function FavoriteDividerModal({ open, onCreate, onClose }: FavoriteDividerModalProps) {
  const { t } = useI18n();
  const [newDividerTitle, setNewDividerTitle] = useState('');

  if (!open) return null;

  function handleSave() {
    if (!newDividerTitle.trim()) return;
    onCreate(newDividerTitle.trim());
    setNewDividerTitle('');
  }

  function handleCancel() {
    setNewDividerTitle('');
    onClose();
  }

  return (
    <div className="p-2.5 border-2 border-theme-accent bg-theme-panel flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
      <span className="text-theme-accent text-xs font-bold">{t('favorites.categoryName')}</span>
      <input
        value={newDividerTitle}
        onChange={(e) => setNewDividerTitle(e.target.value)}
        type="text"
        autoFocus
        placeholder={t('favorites.categoryPlaceholder')}
        className="flex-1 bg-theme-bg text-xs text-theme-highlight px-2 py-1 border border-theme-border-dim focus:outline-none focus:border-theme-highlight font-mono"
        onKeyUp={(e) => {
          if (e.key === 'Enter') handleSave();
        }}
      />
      <div className="flex items-center gap-1.5 self-end sm:self-auto">
        <TuiButton
          type="button"
          size="sm"
          variant="accent"
          onClick={handleSave}
          disabled={!newDividerTitle.trim()}
        >
          {t('common.save')}
        </TuiButton>
        <TuiButton
          type="button"
          size="sm"
          onClick={handleCancel}
        >
          {t('common.cancel')}
        </TuiButton>
      </div>
    </div>
  );
}
