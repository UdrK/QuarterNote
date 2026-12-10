import { TuiAsciiArt, TuiButton, TuiModal, type HelpShortcutItem } from '@udrk/retro-ui';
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
  { key: 'F1', description: 'Show this help dialog' },
  { key: 'F2 / 1', description: 'Artists Directory' },
  { key: 'F3 / 2', description: 'Playlists List' },
  { key: 'F4 / 3', description: 'System Configuration' },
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
    <TuiModal
      open={open}
      title={t('help.title')}
      hotkey="F1"
      className="max-w-2xl"
      onClose={onClose}
      footerRight={
        <TuiButton size="sm" hotkey="ESC" onClick={onClose}>
          {t('common.close')}
        </TuiButton>
      }
    >
      <div style={{ marginBottom: 12 }}>
        <TuiAsciiArt fontSize="10px">{ASCII_BANNER}</TuiAsciiArt>
      </div>
      <div className="tui-help-grid">
        {SHORTCUTS.map((item) => (
          <div key={`${item.key}-${item.description}`} className="tui-help-row">
            <span>{item.description}</span>
            <span className="tui-fkey-badge">{item.key}</span>
          </div>
        ))}
      </div>
    </TuiModal>
  );
}
