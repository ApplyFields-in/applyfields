/**
 * Bottom bar motion and menus. The same file lives in all four apps (mobile, partner-mobile,
 * admin-mobile, career-mobile); only the imports of `@/theme` differ. Rules: @applyfields/types/src/tab-motion.
 * - HidingTabBar: the bar floats over the screens and slides away while you scroll down, back
 *   when you scroll up, reach the top, or change tab. Never hides with a screen reader on.
 *   Press and hold a tab to open its menu (`menus`, opened by the navigator's tabLongPress).
 * - useTabScroll: for a tab screen's own ScrollView (Page): drives the bar + room under the content.
 * - TabFlatList: a FlatList for tab screens, wired the same way.
 * - SwipeTabs: wraps each tab screen; a sideways swipe moves to the next/previous tab.
 * - useFollowTabBar: for things floating above the bar, so they move with it.
 * - MenuSheet: the bottom sheet the tab menus use, also usable on its own (header avatar).
 */
import { Ionicons } from '@expo/vector-icons';
import { START_TRACK, swipeTarget, trackScroll } from '@applyfields/types/src/tab-motion';
import { useRouter, type Href } from 'expo-router';
import { BottomTabBar, BottomTabBarHeightContext, type BottomTabBarProps } from 'expo-router/tabs';
import { useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from 'react';
import {
  AccessibilityInfo,
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
  type FlatListProps,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { makeMutable, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { C, S } from '@/theme';

// ---------------------------------------------------------------- shared state (one bar per app)

/** 0 = bar showing, 1 = bar hidden. */
const barHidden = makeMutable(0);
let barTarget = 0;
let screenReader = false;

function setBarHidden(hidden: boolean) {
  const v = hidden && !screenReader ? 1 : 0;
  if (v === barTarget) return; // only animate when the direction changes
  barTarget = v;
  barHidden.value = withTiming(v, { duration: 220 });
}

/** Tiny store for plain values the screens read (bar height incl. its margins, which menu is open). */
function store<T>(initial: T) {
  let value = initial;
  const subs = new Set<() => void>();
  return {
    get: () => value,
    set: (v: T) => {
      if (v === value) return;
      value = v;
      subs.forEach((fn) => fn());
    },
    subscribe: (fn: () => void) => {
      subs.add(fn);
      return () => void subs.delete(fn);
    },
  };
}
const barSpace = store(0);
const openMenu = store<string | null>(null);
const useStore = <T,>(s: ReturnType<typeof store<T>>) => useSyncExternalStore(s.subscribe, s.get, s.get);

/** For the navigator's `screenListeners`: tabLongPress → open that tab's menu. */
export const openTabMenu = (routeName: string) => openMenu.set(routeName);

// ---------------------------------------------------------------- the bar

export type TabMenuItem = { label: string; icon: keyof typeof Ionicons.glyphMap; href: Href };
export type TabMenus = Record<string, { title: string; items: TabMenuItem[] }>;

export function HidingTabBar({ menus = {}, ...props }: BottomTabBarProps & { menus?: TabMenus }) {
  const router = useRouter();
  const height = useStore(barSpace);
  const menuFor = useStore(openMenu);
  const menu = menuFor ? menus[menuFor] : undefined;

  // A newly opened tab always starts with the bar showing.
  useEffect(() => setBarHidden(false), [props.state.index]);

  // Screen reader users move through the bar, so it never hides for them.
  useEffect(() => {
    const apply = (on: boolean) => {
      screenReader = on;
      if (on) setBarHidden(false);
    };
    void AccessibilityInfo.isScreenReaderEnabled().then(apply);
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', apply);
    return () => sub.remove();
  }, []);

  const slide = useAnimatedStyle(() => ({ transform: [{ translateY: barHidden.value * height }] }), [height]);
  return (
    <>
      <Animated.View style={[st.bar, slide]} onLayout={(e) => barSpace.set(Math.ceil(e.nativeEvent.layout.height))}>
        <BottomTabBar {...props} />
      </Animated.View>
      <MenuSheet
        visible={Boolean(menu?.items.length)}
        title={menu?.title ?? ''}
        items={menu?.items ?? []}
        onClose={() => openMenu.set(null)}
        onPick={(item) => {
          openMenu.set(null);
          router.push(item.href);
        }}
      />
    </>
  );
}

// ---------------------------------------------------------------- scrolling screens

/** For a tab screen's own ScrollView: { onScroll, space } inside a tab, null on other screens. */
export function useTabScroll() {
  const inTabs = useContext(BottomTabBarHeightContext) !== undefined;
  const space = useStore(barSpace);
  const track = useRef(START_TRACK);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, layoutMeasurement, contentSize } = e.nativeEvent;
    const r = trackScroll(track.current, contentOffset.y, layoutMeasurement.height, contentSize.height);
    track.current = r.track;
    if (r.bar) setBarHidden(r.bar === 'hide');
  }, []);
  return inTabs ? { onScroll, space } : null;
}

