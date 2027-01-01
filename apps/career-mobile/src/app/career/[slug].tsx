/**
 * One career, in plain words: what you do, which stream, what to study, the steps, the good and
 * the hard parts. Ends with the roadmap for it (if there is one) and "Ask a question".
 */
import type { CareerDetail, RoadmapSummary } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Empty, Loading, Muted, Page, SectionTitle } from '@/components/ui';
import { STREAM_HINT } from '@/lib/quiz';
import { useApi } from '@/lib/use-api';
import { C, S } from '@/theme';

export default function CareerScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const router = useRouter();
  const { data, loading, error, refresh, refreshing } = useApi<CareerDetail>(`/career/${slug}`);
  const roadmaps = useApi<RoadmapSummary[]>(`/career/roadmaps?career=${encodeURIComponent(slug)}`);
  const roadmap = roadmaps.data?.[0];

  if (loading && !data) return <Loading />;
  if (!data) return <Empty icon="cloud-offline-outline" title="Could not open this career" body={error ?? undefined} />;

  const stream = STREAM_HINT[data.category_slug];

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Stack.Screen options={{ title: data.title }} />
      <Badge label={data.category_name} color={C.blue} />
      <Text style={s.h1}>{data.title}</Text>
      <Text style={s.lead}>{data.summary}</Text>

      {roadmap ? (
        <Button
          label="See the step-by-step roadmap"
          icon="trail-sign-outline"
          onPress={() => router.push(`/roadmap/${roadmap.slug}`)}
        />
      ) : null}

      {data.what_it_involves ? (
        <Section title="What you will do">
          <Text style={s.body}>{data.what_it_involves}</Text>
        </Section>
      ) : null}

      {stream ? (
        <Section title="Which stream after Class 10">
          <Text style={s.body}>{stream}</Text>
        </Section>
      ) : null}

      <Section title="What to study">
        <Text style={s.body}>{data.education_required}</Text>
      </Section>

      {data.pathway_steps.length ? (
        <Section title="How to get there">
          {data.pathway_steps.map((p) => (
            <View key={p.step} style={s.step}>
              <View style={s.num}>
                <Text style={s.numText}>{p.step}</Text>
              </View>
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={s.stepTitle}>{p.title}</Text>
                <Muted>{[p.description, p.duration].filter(Boolean).join(' · ')}</Muted>
              </View>
            </View>
          ))}
        </Section>
      ) : null}

      {data.pros.length ? <Bullets title="Good things" items={data.pros} icon="thumbs-up-outline" color={C.good} /> : null}
      {data.cons.length ? <Bullets title="Hard things" items={data.cons} icon="alert-circle-outline" color={C.warn} /> : null}

      {data.salary_text || data.outlook_text ? (
        <Section title="Pay and future">
          {data.salary_text ? <Text style={s.body}>{data.salary_text}</Text> : null}
          {data.outlook_text ? <Muted>{data.outlook_text}</Muted> : null}
        </Section>
      ) : null}

      <Button
        label="Ask a question about this"
        icon="chatbubble-ellipses-outline"
        variant="secondary"
        onPress={() => router.push({ pathname: '/ask', params: { q: `How do I become ${/^[aeiou]/i.test(data.title) ? 'an' : 'a'} ${data.title}?` } })}
      />
    </Page>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card style={s.card}>
      <SectionTitle>{title}</SectionTitle>
      {children}
    </Card>
  );
}

function Bullets({
  title,
  items,
  icon,
  color,
}: {
  title: string;
  items: string[];
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
}) {
  return (
    <Section title={title}>
      {items.map((item) => (
        <View key={item} style={s.bullet}>
          <Ionicons name={icon} size={18} color={color} style={{ marginTop: 2 }} />
          <Text style={[s.body, { flex: 1 }]}>{item}</Text>
        </View>
      ))}
    </Section>
  );
}

const s = StyleSheet.create({
  h1: { color: C.navy, fontSize: 26, fontWeight: '800', lineHeight: 32 },
  lead: { color: C.navy, fontSize: 16, lineHeight: 24 },
  body: { color: C.navy, fontSize: 15, lineHeight: 22 },
  card: { padding: S.lg, gap: S.sm },
  step: { flexDirection: 'row', gap: S.md, paddingVertical: S.xs },
  num: { width: 28, height: 28, borderRadius: 14, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
  numText: { color: C.white, fontWeight: '800' },
  stepTitle: { color: C.navy, fontSize: 15, fontWeight: '700' },
  bullet: { flexDirection: 'row', gap: S.sm },
});
