/**
 * Three tabs, no more: find a career, follow your path, ask a question. The bar slides away while you
 * scroll down, a sideways swipe changes tab, press and hold a tab for shortcuts (components/tab-motion.tsx).
 */
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { HidingTabBar, SwipeTabs, openTabMenu, type TabMenus } from '@/components/tab-motion';
import { C } from '@/theme';

const TABS = [
  { name: 'index', title: 'Discover', icon: 'compass-outline', active: 'compass' },
  { name: 'path', title: 'My path', icon: 'trail-sign-outline', active: 'trail-sign' },
  { name: 'ask', title: 'Ask', icon: 'chatbubble-ellipses-outline', active: 'chatbubble-ellipses' },
] as const;

const MENUS: TabMenus = {
  index: { title: 'Discover', items: [{ label: 'Find my career (2 questions)', icon: 'help-buoy-outline', href: '/quiz' }] },
  path: { title: 'My path', items: [{ label: 'Find my career (2 questions)', icon: 'help-buoy-outline', href: '/quiz' }] },
};

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <HidingTabBar {...props} menus={MENUS} />}
      screenLayout={({ children, navigation }) => <SwipeTabs navigation={navigation}>{children}</SwipeTabs>}
      screenListeners={({ route }) => ({ tabLongPress: () => openTabMenu(route.name) })}
      screenOptions={{
        // Tabs slide in from the side they are on, whether tapped or swiped to.
        animation: 'shift',
        headerStyle: { backgroundColor: C.canvas },
        headerShadowVisible: false,
        headerTintColor: C.navy,
        headerTitleStyle: { fontWeight: '800' },
        sceneStyle: { backgroundColor: C.canvas },
        tabBarActiveTintColor: C.navy,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
        tabBarStyle: { backgroundColor: C.white, borderTopColor: C.line },
      }}
    >
      {TABS.map((t) => (
        <Tabs.Screen
          key={t.name}
          name={t.name}
          options={{
            title: t.title,
            tabBarLabel: t.title,
            tabBarIcon: ({ focused, size }) => (
              <Ionicons name={focused ? t.active : t.icon} size={size} color={focused ? C.navy : C.muted} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
