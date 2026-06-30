import { useEffect, useState } from 'react';
import { THEME_CHANGED_EVENT, getResolvedTheme } from '../services/themeService';

export function useChartTheme() {
  const [isDark, setIsDark] = useState(() => getResolvedTheme() === 'dark');

  useEffect(() => {
    const sync = () => setIsDark(getResolvedTheme() === 'dark');

    window.addEventListener(THEME_CHANGED_EVENT, sync);
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', sync);

    return () => {
      window.removeEventListener(THEME_CHANGED_EVENT, sync);
      window.matchMedia('(prefers-color-scheme: dark)').removeEventListener('change', sync);
    };
  }, []);

  return {
    isDark,
    gridStroke: isDark ? '#334155' : '#e2e8f0',
    axisColor: isDark ? '#94a3b8' : '#64748b',
    tooltipStyle: {
      backgroundColor: isDark ? '#1e293b' : '#ffffff',
      border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`,
      borderRadius: '8px',
      color: isDark ? '#f1f5f9' : '#0f172a',
    },
  };
}
