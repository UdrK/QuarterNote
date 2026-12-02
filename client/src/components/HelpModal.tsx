import { TuiHelpModal, type HelpShortcutItem } from '@udrk/retro-ui';
import { useI18n } from '../i18n';

export interface HelpModalProps {
  open: boolean;
  onClose: () => void;
}

const ASCII_BANNER = [
  '╔════════════════════════════════════════════════════════════════════════╗',
  '║   ____                   __            _   __      __                  ║',
  '║  / __ \\__  ______ ______/ /____  _____/ | / /___  / /____     TUI      ║',
  '║ / / / / / / / __ `/ ___/ __/ _ \\/ ___/  |/ / __ \\/ __/ _ \\    v2.0     ║',
  '║/ /_/ / /_/ / /_/ / /  / /_/  __/ /  / /|  / /_/ / /_/  __/    BBS      ║',
  '║\\___\\_\\__,_/\\__,_/_/   \\__/\\___/_/  /_/ |_/\\____/\\__/\\___/     EDITION  ║',
  '╚════════════════════════════════════════════════════════════════════════╝',
].join('\n');

const SHORTCUTS: HelpShortcutItem[] = [
  { key: 'F1 / ?', description: 'Show this help dialog' },
  { key: 'F2 / 1', description: 'Artists Directory' },
  { key: 'F3 / 2', description: 'Albums Catalog' },
  { key: 'F4 / 3', description: 'Favorites Archive' },
  { key: 'F5 / 4', description: 'Playlists List' },
  { key: 'F6 / 5', description: 'System Configuration' },
  { key: 'Space', description: 'Play / Pause audio' },
  { key: 'N / P', description: 'Next / previous track' },
  { key: '/', description: 'Search library' },
  { key: 'Q', description: 'Open / Close Queue' },
  { key: 'C', description: 'Toggle CRT scanlines' },
  { key: 'ESC', description: 'Close dialogs / Cancel' },
];

export function HelpModal({ open, onClose }: HelpModalProps) {
  const { t } = useI18n();

  return (
    <TuiHelpModal
      open={open}
      title={t('help.title')}
      closeLabel={t('help.close')}
      shortcuts={SHORTCUTS}
      className="max-w-2xl"
      banner={
        <div className="flex justify-center overflow-x-auto py-1">
          <pre className="text-theme-accent text-[10px] leading-none font-mono text-left inline-block select-none font-bold">
            {ASCII_BANNER}
          </pre>
        </div>
      }
      onClose={onClose}
    />
  );
}
