import { Slot, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';

import { AppHeader } from '@/components/app-header';
import { FieldyMascot } from '@/components/fieldy-mascot';
import { useFollowTabBar } from '@/components/tab-motion';
import { TopNav } from '@/components/top-nav';
import { C, R } from '@/theme';

/**
 * Header, then the Apply/Services navbar, then whichever mode is open.
 * Fieldy floats bottom-right on these screens, like the chat on the website's
 * apply pages, just above the bottom bar, and drops down with it when it hides.
 */
export default function BrowseLayout() {
  const router = useRouter();
  const { barHeight, follow } = useFollowTabBar();
  return (
    <View style={{ flex: 1, backgroundColor: C.canvas }}>
      <AppHeader />
      <TopNav />
      <Slot />
      <Animated.View style={[s.fabSpot, { bottom: barHeight + 16 }, follow]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Ask Fieldy, the AI advisor"
          onPress={() => router.push('/assistant')}
          style={({ pressed }) => [s.fab, pressed && { transform: [{ scale: 0.94 }] }]}
        >
          <FieldyMascot mood="idle" size={56} radius={R.pill} />
        </Pressable>
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  fabSpot: { position: 'absolute', right: 16 },
  fab: {
    padding: 3,
    borderRadius: R.pill,
    backgroundColor: C.blue,
    shadowColor: C.navy,
    shadowOpacity: 0.25,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
