/**
 * Opening animation, once per cold start: the logo's three blocks open up, click back together and
 * the app shows through. It starts as the native splash (same logo, size and background as app.json),
 * so the hand-off has no jump. The app keeps loading underneath; a tap skips it.
 * Skipped under Reduce Motion. Same file in all five apps (only the path, size and background differ).
 */
import * as SplashScreen from 'expo-splash-screen';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Pressable, StyleSheet, View } from 'react-native';

/** expo-splash-screen `imageWidth` in app.json. */
const SIZE = 160;
const BACKGROUND = '#f0f4f8';
// Made by assets/logos/mark/build-splash.mjs (outside git). `x`/`y`: how far the block opens, as a
// share of SIZE. `back`: when it starts coming back, in ms.
const LEFT = { x: -0.124, y: 0.068, back: 570 };
const PARTS = [
  { source: require('../../assets/splash/left.png'), ...LEFT },
  { source: require('../../assets/splash/swoosh.png'), ...LEFT, swoosh: true },
  { source: require('../../assets/splash/top-right.png'), x: 0.116, y: -0.104, back: 650 },
  { source: require('../../assets/splash/bottom-right.png'), x: 0.148, y: 0.08, back: 730 },
];

void SplashScreen.preventAutoHideAsync().catch(() => {});
// Android fades the native splash for 400 ms by default, which would hide the start of the animation.
SplashScreen.setOptions({ duration: 0, fade: false });

export function SplashIntro() {
  const [done, setDone] = useState(false);
  const [opacity] = useState(() => new Animated.Value(1));
  const [swoosh] = useState(() => new Animated.Value(1));
  /** 0 = in place, 1 = open. */
  const [open] = useState(() => PARTS.map(() => new Animated.Value(0)));
  const loaded = useRef(0);

  const finish = useCallback(() => {
    Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(() => setDone(true));
  }, [opacity]);

  const start = useCallback(async () => {
    const still = await AccessibilityInfo.isReduceMotionEnabled().catch(() => false);
    await SplashScreen.hideAsync().catch(() => {});
    if (still) return setDone(true);
    const to = (value: Animated.Value, toValue: number, duration: number, delay = 0, easing = Easing.out(Easing.cubic)) =>
      Animated.timing(value, { toValue, duration, delay, easing, useNativeDriver: true });
    // Android draws nothing until the splash is hidden: let the first frame paint before moving (60 ms).
    Animated.sequence([
      Animated.delay(60),
      Animated.parallel([
        ...PARTS.map((p, i) =>
          Animated.sequence([to(open[i], 1, 370), to(open[i], 0, 420, p.back - 370, Easing.out(Easing.back(1.1)))]),
        ),
        Animated.sequence([to(swoosh, 0, 270), to(swoosh, 1, 370, 700)]),
      ]),
    ]).start(({ finished }) => finished && finish());
  }, [finish, open, swoosh]);

  // Never leave anyone stuck on the splash if a picture fails to load.
  useEffect(() => {
    const timer = setTimeout(() => {
      void SplashScreen.hideAsync().catch(() => {});
      finish();
    }, 4000);
    return () => clearTimeout(timer);
  }, [finish]);

  if (done) return null;
  return (
    <Animated.View style={[StyleSheet.absoluteFill, { opacity, backgroundColor: BACKGROUND, zIndex: 100 }]}>
      <Pressable style={s.centre} onPress={finish} accessibilityRole="button" accessibilityLabel="Skip intro">
        <View style={s.logo}>
          {PARTS.map((p, i) => (
            <Animated.Image
              key={i}
              source={p.source}
              fadeDuration={0}
              onLoad={() => {
                loaded.current += 1;
                if (loaded.current === PARTS.length) void start();
              }}
              style={[
                s.part,
                {
                  opacity: 'swoosh' in p ? swoosh : 1,
                  transform: [
                    { translateX: Animated.multiply(open[i], p.x * SIZE) },
                    { translateY: Animated.multiply(open[i], p.y * SIZE) },
                  ],
                },
              ]}
            />
          ))}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  logo: { width: SIZE, height: SIZE },
  part: { position: 'absolute', width: SIZE, height: SIZE },
});
