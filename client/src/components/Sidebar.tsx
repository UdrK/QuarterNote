import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { RefreshCw } from 'lucide-react';
import type { ScanStatus } from '@quarter-note/shared';
import { fetchScanStatus, triggerScan } from '../api/client';
import { useI18n } from '../i18n';

export interface SidebarProps {
  mobileOpen?: boolean;
  crtMode?: boolean;
  onCloseMobile: () => void;
  onToggleCrt: () => void;
}

const NAV_LINKS = [
  { id: '1', key: 'F2', nameKey: 'nav.artists', path: '/artists' },
  { id: '2', key: 'F3', nameKey: 'nav.albums', path: '/albums' },
  { id: '3', key: 'F4', nameKey: 'nav.favorites', path: '/favorites' },
  { id: '4', key: 'F5', nameKey: 'nav.playlists', path: '/playlists' },
  { id: '5', key: 'F6', nameKey: 'nav.config', path: '/settings' },
];

export function Sidebar({ mobileOpen, crtMode, onCloseMobile, onToggleCrt }: SidebarProps) {
  const location = useLocation();
  const { t } = useI18n();

  const [scanStatus, setScanStatus] = useState<ScanStatus>({
    isScanning: false,
    scannedFiles: 0,
    totalFiles: 0,
  });
  const pollTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  async function checkStatus() {
    try {
      const status = await fetchScanStatus();
      setScanStatus(status);
      if (!status.isScanning && pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
        pollTimerRef.current = null;
      }
    } catch (err) {
      console.error('Scan status check error:', err);
    }
  }

  async function handleScan() {
    if (scanStatus.isScanning) return;
    try {
      const status = await triggerScan();
      setScanStatus(status);
      if (!pollTimerRef.current) {
        pollTimerRef.current = setInterval(checkStatus, 1500);
      }
    } catch (err) {
      console.error('Failed to start scan:', err);
    }
  }

  useEffect(() => {
    void checkStatus();
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  const progressPct = scanStatus.totalFiles
    ? (scanStatus.scannedFiles / scanStatus.totalFiles) * 100
    : 0;

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/75 z-30 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transition-transform duration-200 ease-out md:static md:translate-x-0 md:w-60 md:z-auto bg-theme-bg border-r border-theme-border/40 flex flex-col justify-between shrink-0 select-none font-mono text-xs overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div className="p-2 space-y-2">
          <div className="border border-theme-border bg-theme-panel p-2">
            <div className="text-[10px] text-theme-success font-bold flex items-center justify-between">
              <span>{t('nav.scanStatus')}</span>
              <div className="flex items-center gap-1.5">
                <span className="text-theme-highlight">v2.0</span>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="md:hidden text-theme-accent hover:text-theme-danger font-bold px-1 border border-theme-border-dim"
                  title="Close"
                >
                  [X]
                </button>
              </div>
            </div>
            <div className="text-xs text-theme-accent font-extrabold mt-0.5 tracking-tight">
              {t('nav.audioHeader')}
            </div>
            <div className="text-[9px] text-theme-text-dim mt-0.5">{t('nav.term')}</div>
          </div>

          <div className="px-1 text-[10px] text-theme-text-dim font-bold flex items-center justify-between border-b border-theme-border-subtle pb-0.5">
            <span>{t('nav.navHeader')}</span>
          </div>

          <nav className="space-y-1">
            {NAV_LINKS.map((item) => {
              const active = location.pathname.startsWith(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={onCloseMobile}
                  className={`flex items-center justify-between px-2 py-2 md:py-1 text-xs font-bold transition-all cursor-pointer border group ${
                    active
                      ? 'bg-theme-accent text-theme-accent-contrast border-theme-accent'
                      : 'text-theme-text border-transparent hover:bg-theme-active-bg hover:text-white hover:border-theme-border/50'
                  }`}
                >
                  <div className="flex items-center gap-1.5 truncate">
                    <span
                      className={
                        active
                          ? 'text-theme-accent-contrast font-extrabold'
                          : 'text-theme-border-dim group-hover:text-white'
                      }
                    >
                      {active ? '►' : ' '}
                    </span>
                    <span className="truncate">
                      {item.id}. [{t(item.nameKey)}]
                    </span>
                  </div>

                  <span
                    className={`text-[9px] px-1 font-bold shrink-0 ml-1 ${
                      active
                        ? 'bg-theme-bg text-theme-accent'
                        : 'bg-theme-card text-theme-text-dim group-hover:text-white group-hover:bg-theme-panel'
                    }`}
                  >
                    {item.key}
                  </span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="p-2 border-t border-theme-border-subtle bg-theme-panel space-y-2">
          <div className="border border-theme-border-dim p-2 bg-theme-bg">
            <div className="flex items-center justify-between text-[10px] font-bold text-theme-text-dim pb-1 border-b border-theme-border-subtle">
              <span className="text-theme-accent">┌─[ SCANNER ]</span>
              {scanStatus.isScanning ? (
                <span className="text-theme-success">[ACTIVE]─┐</span>
              ) : (
                <span className="text-theme-text-dim">[IDLE]─┐</span>
              )}
            </div>

            {scanStatus.isScanning ? (
              <div className="space-y-1 mt-1.5">
                <div className="flex items-center justify-between text-[10px] text-theme-text">
                  <span>Scanned:</span>
                  <span className="text-theme-highlight font-bold">
                    {scanStatus.scannedFiles}/{scanStatus.totalFiles}
                  </span>
                </div>
                <div className="w-full bg-theme-card border border-theme-border-dim h-2">
                  <div
                    className="bg-theme-success h-full transition-all duration-200"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                {scanStatus.currentFile && (
                  <p
                    className="text-[9px] text-theme-text-dim truncate"
                    title={scanStatus.currentFile}
                  >
                    &gt; {scanStatus.currentFile}
                  </p>
                )}
              </div>
            ) : (
              <div className="text-[9px] text-theme-text-dim mt-1 flex items-center justify-between">
                <span>Status: READY</span>
                <span className="text-theme-success">● OK</span>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleScan}
            disabled={scanStatus.isScanning}
            className="w-full bg-theme-card hover:bg-theme-accent hover:text-theme-accent-contrast text-theme-accent border border-theme-border/40 py-1.5 md:py-1 text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <RefreshCw className={`w-3 h-3 ${scanStatus.isScanning ? 'animate-spin' : ''}`} />
            <span>{scanStatus.isScanning ? t('nav.scanning') : t('nav.rescan')}</span>
          </button>

          <button
            type="button"
            onClick={onToggleCrt}
            className="md:hidden w-full bg-theme-bg hover:bg-theme-active-bg text-theme-success border border-theme-border-dim py-1.5 text-[11px] font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
          >
            <span>
              [{t('footer.crt')}: {crtMode ? 'ON' : 'OFF'}]
            </span>
          </button>
        </div>
      </aside>
    </>
  );
}
