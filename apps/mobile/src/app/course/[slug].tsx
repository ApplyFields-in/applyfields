/** One course (GET /career/courses/:slug): what it is, who can join, where it leads, and the colleges offering it. */
import type { CourseDetail } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Card, Empty, Loading, Muted, SectionTitle } from '@/components/ui';
import { courseDuration } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, S, column } from '@/theme';

export default function CourseScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, loading, error } = useApi<CourseDetail>(slug ? `/career/courses/${slug}` : null);
  const insets = useSafeAreaInsets();
  const router = useRouter();

  if (loading) return <Loading />;
  if (!data) return <Empty icon="cloud-offline-outline" title="Could not open this course" body={error ?? undefined} />;

  const facts = [
    ['Level', data.level.toUpperCase()],
    ['Stream', data.stream],
    ['Duration', data.duration_months ? courseDuration(data.duration_months) : null],
    ['Minimum qualification', data.min_qualification],
  ].filter((f): f is [string, string] => !!f[1]);

  return (
    <ScrollView contentContainerStyle={[column, s.page, { paddingBottom: S.xxl + insets.bottom }]}>
      <Badge label={data.level.toUpperCase()} color={C.blue} />
      <Text style={s.h1}>{data.name}</Text>
      {data.description ? <Text style={s.body}>{data.description}</Text> : null}

      <Card style={s.card}>
        <SectionTitle>At a glance</SectionTitle>
        {facts.map(([k, v]) => (
          <View key={k} style={s.row}>
            <Text style={s.rowKey}>{k}</Text>
            <Text style={s.rowValue}>{v}</Text>
          </View>
        ))}
      </Card>

      {data.eligibility_text ? (
        <Card style={s.card}>
          <SectionTitle>Who can apply</SectionTitle>
          <Text style={s.body}>{data.eligibility_text}</Text>
        </Card>
      ) : null}

      {data.career_outcomes || data.careers.length ? (
        <Card style={s.card}>
          <SectionTitle>Where it leads</SectionTitle>
          {data.career_outcomes ? <Text style={s.body}>{data.career_outcomes}</Text> : null}
          {data.careers.map((c) => (
            <LinkRow key={c.slug} icon="compass-outline" text={c.title} onPress={() => router.push(`/career/${c.slug}`)} />
          ))}
        </Card>
      ) : null}

      {data.skills_developed.length ? (
        <Card style={s.card}>
          <SectionTitle>Skills you build</SectionTitle>
          <View style={s.pills}>
            {data.skills_developed.map((k) => (
              <Text key={k} style={s.pill}>
                {k}
              </Text>
            ))}
          </View>
        </Card>
      ) : null}

      {data.exams.length ? (
        <Card style={s.card}>
          <SectionTitle>Entrance exams</SectionTitle>
          {data.exams.map((e) => (
            <View key={e.slug} style={s.linkRow}>
              <Ionicons name="document-text-outline" size={15} color={C.blue} />
              <Text style={s.body}>{e.title}</Text>
            </View>
          ))}
        </Card>
      ) : null}

      {data.institutions.length ? (
        <Card style={s.card}>
          <SectionTitle>Colleges offering it</SectionTitle>
          {data.institutions.map((i) => (
            <Pressable
              key={i.slug}
              accessibilityRole="button"
              onPress={() => router.push(`/college/${i.slug}`)}
              style={s.college}
            >
              <View style={{ flex: 1 }}>
                <Text style={s.collegeName}>{i.name}</Text>
                <Muted>
                  {[
                    [i.city, i.state_code].filter(Boolean).join(', '),
                    i.fees_text,
                    i.seats ? `${i.seats} seats` : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')}
                </Muted>
              </View>
              <Ionicons name="chevron-forward" size={16} color={C.muted} />
            </Pressable>
          ))}
        </Card>
      ) : null}
    </ScrollView>
  );
}

function LinkRow({ icon, text, onPress }: { icon: keyof typeof Ionicons.glyphMap; text: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.linkRow}>
      <Ionicons name={icon} size={15} color={C.blue} />
      <Text style={[s.body, { color: C.blue, fontWeight: '600' }]}>{text}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  h1: { color: C.navy, fontSize: 22, fontWeight: '800', lineHeight: 29 },
  card: { padding: S.lg, gap: S.xs },
  body: { color: C.navy, fontSize: 13.5, lineHeight: 20, flex: 1 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: S.md,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowKey: { color: C.muted, fontSize: 13, flex: 1 },
  rowValue: { color: C.navy, fontSize: 13, fontWeight: '600', maxWidth: '58%' },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingVertical: 6 },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  pill: {
    color: C.navy,
    fontSize: 12,
    fontWeight: '600',
    backgroundColor: C.canvas,
    paddingHorizontal: S.md,
    paddingVertical: 5,
    borderRadius: 999,
  },
  college: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    paddingVertical: S.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  collegeName: { color: C.navy, fontSize: 14, fontWeight: '700' },
});
