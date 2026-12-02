import { useSyncExternalStore } from 'react';
import en from './locales/en.json';
import it from './locales/it.json';

export type Locale = 'en' | 'it';

export const availableLocales: { id: Locale; name: string }[] = [
  { id: 'en', name: 'English' },
  { id: 'it', name: 'Italiano' },
];

const messages: Record<Locale, Record<string, unknown>> = { en, it };
const listeners = new Set<() => void>();
let currentLocale: Locale = 'en';

function notify(): void {
  for (const listener of listeners) listener();
}

export function getLocale(): Locale {
  return currentLocale;
}

export function initI18n(): void {
  const saved = localStorage.getItem('quarter_note_locale') as Locale | null;
  if (saved && (saved === 'en' || saved === 'it')) {
    currentLocale = saved;
    notify();
  }
}

export function setLocale(locale: Locale): void {
  currentLocale = locale;
  localStorage.setItem('quarter_note_locale', locale);
  notify();
}

export function t(key: string, params?: Record<string, string | number>): string {
  const dict = messages[currentLocale] || messages.en;
  const parts = key.split('.');

  let val: unknown = dict;
  for (const part of parts) {
    if (val && typeof val === 'object' && part in val) {
      val = (val as Record<string, unknown>)[part];
    } else {
      val = undefined;
      break;
    }
  }

  if (val === undefined) {
    let fallbackVal: unknown = messages.en;
    for (const part of parts) {
      if (fallbackVal && typeof fallbackVal === 'object' && part in fallbackVal) {
        fallbackVal = (fallbackVal as Record<string, unknown>)[part];
      } else {
        return key;
      }
    }
    val = fallbackVal;
  }

  if (typeof val !== 'string') {
    return key;
  }

  if (params) {
    return val.replace(/\{(\w+)\}/g, (_, k) =>
      params[k] !== undefined ? String(params[k]) : `{${k}}`
    );
  }

  return val;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useI18n() {
  const locale = useSyncExternalStore(subscribe, getLocale, getLocale);
  return { locale, setLocale, t, availableLocales };
}
