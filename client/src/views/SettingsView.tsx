import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { TuiWindow, useTheme } from '@udrk/retro-ui';
import type { AppSettings, DefaultViewType } from '@quarter-note/shared';
import { fetchSettings, triggerScan, updateSettings } from '../api/client';
import { useI18n } from '../i18n';

const VIEW_OPTIONS: { id: DefaultViewType; labelKey: string; desc: string; key: string }[] = [
  { id: 'artists', labelKey: 'nav.artists', desc: 'Browse artists with photos', key: 'F2' },
  { id: 'albums', labelKey: 'nav.albums', desc: 'Catalog of album covers', key: 'F3' },
  { id: 'favorites', labelKey: 'nav.favorites', desc: 'Categories and favorite items', key: 'F4' },
  { id: 'playlists', labelKey: 'nav.playlists', desc: 'Personal playlists', key: 'F5' },
];

export function SettingsView() {
  const { theme, setTheme, availableThemes } = useTheme({
    storageKey: 'quarter_note_theme',
    defaultTheme: 'cyan',
  });
  const { locale, setLocale, availableLocales, t } = useI18n();

  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [musicDirInput, setMusicDirInput] = useState('');
  const [defaultViewInput, setDefaultViewInput] = useState<DefaultViewType>('artists');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    fetchSettings()
      .then((data) => {
        if (data && typeof data === 'object' && 'musicDir' in data) {
          setSettings(data);
          setMusicDirInput(data.musicDir || '');
          const view =
            data.defaultView ||
            (localStorage.getItem('qn_default_view') as DefaultViewType) ||
            'artists';
          setDefaultViewInput(view);
          localStorage.setItem('qn_default_view', view);
        }
      })
      .catch((err) => {
        console.error('Failed to load settings:', err);
        setMessage({
          type: 'error',
          text: err instanceof Error ? err.message : t('common.error'),
        });
      });
  }, [t]);

  async function handleViewChange(view: DefaultViewType) {
    setDefaultViewInput(view);
    localStorage.setItem('qn_default_view', view);
    try {
      await updateSettings({ defaultView: view });
      setMessage({ type: 'success', text: `Default view updated: ${view}` });
    } catch (err) {
      console.error('Failed to save default view setting:', err);
    }
  }

  async function handleSave(triggerScanAfter = false) {
    if (!musicDirInput.trim()) return;
    setIsSaving(true);
    setMessage(null);

    try {
      const updated = await updateSettings({
        musicDir: musicDirInput.trim(),
        defaultView: defaultViewInput,
      });
      setSettings(updated);
      setMusicDirInput(updated.musicDir);
      localStorage.setItem('qn_default_view', updated.defaultView || defaultViewInput);

      if (triggerScanAfter) {
        await triggerScan();
        setMessage({
          type: 'success',
          text: 'Path saved! Scan started in background.',
        });
      } else {
        setMessage({
          type: 'success',
          text: 'Configuration updated successfully!',
        });
      }
    } catch (err) {
      setMessage({
        type: 'error',
        text: err instanceof Error ? err.message : t('common.error'),
      });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <TuiWindow title={t('settings.title')} badge="NODE: LOCALHOST" hotkey="F6">
      <div className="space-y-4 max-w-4xl font-mono select-none">
        {message && (
          <div
            className={`p-1.5 text-xs border font-bold ${
              message.type === 'success'
                ? 'bg-theme-panel border-theme-success text-theme-success'
                : 'bg-theme-panel border-theme-danger text-theme-danger'
            }`}
          >
            <span>&gt;&gt; {message.text}</span>
          </div>
        )}

        <div className="border border-theme-border-dim bg-theme-panel p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-theme-accent border-b border-theme-border-subtle pb-1">
            <span>┌──[ 1. {t('settings.theme')} ]</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-0.5">
            {availableThemes.map((th) => (
              <button
                key={th.id}
                type="button"
                onClick={() => setTheme(th.id)}
                className={`p-2 border text-left transition-colors cursor-pointer ${
                  theme === th.id
                    ? 'bg-theme-accent text-theme-accent-contrast border-theme-accent font-extrabold'
                    : 'bg-theme-bg border-theme-border-dim text-theme-text hover:border-theme-accent hover:text-theme-accent'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-0.5">
                  <span className="text-xs">[{th.tag}]</span>
                  {theme === th.id && <span className="text-[9px]">● ON</span>}
                </div>
                <span className="text-[10px] block opacity-90">{th.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border border-theme-border-dim bg-theme-panel p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-theme-highlight border-b border-theme-border-subtle pb-1">
            <span>┌──[ 2. {t('settings.language')} ]</span>
          </div>

          <div className="flex items-center gap-2 pt-0.5">
            {availableLocales.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setLocale(loc.id)}
                className={`px-3 py-1.5 border text-xs font-bold transition-colors cursor-pointer ${
                  locale === loc.id
                    ? 'bg-theme-highlight text-black border-theme-highlight font-extrabold'
                    : 'bg-theme-bg border-theme-border-dim text-theme-text hover:border-theme-highlight hover:text-theme-highlight'
                }`}
              >
                [{loc.name.toUpperCase()}]
              </button>
            ))}
          </div>
        </div>

        <div className="border border-theme-border-dim bg-theme-panel p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-theme-accent border-b border-theme-border-subtle pb-1">
            <span>┌──[ 3. {t('settings.defaultView')} ]</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-0.5">
            {VIEW_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => void handleViewChange(opt.id)}
                className={`flex flex-col items-start p-2 border text-left transition-colors cursor-pointer ${
                  defaultViewInput === opt.id
                    ? 'bg-theme-accent text-theme-accent-contrast border-theme-accent font-extrabold'
                    : 'bg-theme-bg border-theme-border-dim text-theme-text hover:border-theme-accent hover:text-theme-accent'
                }`}
              >
                <div className="flex items-center justify-between w-full mb-0.5">
                  <span className="text-xs">[{t(opt.labelKey)}]</span>
                  <span
                    className={`text-[8px] font-bold px-1 ${
                      defaultViewInput === opt.id
                        ? 'bg-theme-bg text-theme-accent'
                        : 'bg-theme-card text-theme-text-dim'
                    }`}
                  >
                    {opt.key}
                  </span>
                </div>
                <span className="text-[9px] opacity-80">{opt.desc}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="border border-theme-border-dim bg-theme-panel p-3 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold text-theme-accent border-b border-theme-border-subtle pb-1">
            <span>┌──[ 4. {t('settings.musicDir')} ]</span>
          </div>

          <p className="text-[10px] text-theme-text-dim">
            Absolute path on disk (e.g. <code className="text-theme-highlight">C:\Music</code> or{' '}
            <code className="text-theme-highlight">/music</code>).
          </p>

          <div className="flex items-center bg-theme-bg border border-theme-border-dim px-2 py-1 focus-within:border-theme-highlight">
            <span className="text-theme-accent text-xs font-bold mr-2">&gt; PATH:</span>
            <input
              value={musicDirInput}
              onChange={(e) => setMusicDirInput(e.target.value)}
              type="text"
              placeholder="C:\Users\username\Music"
              className="flex-1 bg-transparent text-xs text-theme-highlight font-mono focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => void handleSave(false)}
              disabled={isSaving || !musicDirInput.trim()}
              className="bg-theme-card hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border-dim py-1 px-3 text-xs font-bold transition-colors cursor-pointer disabled:opacity-40"
            >
              <span>{isSaving ? t('common.loading') : t('settings.saveSettings')}</span>
            </button>

            <button
              type="button"
              onClick={() => void handleSave(true)}
              disabled={isSaving || !musicDirInput.trim()}
              className="bg-theme-success hover:opacity-90 text-theme-accent-contrast font-extrabold py-1 px-3 text-xs border border-theme-success transition-colors cursor-pointer flex items-center gap-1.5 disabled:opacity-40"
            >
              <RefreshCw className={`w-3 h-3 ${isSaving ? 'animate-spin' : ''}`} />
              <span>{t('settings.rescanNow')}</span>
            </button>
          </div>
        </div>

        {settings && settings.musicDir && (
          <div className="border border-theme-border-dim bg-theme-panel p-3 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-theme-success border-b border-theme-border-subtle pb-1">
              <span>┌──[ 5. {t('settings.stats')} ]</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <div className="bg-theme-bg border border-theme-border-dim p-2">
                <span className="text-[9px] text-theme-text-dim font-bold">
                  {t('settings.totalTracks')}
                </span>
                <p className="text-base font-bold text-theme-highlight mt-0.5">
                  {settings.totalTracks}
                </p>
              </div>

              <div className="bg-theme-bg border border-theme-border-dim p-2">
                <span className="text-[9px] text-theme-text-dim font-bold">
                  {t('settings.totalAlbums')}
                </span>
                <p className="text-base font-bold text-theme-accent mt-0.5">
                  {settings.totalAlbums}
                </p>
              </div>

              <div className="bg-theme-bg border border-theme-border-dim p-2">
                <span className="text-[9px] text-theme-text-dim font-bold">
                  {t('settings.totalArtists')}
                </span>
                <p className="text-base font-bold text-theme-success mt-0.5">
                  {settings.totalArtists}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </TuiWindow>
  );
}
