/** The handful of shared pieces every screen is built from. */
import { Ionicons } from '@expo/vector-icons';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';

import { ScrollView as GestureScrollView } from 'react-native-gesture-handler';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { C, CHROME_FONT_SCALE, R, S, TAP, card, column } from '../theme';
import { Spinner } from './animated-icons';
import { BoyArt, type BoyPose } from './boy-art';

/**
 * True when the screen is effectively narrow: a 320pt phone, or a normal phone
 * with large system text (390pt at 1.3x font reads like 300pt). Layouts that
 * put two controls side by side should stack them when this is true.
 */
export function useCompact(): boolean {
  const { width, fontScale } = useWindowDimensions();
  return width / Math.max(fontScale, 1) < 360;
}

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[card, style]}>{children}</View>;
}

export function Title({ children, style, ...rest }: TextProps) {
  return (
    <Text style={[s.title, style]} {...rest}>
      {children}
    </Text>
  );
}

export function Muted({ children, style, ...rest }: TextProps) {
  return (
    <Text style={[s.muted, style]} {...rest}>
      {children}
    </Text>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={s.section}>{children}</Text>;
}

export function Badge({ label, color }: { label: string; color: string }) {
  return (
    <View style={[s.badge, { backgroundColor: `${color}1a`, borderColor: `${color}55` }]}>
      <Text style={[s.badgeText, { color }]} maxFontSizeMultiplier={CHROME_FONT_SCALE}>
        {label}
      </Text>
    </View>
  );
}

const SHAKE = Object.fromEntries(
  [0, -6, 5, -4, 3, -2, 0].map((translateX, i) => [`${i * 12}%`, { transform: [{ translateX }] }]),
);

/** Shakes softly once when it appears, like the website's error messages. */
export function Shake({ children }: { children: React.ReactNode }) {
  const reduce = useReducedMotion();
  return <Animated.View style={reduce ? undefined : { animationName: SHAKE, animationDuration: '500ms' }}>{children}</Animated.View>;
}

export function ErrorText({ children }: { children: React.ReactNode }) {
  return (
    <Shake>
      <Text accessibilityRole="alert" accessibilityLiveRegion="assertive" style={s.error}>{children}</Text>
    </Shake>
  );
}

/** A horizontal row of filter pills. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  // The gesture library's ScrollView: it starts scrolling before a tab swipe would (tab-motion.tsx).
  return (
    <GestureScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      // ScrollView defaults to flexGrow/flexShrink 1. Pin the row to its content
      // height, or a tall layout (large text) squeezes it and clips the labels.
      style={[column, { flexGrow: 0, flexShrink: 0 }]}
      contentContainerStyle={s.chipRow}
      keyboardShouldPersistTaps="handled"
    >
      {options.map((o) => {
        const active = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(o.value)}
            hitSlop={{ top: 6, bottom: 6 }}
            style={[s.chip, active && s.chipActive]}
          >
            <Text
              style={[s.chipText, active && s.chipTextActive]}
              maxFontSizeMultiplier={CHROME_FONT_SCALE}
            >
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </GestureScrollView>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconNode,
  disabled,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  icon?: keyof typeof Ionicons.glyphMap;
  /** An animated icon instead of `icon`; gets the button's text colour. */
  iconNode?: (color: string) => React.ReactNode;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const tone =
    variant === 'primary'
      ? { bg: C.blue, fg: C.white }
      : variant === 'danger'
        ? { bg: `${C.bad}14`, fg: C.bad }
        : { bg: C.white, fg: C.navy };
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        s.button,
        { backgroundColor: tone.bg, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 },
        // Secondary sits on the canvas background, so it needs an edge to read as a button.
        variant === 'secondary' && { borderWidth: 1, borderColor: C.line },
        style,
      ]}
    >
      {iconNode ? iconNode(tone.fg) : icon ? <Ionicons name={icon} size={16} color={tone.fg} /> : null}
      {/* Wraps onto a second line instead of clipping when space or text size runs out. */}
      <Text
        style={[s.buttonText, { color: tone.fg }]}
        numberOfLines={2}
        maxFontSizeMultiplier={CHROME_FONT_SCALE}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Loading({ label = 'Loading…' }: { label?: string }) {
  return (
    <View style={s.centre}>
      <Spinner size={32} color={C.blue} />
      <Muted style={{ marginTop: S.md }}>{label}</Muted>
    </View>
  );
}

export function Empty({
  icon = 'search-outline',
  pose,
  title,
  body,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  /** The boy instead of the icon. Only on the canvas colour, not inside a Card. */
  pose?: BoyPose;
  title: string;
  body?: string;
}) {
  return (
    <View style={s.centre}>
      {pose ? <BoyArt pose={pose} /> : <Ionicons name={icon} size={40} color={C.line} />}
      <Text style={[s.title, { marginTop: S.md, textAlign: 'center' }]}>{title}</Text>
      {body ? <Muted style={{ marginTop: S.xs, textAlign: 'center' }}>{body}</Muted> : null}
    </View>
  );
}

const s = StyleSheet.create({
  title: { color: C.navy, fontSize: 16, fontWeight: '700' },
  muted: { color: C.muted, fontSize: 13, lineHeight: 19 },
  error: { color: C.bad, fontSize: 13, fontWeight: '600' },
  section: {
    color: C.navy,
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: S.sm,
  },
  badge: {
    paddingHorizontal: S.sm,
    paddingVertical: 3,
    borderRadius: R.pill,
    borderWidth: 1,
    alignSelf: 'flex-start',
  },
  badgeText: { fontSize: 11, fontWeight: '700' },
  chipRow: { gap: S.sm, paddingHorizontal: S.lg, paddingVertical: S.sm },
  chip: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: S.md,
    paddingVertical: S.sm,
    borderRadius: R.pill,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  chipActive: {
    backgroundColor: C.blue,
    borderColor: C.blue,
    shadowColor: C.blue,
    shadowOpacity: 0.2,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  chipText: { color: '#5B6B82', fontSize: 13, fontWeight: '600' },
  chipTextActive: { color: C.white, fontWeight: '700' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
    minHeight: TAP,
    paddingVertical: S.sm,
    paddingHorizontal: S.lg,
    borderRadius: R.md,
  },
  buttonText: { fontSize: 14, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: S.xl, gap: 2 },
});
