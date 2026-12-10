import { useLocation, useNavigate } from 'react-router-dom';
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

  const mobileItems: FooterKeyItem[] = [
    {
      id: 'artists',
      hotkey: '1',
      label: t('footer.artists'),
      active: location.pathname.startsWith('/artists'),
      onClick: () => navigate('/artists'),
    },
    {
      id: 'albums',
      hotkey: '2',
      label: t('footer.albums'),
      active: location.pathname.startsWith('/albums'),
      onClick: () => navigate('/albums'),
    },
    {
      id: 'favorites',
      hotkey: '3',
      label: t('footer.favorites'),
      active: location.pathname.startsWith('/favorites'),
      onClick: () => navigate('/favorites'),
    },
    {
      id: 'playlists',
      hotkey: '4',
      label: t('footer.playlists'),
      active: location.pathname.startsWith('/playlists'),
      onClick: () => navigate('/playlists'),
    },
    {
      id: 'settings',
      hotkey: '5',
      label: t('footer.config'),
      active: location.pathname.startsWith('/settings'),
      onClick: () => navigate('/settings'),
    },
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

  return <TuiFooterBar items={desktopItems} mobileItems={mobileItems} />;
}
