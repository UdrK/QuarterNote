import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { TuiButton, TuiClock, TuiHeader, TuiInput } from '@udrk/retro-ui';
import { useI18n } from '../i18n';

export interface HeaderHandle {
  focusSearch: () => void;
}

export interface HeaderProps {
  mobileMenuOpen?: boolean;
  onToggleMenu: () => void;
  onOpenHelp: () => void;
}

export const Header = forwardRef<HeaderHandle, HeaderProps>(function Header(
  { mobileMenuOpen, onToggleMenu, onOpenHelp },
  ref
) {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const { t } = useI18n();

  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setSearchQuery(searchParams.get('q') || '');
  }, [searchParams]);

  useImperativeHandle(ref, () => ({
    focusSearch() {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    },
  }));

  function handleSearchChange(val: string) {
    setSearchQuery(val);
    if (val.trim()) {
      navigate(`/search?q=${encodeURIComponent(val.trim())}`);
    } else if (location.pathname === '/search') {
      navigate('/albums');
    }
  }

  function clearSearch() {
    setSearchQuery('');
    if (location.pathname === '/search') {
      navigate('/albums');
    }
  }

  return (
    <TuiHeader
      left={
        <div className="tui-header-group">
          <TuiButton
            size="sm"
            onClick={onToggleMenu}
            className="md:hidden"
            aria-label={t('header.menu')}
            title={t('header.menu')}
          >
            {mobileMenuOpen ? '[X]' : '[≡]'}
          </TuiButton>

          <span className="tui-header-brand hidden sm:inline-flex">┌─[ QN-TUI ]</span>
          <TuiButton
            size="sm"
            onClick={() => navigate(-1)}
            title="Back (Alt+Left)"
          >
            &lt;
          </TuiButton>
          <TuiButton
            size="sm"
            onClick={() => navigate(1)}
            className="hidden sm:inline-flex"
            title="Forward (Alt+Right)"
          >
            &gt;
          </TuiButton>

          <span className="tui-header-meta hidden md:inline-flex">
            ──[ NODE: <span className="text-theme-success">ONLINE</span> ]──
          </span>
        </div>
      }
      center={
        <div className="w-full max-w-xl">
          <TuiInput
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onClear={clearSearch}
            type="text"
            placeholder={t('header.searchPlaceholder')}
            wrapperClassName="w-full"
          />
        </div>
      }
      right={
        <div className="tui-header-group">
          <TuiClock />
          <TuiButton
            variant="accent"
            hotkey="F1"
            onClick={onOpenHelp}
            title="Keyboard guide (F1)"
          >
            {t('header.help')}
          </TuiButton>
          <span className="tui-header-corner hidden lg:inline-flex">─┐</span>
        </div>
      }
    />
  );
});
