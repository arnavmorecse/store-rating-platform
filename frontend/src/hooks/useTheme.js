import { useSyncExternalStore } from 'react';

const KEY = 'storerate_theme';
const listeners = new Set();

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

// index.html sets data-theme before React loads (no flash of the wrong colours);
// the <html> attribute is the single source of truth after that.
const getTheme = () => document.documentElement.dataset.theme || systemTheme();

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // storage blocked: the theme just won't be remembered
  }
  listeners.forEach((fn) => fn());
}

const subscribe = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

// Every component using this hook sees the same theme and updates together.
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, getTheme);
  const toggle = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  return [theme, toggle];
}
