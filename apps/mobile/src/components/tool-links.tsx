/** The free tools, listed on the profile screen for everyone (signed in or not). */
import { Ionicons } from '@expo/vector-icons';
import { type Href, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Muted, SectionTitle } from '@/components/ui';
import { WEB_URL } from '@/lib/share';
import { C, S } from '@/theme';

// href = a screen in the app; url = the website's tool, opened in the in-app browser (PDF pages are drawn on a
// browser canvas, which React Native has no equivalent of).
const TOOLS: { href?: Href; url?: string; icon: keyof typeof Ionicons.glyphMap; title: string; body: string }[] = [
  { href: '/eligibility', icon: 'checkmark-done-outline', title: 'Eligibility check', body: 'What you qualify for right now' },
  { href: '/resume', icon: 'document-text-outline', title: 'Resume builder', body: 'Make a PDF resume on your phone' },
  { href: '/photo-tool', icon: 'crop-outline', title: 'Photo & signature resizer', body: 'Fit the size and KB a form asks for' },
  { url: `${WEB_URL}/tools/pdf-compressor`, icon: 'document-attach-outline', title: 'PDF compressor', body: 'Shrink a scanned PDF to the KB a form allows' },
  { href: '/community', icon: 'chatbubbles-outline', title: 'Community Q&A', body: 'Ask other candidates' },
];

// The FAQ and legal pages live on the website (legal text from the company's docx); the app opens them in the in-app browser.
const LEGAL: [string, string][] = [
  ['/faq', 'FAQs'],
  ['/terms', 'Terms of Use'],
  ['/privacy', 'Privacy Policy'],
  ['/refund-policy', 'Refunds'],
  ['/safety', 'Safety & fraud'],
  ['/grievance', 'Grievance'],
  ['/contact', 'Contact us'],
];

export function ToolLinks() {
  const router = useRouter();
  return (
    <Card style={s.card}>
      <SectionTitle>Tools</SectionTitle>
      {TOOLS.map((t) => (
        <Pressable key={t.title} accessibilityRole="button" onPress={() => (t.href ? router.push(t.href) : void WebBrowser.openBrowserAsync(t.url!))} style={s.row}>
          <Ionicons name={t.icon} size={20} color={C.blue} />
          <View style={{ flex: 1 }}>
            <Text style={s.title}>{t.title}</Text>
            <Muted>{t.body}</Muted>
          </View>
          <Ionicons name="chevron-forward" size={16} color={C.muted} />
        </Pressable>
      ))}
      <SectionTitle>Help & legal</SectionTitle>
      <View style={s.legal}>
        {LEGAL.map(([path, label]) => (
          <Text key={path} accessibilityRole="link" style={s.legalLink} onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}${path}`)}>
            {label}
          </Text>
        ))}
      </View>
    </Card>
  );
}

const s = StyleSheet.create({
  card: { padding: S.lg, alignSelf: 'stretch' },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md, paddingVertical: S.sm },
  title: { color: C.navy, fontSize: 14, fontWeight: '700' },
  legal: { flexDirection: 'row', flexWrap: 'wrap', columnGap: S.lg, rowGap: S.sm, paddingTop: S.xs },
  legalLink: { color: C.blue, fontSize: 13, fontWeight: '600', paddingVertical: 4 },
});
