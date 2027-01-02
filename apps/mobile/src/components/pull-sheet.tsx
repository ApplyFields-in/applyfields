/**
 * The half-page sheet: a pill on top, swipe up (or tap the pill) for full screen, swipe down for half again.
 * With `onSwipeAway` a swipe down from half closes it; forms leave it out, so a slip never loses what was typed.
 * The pill and the header are the part you drag. Lives inside a full-size parent that draws the dimmed backdrop.
 * PanResponder, not gesture-handler: it also works inside a Modal on Android.
 */
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, PanResponder, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProfileText } from '@/lib/locale';
import { sheetStop } from '@/lib/sheet-stop';
import { C } from '@/theme';

/** Half never gets smaller than this if there is room, so a form stays usable above the keyboard. */
const MIN_HALF = 480;

export function PullSheet({
  half,
  fit,
  dark,
  header,
  style,
  onSwipeAway,
  children,
}: {
  /** Height at half, as a share of the screen. */
  half: number;
  /** At half, be only as tall as the content, up to `half`. */
  fit?: boolean;
  /** Navy header. */
  dark?: boolean;
  header: ReactNode;
  style?: StyleProp<ViewStyle>;
  onSwipeAway?: () => void;
  children: ReactNode;
}) {
  const tx = useProfileText();
  const insets = useSafeAreaInsets();
  const reduce = useReducedMotion();
  const [full, setFull] = useState(false);
  const [moving, setMoving] = useState(false);
  const [area, setArea] = useState(0);
  const [halfHeight, setHalfHeight] = useState(1);
  const [visible] = useState(() => new Animated.Value(0)); // how much of the sheet is on screen, while moving
  const start = useRef({ at: 0, time: 0 });

  const cap = Math.min(area - insets.top, Math.max(area * half, MIN_HALF));
  const low = Math.max(1, Math.min(halfHeight, cap));

  function grab() {
    start.current = { at: full ? area : low, time: Date.now() };
    visible.stopAnimation((now) => {
      if (moving) start.current.at = now;
    });
    visible.setValue(start.current.at);
    setMoving(true);
  }

  function goTo(stop: number) {
    Animated.timing(visible, {
      toValue: stop,
      duration: reduce ? 0 : 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false, // height can't run on the native driver
    }).start(({ finished }) => {
      if (!finished) return; // grabbed again on the way
      if (stop === 0) return onSwipeAway?.();
      setFull(stop === area);
      setMoving(false);
    });
  }

  const on = {
    grab,
    drag: (dy: number) => visible.setValue(Math.min(area, Math.max(onSwipeAway ? 0 : low, start.current.at - dy))),
    drop: (dy: number, vy: number) => {
      const { at, time } = start.current;
      goTo(sheetStop(at, dy, Date.now() - time, vy, onSwipeAway ? [0, low, area] : [low, area]));
    },
  };
  // One responder for the sheet's whole life (a new one mid-swipe would lose the finger); it calls the latest `on`.
  const latest = useRef(on);
  useEffect(() => {
    latest.current = on;
  });
  const [pan] = useState(() =>
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > 6 && Math.abs(g.dy) > Math.abs(g.dx),
      onPanResponderGrant: () => latest.current.grab(),
      onPanResponderMove: (_, g) => latest.current.drag(g.dy),
      onPanResponderRelease: (_, g) => latest.current.drop(g.dy, g.vy),
      onPanResponderTerminate: (_, g) => latest.current.drop(g.dy, 0),
      onPanResponderTerminationRequest: () => false,
    }),
  );

  const size = moving
    ? {
        height: visible.interpolate({ inputRange: [low, low + 1], outputRange: [low, low + 1], extrapolateLeft: 'clamp' }),
        transform: [{ translateY: visible.interpolate({ inputRange: [0, low], outputRange: [low, 0], extrapolate: 'clamp' }) }],
      }
    : full
      ? { height: '100%' as const, borderTopLeftRadius: 0, borderTopRightRadius: 0 }
      : { [fit ? 'maxHeight' : 'height']: area ? cap : (`${half * 100}%` as const) };
  // Full screen reaches behind the status bar; the header slides clear of it on the last bit of the way up.
  const paddingTop = moving
    ? visible.interpolate({ inputRange: [area - insets.top - 1, area], outputRange: [0, insets.top], extrapolate: 'clamp' })
    : full
      ? insets.top
      : 0;

  return (
    <View style={s.area} pointerEvents="box-none" onLayout={(e) => setArea(e.nativeEvent.layout.height)}>
      {full && dark ? <StatusBar style="light" /> : null}
      <Animated.View
        style={[s.sheet, style, size]}
        onLayout={(e) => {
          if (!full && !moving) setHalfHeight(e.nativeEvent.layout.height);
        }}
      >
        <Animated.View {...pan.panHandlers} style={[{ paddingTop }, dark && { backgroundColor: C.navy }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={tx(full ? 'sheet_half' : 'sheet_full')}
            onPress={() => {
              grab();
              goTo(full ? low : area);
            }}
            style={s.grip}
          >
            <View style={[s.pill, dark && { backgroundColor: 'rgba(255,255,255,0.7)' }]} />
          </Pressable>
          {header}
        </Animated.View>
        {children}
      </Animated.View>
    </View>
  );
}

const s = StyleSheet.create({
  area: { flex: 1, justifyContent: 'flex-end' },
  sheet: { width: '100%', borderTopLeftRadius: 24, borderTopRightRadius: 24, overflow: 'hidden' },
  grip: { minHeight: 28, alignItems: 'center', justifyContent: 'center' },
  pill: { width: 44, height: 5, borderRadius: 3, backgroundColor: C.slate },
});