/** FlatList for a tab screen. The bar floats over the list, so the last item gets room below it. */
export function TabFlatList<T>({ onScroll, contentContainerStyle, ...rest }: FlatListProps<T>) {
  const tab = useTabScroll();
  return (
    <FlatList
      {...rest}
      scrollEventThrottle={16}
      onScroll={(e) => {
        tab?.onScroll(e);
        onScroll?.(e);
      }}
      contentContainerStyle={[contentContainerStyle, tab && { paddingBottom: tab.space + S.lg }]}
    />
  );
}

/** For a button floating above the bar: sit above it, and drop down with it when it hides. */
export function useFollowTabBar() {
  const barHeight = useStore(barSpace);
  const follow = useAnimatedStyle(() => ({ transform: [{ translateY: barHidden.value * barHeight }] }), [barHeight]);
  return { barHeight, follow };
}

// ---------------------------------------------------------------- swipe between tabs

const NONE: string[] = [];

type TabNavigation = {
  getState: () => { index: number; routes: { name: string }[] };
  navigate: (name: string) => void;
};

/**
 * Sideways swipe between tabs. Starts only on a clearly horizontal drag (24 px across before
 * 14 px down), so vertical scrolling and sideways chip rows keep working. The screen follows the
 * finger a little, then the tab changes with the navigator's shift animation. Routes hidden from
 * the bar (href: null) are skipped.
 */
export function SwipeTabs({
  navigation,
  hidden = NONE,
  children,
}: {
  navigation: TabNavigation;
  hidden?: string[];
  children: ReactNode;
}) {
  const dx = useSharedValue(0);
  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-24, 24])
        .failOffsetY([-14, 14])
        .runOnJS(true)
        .onUpdate((e) => {
          dx.value = e.translationX * 0.25;
        })
        .onEnd((e) => {
          const { index, routes } = navigation.getState();
          const shown = routes.filter((r) => !hidden.includes(r.name));
          const at = shown.findIndex((r) => r.name === routes[index]?.name);
          const next = at < 0 ? null : swipeTarget(at, shown.length, e.translationX, e.velocityX);
          if (next !== null) navigation.navigate(shown[next].name);
        })
        .onFinalize(() => {
          dx.value = withSpring(0, { damping: 20, stiffness: 220 });
        }),
    [dx, navigation, hidden],
  );
  const follow = useAnimatedStyle(() => ({ transform: [{ translateX: dx.value }] }));
  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[st.screen, follow]}>{children}</Animated.View>
    </GestureDetector>
  );
}

// ---------------------------------------------------------------- menu sheet

export function MenuSheet({
  visible,
  title,
  items,
  onClose,
  onPick,
}: {
  visible: boolean;
  title: string;
  items: TabMenuItem[];
  onClose: () => void;
  onPick: (item: TabMenuItem) => void;
}) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={st.backdrop} onPress={onClose} accessibilityLabel="Close menu" />
      <View style={[st.sheet, { paddingBottom: insets.bottom + S.md }]} accessibilityViewIsModal>
        <View style={st.grip} />
        <Text style={st.title} accessibilityRole="header">
          {title}
        </Text>
        {items.map((item) => (
          <Pressable
            key={item.label}
            accessibilityRole="button"
            onPress={() => onPick(item)}
            style={({ pressed }) => [st.item, pressed && { backgroundColor: C.canvas }]}
          >
            <Ionicons name={item.icon} size={20} color={C.navy} />
            <Text style={st.itemText}>{item.label}</Text>
            <Ionicons name="chevron-forward" size={18} color={C.muted} />
          </Pressable>
        ))}
      </View>
    </Modal>
  );
}

const st = StyleSheet.create({
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  screen: { flex: 1 },
  backdrop: { flex: 1, backgroundColor: 'rgba(8, 32, 70, 0.35)' },
  sheet: {
    backgroundColor: C.white,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingHorizontal: S.md,
    paddingTop: S.sm,
  },
  grip: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: C.line, marginBottom: S.sm },
  title: { color: C.muted, fontSize: 13, fontWeight: '700', paddingHorizontal: S.sm, paddingBottom: S.xs },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    minHeight: 48,
    paddingHorizontal: S.sm,
    borderRadius: 12,
  },
  itemText: { flex: 1, color: C.navy, fontSize: 15, fontWeight: '600' },
});
