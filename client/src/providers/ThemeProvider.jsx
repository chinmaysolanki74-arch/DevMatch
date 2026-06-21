/**
 * Theme Provider
 * ================
 * Initializes theme on app load based on localStorage or system preference.
 * Works by toggling the 'dark' class on the <html> element (Tailwind dark mode).
 */

import { useEffect } from 'react';
import { useUIStore } from '../stores/useUIStore';

export function ThemeProvider({ children }) {
  const { theme } = useUIStore();

  // Apply theme on mount and when it changes
  useEffect(() => {
    const root = document.documentElement;

    if (
      theme === 'dark' ||
      (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Listen for system preference changes when theme is 'system'
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [theme]);

  return children;
}
