/**
 * One community thread (GET /community/threads/:id) with its replies. Reply (POST …/comments),
 * upvote (signed in, POST /community/upvote) and report (POST /community/report, like the website).
 */
import type { CommunityComment, CommunityThread, ToggleUpvoteResponse } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Empty, Loading, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, R, S, TAP, column } from '@/theme';

/** Report a community post (`community_thread`) or reply (`community_comment`). */
function report(id: string, what: 'post' | 'reply') {
  const itemType = what === 'reply' ? 'community_comment' : 'community_thread';
  const send = (reason: 'fake_or_scam' | 'incorrect_info' | 'other') => async () => {
    const res = await api.post('/community/report', {
      item_type: itemType,
      item_id: id,
      reason,
      details: `Community ${what} ${id}, reported from the app`,
    });
    Alert.alert(res.error ? 'Could not report' : 'Reported', res.error ?? 'Thanks. Our team will review it.');
  };
  Alert.alert(`Report this ${what}?`, 'Tell us what is wrong with it.', [
    { text: 'Spam or scam', onPress: send('fake_or_scam') },
    { text: 'Wrong information', onPress: send('incorrect_info') },
    { text: 'Something else', onPress: send('other') },
    { text: 'Cancel', style: 'cancel' },
  ]);
}

export default function Thread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, loading, error, refresh } = useApi<CommunityThread>(id ? `/community/threads/${id}` : null);
  const { signedIn } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const [added, setAdded] = useState<CommunityComment[]>([]);
  const [vote, setVote] = useState<ToggleUpvoteResponse | null>(null);

  if (loading && !data) return <Loading />;
  if (!data) return <Empty icon="cloud-offline-outline" title="Could not open this discussion" body={error ?? undefined} />;

  const comments = [...(data.comments ?? []), ...added.filter((a) => !data.comments?.some((c) => c.id === a.id))].filter(
    (c) => !c.is_hidden,
  );
  const upvoted = vote?.upvoted ?? !!data.user_has_upvoted;
  const upvotes = vote?.upvotes_count ?? data.upvotes_count;

  async function upvote() {
    if (!signedIn) return router.push('/login');
    const res = await api.post<ToggleUpvoteResponse>('/community/upvote', { thread_id: data!.id });
    if (res.data) setVote(res.data);
  }

  async function send() {
    if (reply.trim().length < 2) return;
    setSending(true);
    const res = await api.post<CommunityComment>(`/community/threads/${data!.id}/comments`, { content: reply.trim() });
    setSending(false);
    if (res.error || !res.data) return Alert.alert('Could not post your reply', res.error ?? 'Please try again.');
    setAdded((a) => [...a, res.data!]);
    setReply('');
    refresh();
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView contentContainerStyle={[column, s.page]} keyboardShouldPersistTaps="handled">
        <Text style={s.h1}>{data.title}</Text>
        <Muted>
          {data.author_name} · {formatDate(data.created_at)}
          {data.opportunity_title ? ` · on ${data.opportunity_title}` : ''}
        </Muted>
        <Text style={s.body}>{data.content}</Text>
        <View style={s.actions}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: upvoted }}
            accessibilityLabel={`Upvote, ${upvotes}`}
            onPress={upvote}
            style={[s.chip, upvoted && s.chipOn]}
          >
            <Ionicons name={upvoted ? 'arrow-up-circle' : 'arrow-up-circle-outline'} size={17} color={upvoted ? C.blue : C.muted} />
            <Text style={[s.chipText, upvoted && { color: C.blue }]}>{upvotes}</Text>
          </Pressable>
          {data.opportunity_slug ? (
            <Pressable accessibilityRole="button" onPress={() => router.push(`/opportunity/${data.opportunity_slug}`)} style={s.chip}>
              <Ionicons name="document-text-outline" size={16} color={C.muted} />
              <Text style={s.chipText}>Open the notification</Text>
            </Pressable>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => report(data.id, 'post')} style={s.chip}>
            <Ionicons name="flag-outline" size={16} color={C.muted} />
            <Text style={s.chipText}>Report</Text>
          </Pressable>
        </View>

        <Text style={s.section}>
          {comments.length} {comments.length === 1 ? 'reply' : 'replies'}
        </Text>
        {comments.map((c) => (
          <Card key={c.id} style={[s.comment, c.is_official_answer && s.official]}>
            {c.is_official_answer ? <Text style={s.officialTag}>Answer from ApplyFields</Text> : null}
            <Text style={s.body}>{c.content}</Text>
            <View style={s.commentMeta}>
              <Muted>
                {c.author_name} · {formatDate(c.created_at)}
              </Muted>
              <Pressable accessibilityLabel="Report this reply" onPress={() => report(c.id, 'reply')} hitSlop={10}>
                <Ionicons name="flag-outline" size={14} color={C.muted} />
              </Pressable>
            </View>
          </Card>
        ))}
      </ScrollView>

      {data.is_locked ? (
        <Muted style={[s.locked, { paddingBottom: S.md + insets.bottom }]}>This discussion is closed for replies.</Muted>
      ) : (
        <View style={[s.replyBar, { paddingBottom: S.sm + insets.bottom }]}>
          <TextInput
            value={reply}
            onChangeText={setReply}
            placeholder="Write a reply"
            placeholderTextColor={C.muted}
            multiline
            style={s.replyInput}
          />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Send reply"
            onPress={send}
            disabled={sending || reply.trim().length < 2}
            style={[s.send, (sending || reply.trim().length < 2) && { opacity: 0.4 }]}
          >
            <Ionicons name="send" size={18} color={C.white} />
          </Pressable>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md, paddingBottom: S.xl },
  h1: { color: C.navy, fontSize: 20, fontWeight: '800', lineHeight: 26 },
  body: { color: C.navy, fontSize: 14, lineHeight: 21 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 36,
    paddingHorizontal: S.md,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  chipOn: { borderColor: C.blue, backgroundColor: C.ice },
  chipText: { color: C.navy, fontSize: 13, fontWeight: '600' },
  section: { color: C.navy, fontSize: 15, fontWeight: '800', marginTop: S.sm },
  comment: { padding: S.md, gap: 6 },
  official: { borderColor: C.good, borderWidth: 1 },
  officialTag: { color: C.good, fontSize: 12, fontWeight: '800' },
  commentMeta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  locked: { textAlign: 'center', paddingTop: S.md },
  replyBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: S.sm,
    paddingHorizontal: S.lg,
    paddingTop: S.sm,
    borderTopWidth: 1,
    borderTopColor: C.line,
    backgroundColor: C.white,
  },
  replyInput: {
    flex: 1,
    minHeight: TAP,
    maxHeight: 120,
    paddingHorizontal: S.md,
    paddingTop: 10,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.inputBorder,
    backgroundColor: C.inputBg,
    color: C.navy,
    fontSize: 14,
  },
  send: { width: TAP, height: TAP, borderRadius: R.pill, backgroundColor: C.blue, alignItems: 'center', justifyContent: 'center' },
});
