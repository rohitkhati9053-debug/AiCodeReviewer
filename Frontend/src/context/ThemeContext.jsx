import { createContext, useEffect, useMemo, useState } from 'react';

export const ThemeContext = createContext(null);

const getInitialTheme = () => {
  try {
    return localStorage.getItem('theme') || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  } catch (error) {
    return 'dark';
  }
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    try {
      document.documentElement.dataset.theme = theme;
      localStorage.setItem('theme', theme);
    } catch (error) {
      document.documentElement.dataset.theme = 'dark';
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme: () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
    }),
    [theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
