/** One tappable line in a list: icon, title, a short second line, chevron. */
import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { C, R, S, card } from '../theme';

export function Row({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  subtitle?: string | null;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [card, s.row, pressed && { opacity: 0.8 }]}
    >
      {icon ? (
        <View style={s.icon}>
          <Ionicons name={icon} size={20} color={C.blue} />
        </View>
      ) : null}
      <View style={{ flex: 1, gap: 2 }}>
        <Text style={s.title}>{title}</Text>
        {subtitle ? <Text style={s.sub}>{subtitle}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

/** Lucide icon names stored on career categories → the closest Ionicons glyph. */
const CATEGORY_ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  Code: 'code-slash-outline',
  Landmark: 'business-outline',
  ShieldCheck: 'shield-checkmark-outline',
  Stethoscope: 'medkit-outline',
  Coins: 'cash-outline',
  Plane: 'airplane-outline',
  Briefcase: 'briefcase-outline',
};
export const categoryIcon = (lucide: string | null | undefined) => CATEGORY_ICON[lucide ?? ''] ?? 'school-outline';

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, padding: S.lg },
  icon: {
    width: 40,
    height: 40,
    borderRadius: R.md,
    backgroundColor: C.ice,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: C.navy, fontSize: 16, fontWeight: '700' },
  sub: { color: C.muted, fontSize: 13, lineHeight: 19 },
});
