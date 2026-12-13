/** The free tools, listed on the profile screen for everyone (signed in or not). */
import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Muted, SectionTitle } from '@/components/ui';
import { C, S } from '@/theme';

const TOOLS: { href: Href; icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { href: '/eligibility', icon: 'checkmark-done-outline', title: 'Eligibility check', body: 'What you qualify for right now' },
  { href: '/resume', icon: 'document-text-outline', title: 'Resume builder', body: 'Make a PDF resume on your phone' },
  { href: '/photo-tool', icon: 'crop-outline', title: 'Photo & signature resizer', body: 'Fit the size and KB a form asks for' },
  { href: '/community', icon: 'chatbubbles-outline', title: 'Community Q&A', body: 'Ask other candidates' },
];

export function ToolLinks() {
  const router = useRouter();
  return (
    <Card style={s.card}>
      <SectionTitle>Tools</SectionTitle>
      {TOOLS.map((t) => (
        <Pressable key={t.title} accessibilityRole="button" onPress={() => router.push(t.href)} style={s.row}>
          <Ionicons name={t.icon} size={20} color={C.blue} />
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{t.title}</Text>
            <Muted>{t.body}</Muted>
          </View>
          <Ionicons name="chevron-forward" size={16} color={C.muted} />
        </Pressable>
      ))}
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: S.lg, alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.sm },
  title: { color: C.navy, fontSize: 14, fontWeight: '700' },
});
