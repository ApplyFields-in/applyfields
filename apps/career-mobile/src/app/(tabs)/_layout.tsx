/** Three tabs, no more: find a career, follow your path, ask a question. */
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';

import { C } from '@/theme';

const TABS = [
  { name: 'index', title: 'Discover', icon: 'compass-outline', active: 'compass' },
  { name: 'path', title: 'My path', icon: 'trail-sign-outline', active: 'trail-sign' },
  { name: 'ask', title: 'Ask', icon: 'chatbubble-ellipses-outline', active: 'chatbubble-ellipses' },
] as const;

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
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
