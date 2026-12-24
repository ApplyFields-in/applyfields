/**
 * The 6-digit code box, same look as the website's (apps/web/src/components/otp-input.tsx): one dark
 * pill, digits roll up as you type, "Paste code" under it. One real TextInput sits over the pill, so
 * typing, backspace and SMS autofill are native; the digits you see are drawn from `value`.
 *
 * status (from the screen): checking → a sheen runs across · success → green pill, a ring spins into
 * a tick · error → the pill shakes, the phone buzzes, the digits drop out and the box clears.
 * Any change through onChange should set status back to 'idle'.
 *
 * ponytail: the same file is copied into mobile, partner-mobile, admin-mobile and career-mobile (like
 * api.ts); edit one, copy to all. Needs expo-clipboard and android.permission.VIBRATE in app.json.
 */
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useEffectEvent, useRef, useState, type ComponentRef } from 'react';
import {
  AccessibilityInfo,
  ActivityIndicator,
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  Vibration,
  View,
} from 'react-native';
import { C } from '../theme';

export type OtpStatus = 'idle' | 'checking' | 'success' | 'error';

const NAVY = C.navy;
const BLUE = C.blue;
const GREEN = C.good;
const RED = C.bad;
const MUTED = C.muted;

/** How long the success tick takes; wait this long before leaving the screen. */
export const OTP_SUCCESS_MS = 900;
export const otpPause = () => new Promise<void>((r) => setTimeout(r, OTP_SUCCESS_MS));

interface Props {
  value: string;
  onChange: (code: string) => void;
  status?: OtpStatus;
  /** Called once when the last digit goes in (typed, pasted or autofilled). */
  onComplete?: () => void;
  disabled?: boolean;
  length?: number;
  label?: string;
  /** A link on the right under the box while idle, e.g. Resend code. */
  action?: { label: string; onPress: () => void };
}

