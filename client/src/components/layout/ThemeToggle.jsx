/**
 * Theme Toggle Button
 * =====================
 * Cycles through light → dark → system themes.
 */

import { Sun, Moon, Monitor } from 'lucide-react';
import { useUIStore } from '@/stores/useUIStore';
import { Button } from '@/components/ui/button';

export default function ThemeToggle() {
  const { theme, setTheme } = useUIStore();

  const cycleTheme = () => {
    const themes = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themes.length;
    setTheme(themes[nextIndex]);
  };

  const Icon = theme === 'dark' ? Moon : theme === 'light' ? Sun : Monitor;

  return (
    <Button variant="ghost" size="icon" onClick={cycleTheme} title={`Theme: ${theme}`}>
      <Icon className="h-5 w-5" />
    </Button>
  );
}
