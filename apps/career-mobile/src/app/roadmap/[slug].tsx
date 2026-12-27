/**
 * One roadmap (GET /career/roadmaps/:slug): its steps by stage, each one tickable when signed in.
 * Starting it (or ticking a first step) also stars it (PUT /saved/roadmap/:slug), which is the list
 * My path shows; the API has no "my started roadmaps" list.
 */
import type { RoadmapDetail, RoadmapStepItem } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Empty, Loading, Muted, Page, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { useSession } from '@/lib/session';
import { CAREER_WEB_URL } from '@/lib/urls';
import { useApi } from '@/lib/use-api';
import { C, R, S } from '@/theme';

export default function RoadmapScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, loading, error, refresh, refreshing } = useApi<RoadmapDetail>(`/career/roadmaps/${slug}`);
  const { signedIn } = useSession();
  const router = useRouter();
  // Ticks made on this screen, shown at once while the server catches up.
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [saving, setSaving] = useState(false);

  if (loading && !data) return <Loading />;
  if (!data) return <Empty icon="cloud-offline-outline" title="Could not open this roadmap" body={error ?? undefined} />;

  const isDone = (step: RoadmapStepItem) => done[step.id] ?? step.user_status === 'done';
  const completed = data.steps.filter(isDone).length;
  const started = data.user_progress?.is_saved || completed > 0;
  const stages = [...new Set(data.steps.map((st) => st.stage))];
  const star = () => api.put(`/saved/roadmap/${slug}`);

  async function toggle(step: RoadmapStepItem) {
    if (!signedIn) return router.push('/login');
    const next = !isDone(step);
    setDone((d) => ({ ...d, [step.id]: next }));
    if (!started) void star();
    const res = await api.post(`/career/roadmaps/${slug}/steps/${step.id}/toggle`, { status: next ? 'done' : 'todo' });
    if (res.error) {
      setDone((d) => ({ ...d, [step.id]: !next }));
      Alert.alert('Could not update', res.error);
    }
  }

  async function start() {
    if (!signedIn) return router.push('/login');
    setSaving(true);
    const [res] = await Promise.all([api.post(`/career/roadmaps/${slug}/save`), star()]);
    setSaving(false);
    if (res.error) Alert.alert('Could not start', res.error);
    else void refresh();
  }

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      {data.category_name ? <Badge label={data.category_name} color={C.blue} /> : null}
      <Text style={s.h1}>{data.title}</Text>
      {data.description ? <Text style={s.body}>{data.description}</Text> : null}
      <Muted>{[`${data.steps.length} steps`, data.estimated_duration_text].filter(Boolean).join(' · ')}</Muted>

      {started ? (
        <Card style={s.card}>
          <Text style={s.progressText}>
            {completed} of {data.steps.length} steps done
          </Text>
          <View style={s.track}>
            <View style={[s.fill, { width: `${data.steps.length ? (completed / data.steps.length) * 100 : 0}%` }]} />
          </View>
        </Card>
      ) : (
        <Button
          label={saving ? 'Starting…' : signedIn ? 'Start this roadmap' : 'Sign in to start this roadmap'}
          icon="flag-outline"
          onPress={() => void start()}
          disabled={saving}
        />
      )}

      {data.career_slug ? (
        <Pressable accessibilityRole="button" onPress={() => router.push(`/career/${data.career_slug}`)} style={s.link}>
          <Ionicons name="compass-outline" size={16} color={C.blue} />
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
                <Pressable
                  key={step.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: ticked }}
                  onPress={() => void toggle(step)}
                  style={s.step}
                >
                  <Ionicons
                    name={ticked ? 'checkmark-circle' : 'ellipse-outline'}
                    size={26}
                    color={ticked ? C.good : C.muted}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[s.stepTitle, ticked && s.stepDone]}>
                      {step.title}
                      {step.is_milestone ? '  ★' : ''}
                    </Text>
                    {step.description ? <Muted>{step.description}</Muted> : null}
                    {step.estimated_duration_text ? <Muted style={s.duration}>{step.estimated_duration_text}</Muted> : null}
                    {step.course_slug ? (
                      <Pressable
                        onPress={() => void WebBrowser.openBrowserAsync(`${CAREER_WEB_URL}/courses/${step.course_slug}`)}
                        hitSlop={6}
                      >
                        <Text style={s.linkText}>See the course</Text>
                      </Pressable>
                    ) : null}
                    {step.resources.map((r) =>
                      r.url ? (
                        <Pressable key={r.url} onPress={() => void WebBrowser.openBrowserAsync(r.url!)} hitSlop={6}>
                          <Text style={s.linkText}>{r.title}</Text>
                        </Pressable>
                      ) : null,
                    )}
                  </View>
                </Pressable>
              );
            })}
        </Card>
      ))}
    </Page>
  );
}

/** 'early_career' → 'Early career' */
const stageLabel = (stage: string) => {
  const words = stage.replace(/_/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
};

const s = StyleSheet.create({
  h1: { color: C.navy, fontSize: 24, fontWeight: '800', lineHeight: 30 },
  body: { color: C.navy, fontSize: 15, lineHeight: 22 },
  card: { padding: S.lg, gap: S.xs },
  progressText: { color: C.navy, fontSize: 16, fontWeight: '700' },
  track: { height: 10, borderRadius: R.pill, backgroundColor: C.ice, overflow: 'hidden', marginTop: S.xs },
  fill: { height: 10, backgroundColor: C.good },
  link: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  linkText: { color: C.blue, fontSize: 14, fontWeight: '600' },
  step: { flexDirection: 'row', gap: S.md, paddingVertical: S.sm },
  stepTitle: { color: C.navy, fontSize: 15, fontWeight: '700' },
  stepDone: { color: C.muted, textDecorationLine: 'line-through' },
  duration: { fontStyle: 'italic' },
});
