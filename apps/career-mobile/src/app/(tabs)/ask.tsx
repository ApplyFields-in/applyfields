/** Ask: a simple chat with the career guide (POST /career/guidance/ask, no account needed). */
import type { AskGuidanceResponse } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useTabScroll } from '@/components/tab-motion';
import { Muted } from '@/components/ui';
import { loadAnswers } from '@/lib/answers';
import { api } from '@/lib/api';
import { STAGES } from '@/lib/quiz';
import { C, R, S, column } from '@/theme';

const STARTERS = [
  'Which stream should I take after Class 10?',
  'I like maths. Which careers suit me?',
  'How do I become a doctor?',
  'What does a data scientist do?',
];

interface Message {
  from: 'me' | 'guide';
  text: string;
}

/** The guide answers in markdown; show it as plain readable text. */
const plain = (md: string) =>
  md
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^\s*[-*]\s+/gm, '• ')
    .trim();

export default function Ask() {
  const { q } = useLocalSearchParams<{ q?: string }>();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [conversationId, setConversationId] = useState<string | undefined>();
  const [busy, setBusy] = useState(false);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const tab = useTabScroll();

  // "Ask a question about this" on a career fills the box; the student still taps send.
  useEffect(() => {
    if (q) setInput(q);
  }, [q]);

  async function send(text: string) {
    const question = text.trim();
    if (question.length < 2 || busy) return;
    setInput('');
    setMessages((m) => [...m, { from: 'me', text: question }]);
    setBusy(true);
    const stage = (await loadAnswers())?.stage;
    const res = await api.post<AskGuidanceResponse>('/career/guidance/ask', {
      question,
      conversation_id: conversationId,
      student_stage: STAGES.find((s) => s.value === stage)?.label,
    });
    setBusy(false);
    if (res.data) setConversationId(res.data.conversation_id);
    setMessages((m) => [
      ...m,
      { from: 'guide', text: res.data ? plain(res.data.answer) : (res.error ?? 'Could not get an answer. Try again.') },
    ]);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        ref={scroll}
        contentContainerStyle={[column, s.list]}
        keyboardShouldPersistTaps="handled"
        onContentSizeChange={() => scroll.current?.scrollToEnd({ animated: true })}
      >
        {messages.length === 0 ? (
          <View style={{ gap: S.sm }}>
            <Text style={s.h1}>Ask anything about careers</Text>
            <Muted style={{ fontSize: 15 }}>Tap a question or type your own.</Muted>
            {STARTERS.map((t) => (
              <Pressable key={t} accessibilityRole="button" onPress={() => void send(t)} style={s.starter}>
                <Text style={s.starterText}>{t}</Text>
              </Pressable>
            ))}
          </View>
        ) : null}
        {messages.map((m, i) => (
          <View key={i} style={[s.bubble, m.from === 'me' ? s.mine : s.theirs]}>
            <Text style={[s.bubbleText, m.from === 'me' && { color: C.white }]} selectable>
              {m.text}
            </Text>
          </View>
        ))}
        {busy ? <ActivityIndicator color={C.blue} style={{ alignSelf: 'flex-start', margin: S.md }} /> : null}
        {messages.length ? <Muted style={s.note}>Answers can be wrong. Check big decisions with a teacher or parent.</Muted> : null}
      </ScrollView>

      {/* The bar floats over the screen; the message box sits just above it (it never hides here). */}
      <View style={[column, s.bar, tab && { marginBottom: tab.space }]}>
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Type your question"
          placeholderTextColor={C.muted}
          multiline
          style={s.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Send"
          disabled={busy || input.trim().length < 2}
          onPress={() => void send(input)}
          style={[s.send, (busy || input.trim().length < 2) && { opacity: 0.4 }]}
        >
          <Ionicons name="send" size={20} color={C.white} />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, gap: S.sm },
  h1: { color: C.navy, fontSize: 22, fontWeight: '800' },
  starter: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: R.lg, padding: S.lg },
  starterText: { color: C.navy, fontSize: 15, fontWeight: '600' },
  bubble: { maxWidth: '88%', padding: S.md, borderRadius: R.lg },
  mine: { alignSelf: 'flex-end', backgroundColor: C.navy },
  theirs: { alignSelf: 'flex-start', backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  bubbleText: { color: C.navy, fontSize: 15, lineHeight: 22 },
  note: { fontSize: 12, textAlign: 'center', marginTop: S.sm },
  bar: { flexDirection: 'row', alignItems: 'flex-end', gap: S.sm, padding: S.md, borderTopWidth: 1, borderTopColor: C.line, backgroundColor: C.white },
  input: { flex: 1, minHeight: 44, maxHeight: 120, borderWidth: 1, borderColor: C.line, borderRadius: R.lg, paddingHorizontal: S.md, paddingVertical: 10, color: C.navy, fontSize: 15 },
  send: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.navy, alignItems: 'center', justifyContent: 'center' },
});
