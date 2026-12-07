import { Link, useLocation, useNavigate } from 'react-router-dom';
import { TuiFooterBar, type FooterKeyItem } from '@udrk/retro-ui';
import { playerActions, usePlayerState } from '../stores/player';
import { useI18n } from '../i18n';

export interface FooterBarProps {
  crtMode?: boolean;
  onOpenHelp: () => void;
  onFocusSearch: () => void;
  onToggleCrt: () => void;
}

export function FooterBar({
  crtMode,
  onOpenHelp,
  onFocusSearch,
  onToggleCrt,
}: FooterBarProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const player = usePlayerState();

  const mobileTabs = [
    { key: '1', label: t('footer.artists'), path: '/artists' },
    { key: '2', label: t('footer.albums'), path: '/albums' },
    { key: '3', label: t('footer.favorites'), path: '/favorites' },
    { key: '4', label: t('footer.playlists'), path: '/playlists' },
    { key: '5', label: t('footer.config'), path: '/settings' },
  ];

  const desktopItems: FooterKeyItem[] = [
    { id: 'help', hotkey: 'F1', label: t('footer.help'), onClick: onOpenHelp },
    {
      id: 'artists',
      hotkey: 'F2',
      label: t('footer.artists'),
      active: location.pathname.startsWith('/artists'),
      onClick: () => navigate('/artists'),
    },
    {
      id: 'albums',
      hotkey: 'F3',
      label: t('footer.albums'),
      active: location.pathname.startsWith('/albums'),
      onClick: () => navigate('/albums'),
    },
    {
      id: 'favorites',
      hotkey: 'F4',
      label: t('footer.favorites'),
      active: location.pathname.startsWith('/favorites'),
      onClick: () => navigate('/favorites'),
    },
    {
      id: 'playlists',
      hotkey: 'F5',
      label: t('footer.playlists'),
      active: location.pathname.startsWith('/playlists'),
      onClick: () => navigate('/playlists'),
    },
    {
      id: 'settings',
      hotkey: 'F6',
      label: t('footer.config'),
      active: location.pathname.startsWith('/settings'),
      onClick: () => navigate('/settings'),
    },
    {
      id: 'play',
      hotkey: 'Space',
      label: t('footer.playPause'),
      onClick: () => playerActions.togglePlay(),
    },
    {
      id: 'search',
      hotkey: '/',
      label: t('footer.search'),
      onClick: onFocusSearch,
    },
    {
      id: 'queue',
      hotkey: 'Q',
      label: t('footer.queue'),
      active: player.isQueueOpen,
      onClick: () => playerActions.toggleQueue(),
    },
    {
      id: 'crt',
      hotkey: 'C',
      label: `${t('footer.crt')}: ${crtMode ? 'ON' : 'OFF'}`,
      active: crtMode,
      onClick: onToggleCrt,
    },
  ];

  return (
    <>
      <nav className="flex md:hidden h-9 bg-theme-panel border-t border-theme-border-dim shrink-0 select-none font-mono text-[10px]">
        {mobileTabs.map((tab) => {
          const active = location.pathname.startsWith(tab.path);
          return (
            <Link
              key={tab.path}
              to={tab.path}
              className={`flex-1 min-w-0 flex items-center justify-center gap-0.5 px-1 border-r border-theme-border-subtle last:border-r-0 font-bold transition-colors truncate ${
                active
                  ? 'bg-theme-accent text-theme-accent-contrast font-extrabold'
                  : 'text-theme-text hover:bg-theme-active-bg'
              }`}
            >
              <span className="opacity-70 text-[9px]">{tab.key}.</span>
              <span className="truncate">{tab.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="hidden md:block shrink-0">
        <TuiFooterBar items={desktopItems} />
      </div>
    </>
  );
}
