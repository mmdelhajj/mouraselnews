import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme, I18nManager } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Lang, TKey, tr } from './i18n';

// Brand purple stays constant; surfaces/text flip for dark mode.
const base = {
  primary: '#7a26c1',
  primaryDark: '#5e1d96',
  breaking: '#e11d2a',
};

export const lightColors = {
  ...base,
  primarySoft: '#f3eafb',
  bg: '#ffffff',
  surface: '#f7f7f9',
  card: '#ffffff',
  text: '#16181d',
  textMuted: '#8a8f98',
  border: '#eceef1',
  overlay: 'rgba(10,8,20,0.55)',
  skeleton: '#eceef1',
};

export const darkColors = {
  ...base,
  primary: '#a06cf0',
  primaryDark: '#c8a6f5',
  primarySoft: '#2a2140',
  bg: '#0f1115',
  surface: '#0b0c10',
  card: '#181b22',
  text: '#f3f4f6',
  textMuted: '#9aa0aa',
  border: '#262a33',
  overlay: 'rgba(0,0,0,0.6)',
  skeleton: '#262a33',
};

export type Palette = typeof lightColors;

export const spacing = (n: number) => n * 4;
export const radius = { sm: 8, md: 12, lg: 16, xl: 22 };
export const fonts = {
  regular: 'Tajawal_400Regular',
  medium: 'Tajawal_500Medium',
  bold: 'Tajawal_700Bold',
};
export const shadow = {
  shadowColor: '#000',
  shadowOpacity: 0.08,
  shadowRadius: 12,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
};

type Mode = 'light' | 'dark' | 'system';
type Ctx = {
  c: Palette;
  dark: boolean;
  mode: Mode;
  toggle: () => void;
  fontScale: number;
  bumpFont: (dir: 1 | -1) => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: TKey, n?: number) => string;
};
const ThemeContext = createContext<Ctx>({
  c: lightColors,
  dark: false,
  mode: 'system',
  toggle: () => {},
  fontScale: 1,
  bumpFont: () => {},
  lang: 'ar',
  setLang: () => {},
  t: (k) => tr('ar', k),
});
const KEY = 'theme_mode_v1';
const LANG_KEY = 'app_lang_v1';
const SCALE_KEY = 'reading_scale_v1';
const MIN_SCALE = 0.85;
const MAX_SCALE = 1.5;

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [mode, setMode] = useState<Mode>('system');
  const [fontScale, setFontScale] = useState(1);
  const [lang, setLangState] = useState<Lang>(I18nManager.isRTL ? 'ar' : 'en');

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((v) => {
      if (v === 'light' || v === 'dark' || v === 'system') setMode(v);
    });
    AsyncStorage.getItem(SCALE_KEY).then((v) => {
      const n = Number(v);
      if (n >= MIN_SCALE && n <= MAX_SCALE) setFontScale(n);
    });
    AsyncStorage.getItem(LANG_KEY).then((v) => {
      if (v === 'ar' || v === 'en') setLangState(v);
    });
  }, []);

  // Switching language flips text labels live; RTL/LTR direction applies on next launch.
  const setLang = (l: Lang) => {
    setLangState(l);
    AsyncStorage.setItem(LANG_KEY, l).catch(() => {});
    I18nManager.allowRTL(l === 'ar');
    I18nManager.forceRTL(l === 'ar');
  };

  const dark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const c = dark ? darkColors : lightColors;

  const toggle = () => {
    const next: Mode = dark ? 'light' : 'dark';
    setMode(next);
    AsyncStorage.setItem(KEY, next).catch(() => {});
  };

  const bumpFont = (dir: 1 | -1) => {
    setFontScale((prev) => {
      const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, Math.round((prev + dir * 0.1) * 100) / 100));
      AsyncStorage.setItem(SCALE_KEY, String(next)).catch(() => {});
      return next;
    });
  };

  const t = useMemo(() => (key: TKey, n?: number) => tr(lang, key, n), [lang]);
  const value = useMemo(
    () => ({ c, dark, mode, toggle, fontScale, bumpFont, lang, setLang, t }),
    [c, dark, mode, fontScale, lang],
  );
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);

// Back-compat default palette for any non-themed static usage.
export const colors = lightColors;
