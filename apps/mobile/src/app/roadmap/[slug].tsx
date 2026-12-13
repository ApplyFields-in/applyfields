/**
 * One roadmap (GET /career/roadmaps/:slug): its steps by stage. Signed in, each step can be ticked
 * off (POST …/steps/:id/toggle, which also saves the roadmap) and the roadmap saved to the account.
 */
import type { RoadmapDetail, RoadmapStepItem } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Badge, Button, Card, Empty, Loading, Muted, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { useApi } from '@/lib/use-api';
import { C, R, S, column } from '@/theme';

export default function RoadmapScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, loading, error, refresh } = useApi<RoadmapDetail>(slug ? `/career/roadmaps/${slug}` : null);
  const { signedIn } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  // Ticks made on this screen, shown at once while the server catches up.
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  if (loading && !data) return <Loading />;
  if (!data) return <Empty icon="cloud-offline-outline" title="Could not open this roadmap" body={error ?? undefined} />;

  const isDone = (step: RoadmapStepItem) => done[step.id] ?? step.user_status === 'done';
  const completed = data.steps.filter(isDone).length;
  const saved = data.user_progress?.is_saved || completed > 0;
  const stages = [...new Set(data.steps.map((st) => st.stage))];

  async function toggle(step: RoadmapStepItem) {
    if (!signedIn) return router.push('/login');
    const next = !isDone(step);
    setDone((d) => ({ ...d, [step.id]: next }));
    const res = await api.post(`/career/roadmaps/${slug}/steps/${step.id}/toggle`, { status: next ? 'done' : 'todo' });
    if (res.error) {
      setDone((d) => ({ ...d, [step.id]: !next }));
      Alert.alert('Could not update', res.error);
    }
  }

  async function save() {
    if (!signedIn) return router.push('/login');
    setSaving(true);
    const res = await api.post(`/career/roadmaps/${slug}/save`);
    setSaving(false);
    if (res.error) Alert.alert('Could not save', res.error);
    else refresh();
  }

  return (
    <ScrollView contentContainerStyle={[column, s.page, { paddingBottom: S.xxl + insets.bottom }]}>
      {data.category_name ? <Badge label={data.category_name} color={C.blue} /> : null}
      <Text style={s.h1}>{data.title}</Text>
      {data.description ? <Text style={s.body}>{data.description}</Text> : null}
      <Muted>
        {[`${data.steps.length} steps`, data.estimated_duration_text, data.for_stage && `for ${data.for_stage}`]
          .filter(Boolean)
          .join(' · ')}
      </Muted>

      {saved ? (
        <Card style={s.card}>
          <Text style={s.progressText}>
            {completed} of {data.steps.length} done
          </Text>
          <View style={s.track}>
            <View style={[s.fill, { width: `${data.steps.length ? (completed / data.steps.length) * 100 : 0}%` }]} />
          </View>
        </Card>
      ) : (
        <Button
          label={saving ? 'Saving…' : signedIn ? 'Save and track my progress' : 'Sign in to track progress'}
          icon="bookmark-outline"
          onPress={save}
          disabled={saving}
        />
      )}

      {data.career_slug ? (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/career/${data.career_slug}`)} style={s.link}>
          <Ionicons name="compass-outline" size={15} color={C.blue} />
          <Text style={s.linkText}>About this career{data.career_title ? `: ${data.career_title}` : ''}</Text>
        </Pressable>
      ) : null}

      {stages.map((stage) => (
        <Card key={stage} style={s.card}>
          <SectionTitle>{stageLabel(stage)}</SectionTitle>
          {data.steps
            .filter((st) => st.stage === stage)
            .map((step) => {
              const ticked = isDone(step);
              return (
                <View key={step.id} style={s.step}>
                  <Pressable
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: ticked }}
                    accessibilityLabel={step.title}
                    onPress={() => toggle(step)}
                    hitSlop={10}
                  >
                    <Ionicons
                      name={ticked ? 'checkmark-circle' : 'ellipse-outline'}
                      size={22}
                      color={ticked ? C.good : C.muted}
                    />
                  </Pressable>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.stepTitle, ticked && s.stepDone]}>
                      {step.title}
                      {step.is_milestone ? '  ★' : ''}
                    </Text>
                    {step.description ? <Muted>{step.description}</Muted> : null}
                    {step.estimated_duration_text ? <Muted style={s.duration}>{step.estimated_duration_text}</Muted> : null}
                    {step.course_slug ? (
                      <Pressable onPress={() => router.push(`/course/${step.course_slug}`)} hitSlop={6}>
                        <Text style={s.linkText}>See the course</Text>
                      </Pressable>
                    ) : null}
                    {step.resources.map((r) =>
                      r.url ? (
                        <Pressable key={r.url} onPress={() => WebBrowser.openBrowserAsync(r.url!)} hitSlop={6}>
                          <Text style={s.linkText}>{r.title}</Text>
                        </Pressable>
                      ) : null,
                    )}
                  </View>
                </View>
              );
            })}
        </Card>
      ))}
    </ScrollView>
  );
}

/** 'early_career' → 'Early career' */
const stageLabel = (stage: string) => {
  const words = stage.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  h1: { color: C.navy, fontSize: 22, fontWeight: '800', lineHeight: 29 },
  body: { color: C.navy, fontSize: 13.5, lineHeight: 20 },
  card: { padding: S.lg, gap: S.xs },
  progressText: { color: C.navy, fontSize: 14, fontWeight: '700' },
  track: { height: 8, borderRadius: R.pill, backgroundColor: C.ice, overflow: 'hidden', marginTop: S.xs },
  fill: { height: 8, backgroundColor: C.good },
  link: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  linkText: { color: C.blue, fontSize: 13, fontWeight: '600' },
  step: { flexDirection: 'row', gap: S.md, paddingVertical: S.sm },
  stepTitle: { color: C.navy, fontSize: 14, fontWeight: '700' },
  stepDone: { color: C.muted, textDecorationLine: 'line-through' },
  duration: { fontStyle: 'italic' },
});
