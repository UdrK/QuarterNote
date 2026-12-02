import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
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
  const [currentTime, setCurrentTime] = useState(() =>
    new Date().toLocaleTimeString('en-US', { hour12: false })
  );
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toLocaleTimeString('en-US', { hour12: false }));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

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
    <header className="h-10 border-b border-theme-border/60 bg-theme-panel px-2 sm:px-3 flex items-center justify-between gap-2 shrink-0 select-none font-mono text-xs">
      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        <button
          type="button"
          onClick={onToggleMenu}
          className="md:hidden bg-theme-card text-theme-accent hover:bg-theme-accent hover:text-theme-accent-contrast px-2 py-1 border border-theme-border text-[11px] font-bold transition-colors cursor-pointer"
          aria-label={t('header.menu')}
          title={t('header.menu')}
        >
          {mobileMenuOpen ? '[X]' : '[≡]'}
        </button>

        <span className="hidden sm:inline text-theme-accent font-extrabold mr-1">┌─[ QN-TUI ]</span>
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="bg-theme-card text-theme-accent hover:bg-theme-accent hover:text-theme-accent-contrast px-1.5 py-1 sm:py-0.5 border border-theme-border-dim text-[11px] font-bold transition-colors cursor-pointer"
          title="Back (Alt+Left)"
        >
          &lt;
        </button>
        <button
          type="button"
          onClick={() => navigate(1)}
          className="hidden sm:inline-block bg-theme-card text-theme-accent hover:bg-theme-accent hover:text-theme-accent-contrast px-1.5 py-0.5 border border-theme-border-dim text-[11px] font-bold transition-colors cursor-pointer"
          title="Forward (Alt+Right)"
        >
          &gt;
        </button>

        <span className="hidden md:inline-block ml-2 text-[10px] text-theme-text-dim">
          ──[ NODE: <span className="text-theme-success">ONLINE</span> ]──
        </span>
      </div>

      <div className="relative flex-1 min-w-0 max-w-sm md:w-88 md:flex-initial">
        <div className="flex items-center bg-theme-bg border border-theme-border/50 focus-within:border-theme-highlight px-2 py-1 sm:py-0.5 shadow-inner">
          <span className="text-theme-success text-xs font-bold mr-1.5 shrink-0">&gt;</span>
          <input
            ref={searchInputRef}
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            type="text"
            placeholder={t('header.searchPlaceholder')}
            className="w-full min-w-0 bg-transparent text-xs text-theme-highlight placeholder-theme-text-dim/60 font-mono focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={clearSearch}
              className="text-theme-text-dim hover:text-theme-danger text-xs font-bold ml-1 shrink-0 cursor-pointer"
            >
              [X]
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
        <div className="hidden sm:flex items-center text-[11px] text-theme-accent bg-theme-bg border border-theme-border/30 px-2 py-0.5">
          <span className="text-theme-text-dim mr-1">TIME:</span>
          <span className="font-bold tabular-nums text-theme-highlight">{currentTime}</span>
        </div>

        <button
          type="button"
          onClick={onOpenHelp}
          className="bg-theme-active-bg text-theme-highlight border border-theme-border hover:bg-theme-highlight hover:text-black px-2 py-1 sm:py-0.5 text-[11px] font-bold transition-colors cursor-pointer"
          title="Keyboard guide (F1)"
        >
          <span className="sm:hidden">[?]</span>
          <span className="hidden sm:inline">{t('header.help')}</span>
        </button>

        <span className="text-theme-accent font-extrabold hidden lg:inline">─┐</span>
      </div>
    </header>
  );
});
