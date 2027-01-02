/** My path: the roadmaps the student started, with how far along each one is. */
import type { RoadmapDetail, SavedList } from '@applyfields/types';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Empty, ErrorNote, Loading, Muted, Page } from '@/components/ui';
import { useSession } from '@/lib/session';
import { CAREER_WEB_URL, WEB_URL } from '@/lib/urls';
import { useApi } from '@/lib/use-api';
import { C, R, S, card } from '@/theme';

export default function MyPath() {
  const router = useRouter();
  const { signedIn, me, loading: sessionLoading, logout } = useSession();
  const saved = useApi<SavedList>(signedIn ? '/saved?type=roadmap' : null);

  if (sessionLoading) return <Loading />;

  if (!signedIn) {
    return (
      <Page bottomInset={false}>
        <Empty
          icon="trail-sign-outline"
          title="Keep your roadmap"
          body="Sign in to start a roadmap and tick off each step. Your progress is saved to your account."
        />
        <Button label="Sign in" icon="log-in-outline" onPress={() => router.push('/login')} />
        <Button
          label="Create a free account"
          variant="secondary"
          onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/register`)}
        />
        <FaqButton />
      </Page>
    );
  }

  const items = saved.data?.items.filter((i) => i.roadmap) ?? [];
  const name = me?.profile?.full_name?.split(' ')[0];

  return (
    <Page refreshing={saved.refreshing} onRefresh={saved.refresh} bottomInset={false}>
      <Text style={s.h1}>{name ? `Hi ${name}` : 'Your roadmaps'}</Text>
      <ErrorNote text={saved.data ? null : saved.error} />
      {saved.loading && !saved.data ? <Loading /> : null}
      {saved.data && items.length === 0 ? (
        <>
          <Empty
            icon="flag-outline"
            title="No roadmap yet"
            body="Find a career you like, open its roadmap and tap Start."
          />
          <Button label="Find my career" icon="sparkles-outline" onPress={() => router.push('/quiz')} />
        </>
      ) : null}
      {items.map((i) => (
        <Progress
          key={i.slug}
          slug={i.slug}
          title={i.roadmap!.career_title ?? i.roadmap!.title}
          onPress={() => router.push(`/roadmap/${i.slug}`)}
        />
      ))}
      <View style={{ marginTop: S.xl, gap: S.md }}>
        <FaqButton />
        <Button label="Sign out" variant="secondary" icon="log-out-outline" onPress={() => void logout()} />
      </View>
    </Page>
  );
}

function FaqButton() {
  return <Button label="FAQs" variant="secondary" icon="help-circle-outline" onPress={() => void WebBrowser.openBrowserAsync(`${CAREER_WEB_URL}/faq`)} />;
}

/** One started roadmap with its progress bar (one GET per roadmap; a student has a handful). */
function Progress({ slug, title, onPress }: { slug: string; title: string; onPress: () => void }) {
  const { data } = useApi<RoadmapDetail>(`/career/roadmaps/${slug}`);
  const p = data?.user_progress;
  const pct = p?.completion_percentage ?? 0;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [card, s.row, pressed && { opacity: 0.8 }]}>
      <Text style={s.title}>{title}</Text>
      <View style={s.track}>
        <View style={[s.fill, { width: `${pct}%` }]} />
      </View>
      <Muted>{p ? `${p.completed_steps} of ${p.total_steps} steps done` : 'Loading…'}</Muted>
    </Pressable>
  );
}

const s = StyleSheet.create({
  h1: { color: C.navy, fontSize: 24, fontWeight: '800' },
  row: { padding: S.lg, gap: S.sm },
  title: { color: C.navy, fontSize: 16, fontWeight: '700' },
  track: { height: 10, borderRadius: R.pill, backgroundColor: C.ice, overflow: 'hidden' },
  fill: { height: 10, backgroundColor: C.good },
});
