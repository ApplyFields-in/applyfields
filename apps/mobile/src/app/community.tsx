/**
 * Community Q&A, the website's /community: threads by category (GET /community/threads) and a form
 * to start one (POST /community/threads; signed out, it posts under the name typed, like the site).
 */
import type { CommunityThread, CommunityThreadListResponse, CreateThreadInput } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { Button, Card, Chips, Empty, Loading, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, R, S, card, column } from '@/theme';

const THREAD_CATEGORIES = [
  { value: 'all', label: 'All' },
  { value: 'admit_card', label: 'Admit card & centres' },
  { value: 'exam_prep', label: 'Exam preparation' },
  { value: 'syllabus', label: 'Syllabus & pattern' },
  { value: 'result', label: 'Results & cut-offs' },
  { value: 'general', label: 'General' },
] as const;
type Category = (typeof THREAD_CATEGORIES)[number]['value'];

export default function Community() {
  const router = useRouter();
  const [category, setCategory] = useState<Category>('all');
  const [writing, setWriting] = useState(false);
  const path = category === 'all' ? '/community/threads' : `/community/threads?category=${category}`;
  const { data, loading, error, refreshing, refresh } = useApi<CommunityThreadListResponse>(path);

  return (
    <View style={{ flex: 1 }}>
      <Chips options={[...THREAD_CATEGORIES]} value={category} onChange={setCategory} />
      {loading && !refreshing ? (
        <Loading label="Loading discussions…" />
      ) : (
        <FlatList
          data={data?.items ?? []}
          keyExtractor={(t) => t.id}
          contentContainerStyle={[column, s.list]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />}
          ListHeaderComponent={
            writing ? (
              <NewThread
                category={category === 'all' ? 'general' : category}
                onDone={(t) => {
                  setWriting(false);
                  if (t) router.push(`/community/${t.id}`);
                  refresh();
                }}
              />
            ) : (
              <Button label="Ask a question" icon="create-outline" onPress={() => setWriting(true)} />
            )
          }
          renderItem={({ item }) => <ThreadRow t={item} onPress={() => router.push(`/community/${item.id}`)} />}
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty icon="chatbubbles-outline" title="No discussions here yet" body="Be the first to ask." />
            )
          }
        />
      )}
    </View>
  );
}

function ThreadRow({ t, onPress }: { t: CommunityThread; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [card, s.card, pressed && { opacity: 0.9 }]}>
      {t.is_pinned ? <Muted style={s.pinned}>Pinned</Muted> : null}
      <Text style={s.title}>{t.title}</Text>
      <Muted numberOfLines={2}>{t.content}</Muted>
      <View style={s.meta}>
        <Muted>
          {t.author_name} · {formatDate(t.created_at)}
        </Muted>
        <View style={s.counts}>
          <Ionicons name="arrow-up-outline" size={13} color={C.muted} />
          <Muted>{t.upvotes_count}</Muted>
          <Ionicons name="chatbubble-outline" size={13} color={C.muted} />
          <Muted>{t.replies_count}</Muted>
        </View>
      </View>
      {t.opportunity_title ? <Muted numberOfLines={1}>On: {t.opportunity_title}</Muted> : null}
    </Pressable>
  );
}

function NewThread({ category, onDone }: { category: CreateThreadInput['category']; onDone: (t: CommunityThread | null) => void }) {
  const { signedIn } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function post() {
    if (title.trim().length < 5) return setError('Give your question a title of at least 5 characters.');
    if (content.trim().length < 10) return setError('Write at least 10 characters.');
    setBusy(true);
    setError(null);
    const res = await api.post<CommunityThread>('/community/threads', {
      category,
      title: title.trim(),
      content: content.trim(),
      author_name: signedIn ? undefined : name.trim() || undefined,
    } satisfies CreateThreadInput);
    setBusy(false);
    if (res.error || !res.data) return setError(res.error ?? 'Could not post. Please try again.');
    onDone(res.data);
  }

  return (
    <Card style={s.form}>
      <TextInput value={title} onChangeText={setTitle} placeholder="Your question in one line" placeholderTextColor={C.muted} style={s.input} />
      <TextInput
        value={content}
        onChangeText={setContent}
        placeholder="Details: which exam, what you already checked…"
        placeholderTextColor={C.muted}
        multiline
        style={[s.input, s.multiline]}
      />
      {signedIn ? null : (
        <TextInput value={name} onChangeText={setName} placeholder="Your name (optional)" placeholderTextColor={C.muted} style={s.input} />
      )}
      {error ? <Text style={s.error}>{error}</Text> : null}
      <View style={s.pair}>
        <Button label="Cancel" variant="secondary" onPress={() => onDone(null)} style={{ flex: 1 }} />
        <Button label={busy ? 'Posting…' : 'Post'} icon="send-outline" onPress={post} disabled={busy} style={{ flex: 1 }} />
      </View>
      <Muted>Be kind and don't share phone numbers or documents. Posts that break this are removed.</Muted>
    </Card>
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, paddingTop: S.xs, gap: S.md, flexGrow: 1 },
  card: { padding: S.lg, gap: 4 },
  pinned: { color: C.blue, fontWeight: '700' },
  title: { color: C.navy, fontSize: 15, fontWeight: '700' },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 },
  counts: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  form: { padding: S.lg, gap: S.md },
  input: {
    minHeight: 44,
    paddingHorizontal: S.md,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.inputBorder,
    backgroundColor: C.inputBg,
    color: C.navy,
    fontSize: 14,
  },
  multiline: { minHeight: 96, paddingTop: S.sm, textAlignVertical: 'top' },
  pair: { flexDirection: 'row', gap: S.md },
  error: { color: C.bad, fontSize: 13, fontWeight: '600' },
});