export function OtpInput({
  value,
  onChange,
  status = 'idle',
  onComplete,
  disabled = false,
  length = 6,
  label,
  action,
}: Props) {
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const [focused, setFocused] = useState(false);
  const [width, setWidth] = useState(0);
  const reduce = useReduceMotion();
  const busy = disabled || status === 'checking' || status === 'success';
  const full = value.length === length;

  const [shake] = useState(() => new Animated.Value(0));
  const [sheen] = useState(() => new Animated.Value(0));
  const [green] = useState(() => new Animated.Value(0));

  const set = (raw: string) => onChange(raw.replace(/\D/g, '').slice(0, length));

  const complete = useEffectEvent(() => {
    if (status === 'idle' && !disabled) onComplete?.();
  });
  useEffect(() => {
    if (full) complete();
  }, [full]);

  // Wrong code: shake + buzz, then clear and put the cursor back once the digits have dropped.
  const clear = useEffectEvent(() => {
    onChange('');
    input.current?.focus();
  });
  useEffect(() => {
    if (status === 'checking') {
      sheen.setValue(0);
      const loop = Animated.loop(
        Animated.timing(sheen, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      );
      loop.start();
      return () => loop.stop();
    }
    if (status === 'success') {
      Animated.timing(green, { toValue: 1, duration: reduce ? 0 : 250, useNativeDriver: true }).start();
      return () => green.setValue(0);
    }
    if (status === 'error') {
      Vibration.vibrate(Platform.OS === 'android' ? [0, 60, 40, 60] : 400);
      const kick = (to: number) =>
        Animated.timing(shake, { toValue: to, duration: reduce ? 0 : 55, useNativeDriver: true });
      Animated.sequence([kick(-10), kick(9), kick(-7), kick(5), kick(-3), kick(0)]).start();
      const t = setTimeout(clear, reduce ? 0 : 650);
      return () => clearTimeout(t);
    }
  }, [status, reduce, sheen, green, shake]);

  async function paste() {
    set(await Clipboard.getStringAsync().catch(() => ''));
    input.current?.focus();
  }

  const half = Math.ceil(length / 2);
  const active = Math.min(value.length, length - 1);

  return (
    <View style={{ gap: 8 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <Animated.View
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
        style={[s.pill, focused && status === 'idle' && s.pillFocused, { transform: [{ translateX: shake }] }]}
      >
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: GREEN, opacity: green }]} />
        {status === 'checking' ? (
          <Animated.View
            pointerEvents="none"
            style={[
              s.sheen,
              {
                transform: [
                  { translateX: sheen.interpolate({ inputRange: [0, 1], outputRange: [-80, width + 80] }) },
                  { rotate: '20deg' },
                ],
              },
            ]}
          />
        ) : null}

        {status === 'success' ? (
          <SuccessTick reduce={reduce} />
        ) : (
          <View style={s.row} pointerEvents="none">
            {Array.from({ length }, (_, i) => [
              i === half ? <View key="mid" style={s.mid} /> : null,
              <View key={i} style={s.slot}>
                  {value[i] ? (
                    <Digit
                      key={`${i}-${value[i]}`}
                      digit={value[i]}
                      dropping={status === 'error' && full}
                      delay={i * 35}
                      reduce={reduce}
                    />
                  ) : focused && !busy && i === active ? (
                    <Caret reduce={reduce} />
                  ) : (
                    <View style={s.empty} />
                  )}
              </View>,
            ])}
          </View>
        )}

        <TextInput
          ref={input}
          value={value}
          // Kept editable while checking so the keyboard stays up; typing is ignored until it's done.
          onChangeText={(t) => {
            if (!busy) set(t);
          }}
          autoFocus
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
          maxLength={length}
          caretHidden
          selectionColor="transparent"
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          accessibilityLabel={`Verification code, ${length} digits`}
          style={s.hidden}
        />
      </Animated.View>

      <View style={s.under}>
        <Pressable
          accessibilityRole="button"
          onPress={() => void paste()}
          disabled={busy}
          hitSlop={8}
          style={[s.inline, { opacity: busy ? 0.4 : 1 }]}
        >
          <Ionicons name="clipboard-outline" size={16} color={MUTED} />
          <Text style={s.paste}>Paste code</Text>
        </Pressable>
        <View accessibilityLiveRegion="polite">
          {status === 'checking' ? (
            <View style={s.inline}>
              <ActivityIndicator size="small" color={MUTED} />
              <Text style={s.paste}>Checking…</Text>
            </View>
          ) : status === 'success' ? (
            <Text style={[s.statusText, { color: GREEN }]}>Verified</Text>
          ) : status === 'error' ? (
            <Text style={[s.statusText, { color: RED }]}>Wrong code</Text>
          ) : action ? (
            <Pressable accessibilityRole="button" onPress={action.onPress} disabled={disabled} hitSlop={8}>
              <Text style={[s.statusText, { color: BLUE }]}>{action.label}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

/** One digit: rolls up when typed, drops and tips over on a wrong code. */
function Digit({ digit, dropping, delay, reduce }: { digit: string; dropping: boolean; delay: number; reduce: boolean }) {
  const [enter] = useState(() => new Animated.Value(reduce ? 1 : 0));
  const [drop] = useState(() => new Animated.Value(0));
  useEffect(() => {
    Animated.timing(enter, { toValue: 1, duration: 220, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [enter]);
  useEffect(() => {
    if (dropping) {
      Animated.timing(drop, { toValue: 1, duration: reduce ? 0 : 420, delay: reduce ? 0 : delay, easing: Easing.in(Easing.quad), useNativeDriver: true }).start();
    }
  }, [dropping, drop, delay, reduce]);
  return (
    <Animated.Text
      style={[
        s.digit,
        {
          opacity: Animated.multiply(enter, drop.interpolate({ inputRange: [0, 1], outputRange: [1, 0] })),
          transform: [
            { translateY: enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) },
            { translateY: drop.interpolate({ inputRange: [0, 1], outputRange: [0, 44] }) },
            { rotate: drop.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '18deg'] }) },
          ],
        },
      ]}
    >
      {digit}
    </Animated.Text>
  );
}

function Caret({ reduce }: { reduce: boolean }) {
  const [blink] = useState(() => new Animated.Value(1));
  useEffect(() => {
    if (reduce) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(blink, { toValue: 0, duration: 0, delay: 500, useNativeDriver: true }),
        Animated.timing(blink, { toValue: 1, duration: 0, delay: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [blink, reduce]);
  return <Animated.View style={[s.caret, { opacity: blink }]} />;
}

/** A ring that spins once, then a tick pops in. */
function SuccessTick({ reduce }: { reduce: boolean }) {
  const [spin] = useState(() => new Animated.Value(reduce ? 1 : 0));
  const [tick] = useState(() => new Animated.Value(reduce ? 1 : 0));
  useEffect(() => {
    if (reduce) return;
    Animated.sequence([
      Animated.timing(spin, { toValue: 1, duration: 550, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(tick, { toValue: 1, friction: 5, tension: 160, useNativeDriver: true }),
    ]).start();
  }, [spin, tick, reduce]);
  return (
    <View style={s.tickWrap}>
      <Animated.View
        style={[
          s.ring,
          {
            opacity: tick.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
            transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }],
          },
        ]}
      />
      <Animated.View style={{ position: 'absolute', opacity: tick, transform: [{ scale: tick }] }}>
        <Ionicons name="checkmark-circle-outline" size={44} color="#fff" />
      </Animated.View>
    </View>
  );
}

function useReduceMotion(): boolean {
  const [reduce, setReduce] = useState(false);
  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setReduce);
    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduce);
    return () => sub.remove();
  }, []);
  return reduce;
}

const s = StyleSheet.create({
  label: { color: NAVY, fontSize: 14, fontWeight: '600' },
  pill: {
    height: 64,
    borderRadius: 32,
    backgroundColor: NAVY,
    paddingHorizontal: 18,
    justifyContent: 'center',
    overflow: 'hidden',
    shadowColor: NAVY,
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 6,
  },
  pillFocused: { borderWidth: 3, borderColor: `${C.blue}59` },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  slot: { width: 30, height: 44, alignItems: 'center', justifyContent: 'center', overflow: 'visible' },
  digit: { color: '#fff', fontSize: 26, fontWeight: '700', fontVariant: ['tabular-nums'] },
  empty: { width: 16, height: 2, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.25)' },
  mid: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  caret: { width: 2, height: 28, borderRadius: 1, backgroundColor: BLUE },
  sheen: { position: 'absolute', top: -20, bottom: -20, width: 60, backgroundColor: 'rgba(255,255,255,0.14)' },
  tickWrap: { alignItems: 'center', justifyContent: 'center', height: 48 },
  ring: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: '#fff',
    borderTopColor: 'transparent',
  },
  hidden: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, color: 'transparent', backgroundColor: 'transparent', fontSize: 1, opacity: 0.02 },
  under: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, paddingHorizontal: 6 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  paste: { color: MUTED, fontSize: 14, fontWeight: '600' },
  statusText: { fontSize: 14, fontWeight: '700' },
});
