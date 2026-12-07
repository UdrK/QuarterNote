import { useEffect, useState } from 'react';
import {
  TuiButton,
  TuiInput,
  TuiPanel,
  TuiThemeSelector,
  TuiWindow,
  useTheme,
} from '@udrk/retro-ui';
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
  const { theme, setTheme } = useTheme({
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

        <TuiPanel title={`┌──[ 1. ${t('settings.theme')} ]`}>
          <TuiThemeSelector value={theme} onChange={setTheme} />
        </TuiPanel>

        <TuiPanel title={`┌──[ 2. ${t('settings.language')} ]`}>
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            {availableLocales.map((loc) => (
              <TuiButton
                key={loc.id}
                variant={locale === loc.id ? 'accent' : 'default'}
                onClick={() => setLocale(loc.id)}
              >
                [{loc.name.toUpperCase()}]
              </TuiButton>
            ))}
          </div>
        </TuiPanel>

        <TuiPanel title={`┌──[ 3. ${t('settings.defaultView')} ]`}>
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
        </TuiPanel>

        <TuiPanel title={`┌──[ 4. ${t('settings.musicDir')} ]`}>
          <div className="space-y-2">
            <p className="text-[10px] text-theme-text-dim">
              Absolute path on disk (e.g. <code className="text-theme-highlight">C:\Music</code> or{' '}
              <code className="text-theme-highlight">/music</code>).
            </p>

            <TuiInput
              prompt="> PATH:"
              value={musicDirInput}
              onChange={(e) => setMusicDirInput(e.target.value)}
              type="text"
              placeholder="C:\Users\username\Music"
            />

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <TuiButton
                onClick={() => void handleSave(false)}
                disabled={isSaving || !musicDirInput.trim()}
              >
                {isSaving ? t('common.loading') : t('settings.saveSettings')}
              </TuiButton>

              <TuiButton
                variant="accent"
                onClick={() => void handleSave(true)}
                disabled={isSaving || !musicDirInput.trim()}
              >
                {t('settings.rescanNow')}
              </TuiButton>
            </div>
          </div>
        </TuiPanel>

        {settings && settings.musicDir && (
          <TuiPanel title={`┌──[ 5. ${t('settings.stats')} ]`}>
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
          </TuiPanel>
        )}
      </div>
    </TuiWindow>
  );
}
