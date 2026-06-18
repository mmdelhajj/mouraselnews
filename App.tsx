import { I18nManager } from 'react-native';

// Allow RTL; the actual direction follows the saved language (set in ThemeProvider).
// Default: Arabic devices start RTL, English devices start LTR — both bilingual.
I18nManager.allowRTL(true);

import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer, DefaultTheme, DarkTheme } from '@react-navigation/native';
import * as SplashScreen from 'expo-splash-screen';
import {
  useFonts,
  Tajawal_400Regular,
  Tajawal_500Medium,
  Tajawal_700Bold,
} from '@expo-google-fonts/tajawal';
import RootNavigator from './src/navigation';
import { navigationRef } from './src/navigation/ref';
import { registerForPush, attachNotificationRouting, fireTestNotification } from './src/notifications';
import { api } from './src/api';
import { ThemeProvider, useTheme } from './src/theme';
import { BookmarksProvider } from './src/bookmarks';

SplashScreen.preventAutoHideAsync().catch(() => {});

const linking = {
  prefixes: ['mouraselnews://', 'https://mouraselnews.com'],
  config: {
    screens: {
      Tabs: { screens: { Home: 'home', Categories: 'categories', Saved: 'saved', Search: 'search' } },
      Category: 'category/:slug',
      Article: 'article/:slug',
    },
  },
};

function Root() {
  const { c, dark } = useTheme();
  const navTheme = {
    ...(dark ? DarkTheme : DefaultTheme),
    colors: {
      ...(dark ? DarkTheme : DefaultTheme).colors,
      primary: c.primary,
      background: c.bg,
      card: c.card,
      text: c.text,
      border: c.border,
    },
  };

  useEffect(() => {
    registerForPush();
    const detach = attachNotificationRouting();
    if (__DEV__) {
      api
        .latest(1)
        .then((r) => {
          const p = r.data?.[0];
          if (p) fireTestNotification(p.id, p.title);
        })
        .catch(() => {});
    }
    return detach;
  }, []);

  return (
    <>
      <StatusBar style={dark ? 'light' : 'dark'} />
      <NavigationContainer ref={navigationRef} theme={navTheme} linking={linking}>
        <RootNavigator />
      </NavigationContainer>
    </>
  );
}

export default function App() {
  const [loaded] = useFonts({ Tajawal_400Regular, Tajawal_500Medium, Tajawal_700Bold });

  useEffect(() => {
    if (loaded) SplashScreen.hideAsync().catch(() => {});
  }, [loaded]);

  if (!loaded) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BookmarksProvider>
          <Root />
        </BookmarksProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
