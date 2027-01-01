import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { KeyboardSpace } from '@/components/keyboard-space';
import { SplashIntro } from '@/components/splash-intro';
import { SessionProvider } from '@/lib/session';
import { C } from '@/theme';

const THEME = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: C.canvas } };

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SessionProvider>
          <ThemeProvider value={THEME}>
            <StatusBar style="dark" />
            <KeyboardSpace>
              <Stack
                screenOptions={{
                  headerStyle: { backgroundColor: C.canvas },
                  headerShadowVisible: false,
                  headerTintColor: C.navy,
                  headerTitleStyle: { fontWeight: '800' },
                  headerBackButtonDisplayMode: 'minimal',
                  contentStyle: { backgroundColor: C.canvas },
                }}
              >
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                <Stack.Screen name="quiz" options={{ title: 'Find my career', presentation: 'modal' }} />
                <Stack.Screen name="career/[slug]" options={{ title: '' }} />
                <Stack.Screen name="roadmap/[slug]" options={{ title: 'Roadmap' }} />
                <Stack.Screen name="field/[slug]" options={{ title: '' }} />
                <Stack.Screen name="login" options={{ title: 'Sign in', presentation: 'modal' }} />
              </Stack>
            </KeyboardSpace>
            <SplashIntro />
          </ThemeProvider>
        </SessionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
