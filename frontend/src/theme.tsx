import { createContext, useContext, useState } from 'react';

export type Theme = 'dark' | 'light';

export const darkTokens = {
  bg: '#0f1117', s1: '#171a24', s2: '#1d2130', s3: '#252938',
  border: '#2a2f40', borderLight: '#353b50',
  text: '#e4e6ed', text2: '#7c829a', text3: '#555b73',
  amber: '#e8a838', amberDark: '#c48820', amberLight: '#f5c96a',
  teal: '#2ec4b6', green: '#38b87c', red: '#e85454', orange: '#e8863a', purple: '#9b72f0',
  font: "'DM Sans', -apple-system, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  chartGrid: '#2a2f40',
  sidebarW: 220,
};

export const lightTokens: typeof darkTokens = {
  bg: '#f0f2f5', s1: '#ffffff', s2: '#f6f7f9', s3: '#eef0f3',
  border: '#e1e5eb', borderLight: '#d0d5de',
  text: '#1a1d29', text2: '#5a6272', text3: '#9aa0ae',
  amber: '#c87b0a', amberDark: '#a86008', amberLight: '#e8a838',
  teal: '#1ba89e', green: '#2a9e68', red: '#d43b3b', orange: '#cc6e25', purple: '#7c52d4',
  font: "'DM Sans', -apple-system, sans-serif",
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  chartGrid: '#e1e5eb',
  sidebarW: 220,
};

type Tokens = typeof darkTokens;

const ThemeCtx = createContext<{ theme: Theme; t: Tokens; toggle: () => void }>({
  theme: 'dark', t: darkTokens, toggle: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem('erp_theme') as Theme) || 'dark'
  );
  const t = theme === 'dark' ? darkTokens : lightTokens;
  const toggle = () => {
    setTheme(prev => {
      const next = prev === 'dark' ? 'light' : 'dark';
      localStorage.setItem('erp_theme', next);
      return next;
    });
  };
  return <ThemeCtx.Provider value={{ theme, t, toggle }}>{children}</ThemeCtx.Provider>;
};

export const useTheme = () => useContext(ThemeCtx);
export const useT = () => useContext(ThemeCtx).t;
