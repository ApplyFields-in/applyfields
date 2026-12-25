/**
 * The partner app's floating capsule tab bar (copied from apps/partner-mobile), plus role-hidden tabs.
 * Slides away on scroll down, swipe to change tab, press and hold for `menus` (components/tab-motion.tsx).
 */
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { HidingTabBar, SwipeTabs, openTabMenu, type TabMenus } from './tab-motion';
import { C, CHROME_FONT_SCALE, R, S, capsule } from '../theme';

export interface TabDef {
  name: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  badge?: number;
}

/** `hidden`: tab files this user may not open. Expo Router would show every file as a tab otherwise. */
export function CapsuleTabs({ tabs, hidden = [], menus }: { tabs: TabDef[]; hidden?: string[]; menus?: TabMenus }) {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      tabBar={(props) => <HidingTabBar {...props} menus={menus} />}
      screenLayout={({ children, navigation }) => <SwipeTabs navigation={navigation} hidden={hidden}>{children}</SwipeTabs>}
      screenListeners={({ route }) => ({ tabLongPress: () => openTabMenu(route.name) })}
      screenOptions={{
        // Tabs slide in from the side they are on, whether tapped or swiped to.
        animation: 'shift',
        headerStyle: { backgroundColor: C.canvas },
        headerShadowVisible: false,
        headerTintColor: C.navy,
        headerTitleStyle: { fontWeight: '800' },
        sceneStyle: { backgroundColor: C.canvas },
        tabBarStyle: {
          ...capsule,
          height: 64,
          paddingTop: 6,
          paddingBottom: 6,
          paddingHorizontal: 6,
          marginHorizontal: S.md,
          marginBottom: insets.bottom + S.sm,
          borderTopWidth: 1,
          borderTopColor: C.white,
        },
      }}
    >
      {tabs.map((tab) => (
        <Tabs.Screen
          key={tab.name}
          name={tab.name}
          options={{
            title: tab.title,
            tabBarBadge: tab.badge ? tab.badge : undefined,
            tabBarIcon: ({ focused }) => (
              <View style={[pill.base, focused && pill.active]}>
                <Ionicons name={tab.icon} size={20} color={focused ? C.blue : C.muted} />
              </View>
            ),
            tabBarLabel: ({ focused }) => (
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={CHROME_FONT_SCALE}
                style={{ fontSize: 11, fontWeight: focused ? '800' : '600', color: focused ? C.blue : C.muted }}
              >
                {tab.title}
              </Text>
            ),
          }}
        />
      ))}
      {hidden.map((name) => (
        <Tabs.Screen key={name} name={name} options={{ href: null }} />
      ))}
    </Tabs>
  );
}

const pill = StyleSheet.create({
  base: { width: 56, height: 30, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  active: {
    backgroundColor: C.white,
    shadowColor: C.navy,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 2, height: 2 },
    elevation: 3,
  },
});
