/**
 * Results & updates: admit cards, results, answer keys, date changes (GET /updates, the same list
 * as the website's /updates). Each opens the official notice; without one, the live recruitment.
 */
import type { UpdateItem, UpdateKind, UpdateList } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { Badge, Chips, Empty, Loading, Muted } from '@/components/ui';
import { formatDate } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, R, S, card, column } from '@/theme';

const UPDATE_LABEL: Record<UpdateKind, string> = {
  admit_card: 'Admit card',
  answer_key: 'Answer key',
  result: 'Result',
  correction_window: 'Correction window',
  date_change: 'Date change',
  extension: 'Extended',
  counselling: 'Counselling',
  vacancy_revision: 'Vacancy revision',
  syllabus_change: 'Syllabus change',
  postponement: 'Postponed',
  other: 'Update',
};

const KIND_COLOR: Partial<Record<UpdateKind, string>> = {
  result: C.good,
  admit_card: C.blue,
  answer_key: C.mutedNavy,
};

type Filter = 'all' | 'admit_card' | 'result' | 'answer_key' | 'date_change';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'admit_card', label: 'Admit cards' },
  { value: 'result', label: 'Results' },
  { value: 'answer_key', label: 'Answer keys' },
  { value: 'date_change', label: 'Date changes' },
];

function UpdateRow({ u }: { u: UpdateItem }) {
  const router = useRouter();
  const open = u.url
    ? () => void WebBrowser.openBrowserAsync(u.url!)
    : u.opportunity_slug
      ? () => router.push({ pathname: '/opportunity/[slug]', params: { slug: u.opportunity_slug! } })
      : undefined;

  return (
    <Pressable accessibilityRole={open ? 'button' : undefined} disabled={!open} onPress={open} style={[card, s.row]}>
      <View style={s.head}>
        <Muted style={s.org} numberOfLines={1}>
          {u.organization}
        </Muted>
        <Badge label={UPDATE_LABEL[u.kind] ?? 'Update'} color={KIND_COLOR[u.kind] ?? C.warn} />
      </View>
      <Text style={s.title}>{u.title}</Text>
      <View style={s.foot}>
        <Muted style={{ fontSize: 12, flex: 1 }}>{formatDate(u.date)}</Muted>
        {open ? (
          <Text style={s.cta}>
            {u.url ? 'View notice' : 'Open recruitment'} <Ionicons name={u.url ? 'open-outline' : 'chevron-forward'} size={13} />
          </Text>
        ) : null}
      </View>
    </Pressable>
  );
}

export default function Updates() {
  const { data, loading, error, refreshing, refresh } = useApi<UpdateList>('/updates');
  const [filter, setFilter] = useState<Filter>('all');
  const [q, setQ] = useState('');

  const query = q.trim().toLowerCase();
  const items = (data?.items ?? []).filter(
    (u) =>
      (filter === 'all' || u.kind === filter) &&
      (!query || u.title.toLowerCase().includes(query) || u.organization.toLowerCase().includes(query)),
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={s.searchOuter}>
        <View style={s.searchWrap}>
          <Ionicons name="search" size={18} color={C.blue} />
          <TextInput
            value={q}
            onChangeText={setQ}
            placeholder="Search by commission or exam"
            placeholderTextColor={C.muted}
            style={s.search}
            autoCorrect={false}
          />
          {q ? (
            <Pressable accessibilityLabel="Clear search" onPress={() => setQ('')} hitSlop={13}>
              <Ionicons name="close-circle" size={18} color={C.muted} />
            </Pressable>
          ) : null}
        </View>
      </View>
      <Chips options={FILTERS} value={filter} onChange={setFilter} />

      {loading && !refreshing && !data ? (
        <Loading label="Loading updates…" />
      ) : (
        <FlatList
          data={items}
          keyExtractor={(u) => u.id}
          renderItem={({ item }) => <UpdateRow u={item} />}
          contentContainerStyle={[column, s.list]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />}
          ListEmptyComponent={
            error && !data ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty
                icon="megaphone-outline"
                title={query || filter !== 'all' ? 'Nothing matches' : 'No updates yet'}
                body="Admit cards, results and answer keys show here as soon as the official sites publish them."
              />
            )
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  searchOuter: { ...column, paddingHorizontal: S.lg, paddingTop: S.sm },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    minHeight: 44,
    paddingHorizontal: S.md,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  search: { flex: 1, color: C.navy, fontSize: 15, paddingVertical: S.sm },
  list: { padding: S.lg, gap: S.md, flexGrow: 1 },
  row: { padding: S.lg, gap: 6 },
  head: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  org: { flex: 1, fontSize: 12, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.4 },
  title: { color: C.navy, fontSize: 15, fontWeight: '800', lineHeight: 21 },
  foot: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  cta: { color: C.blue, fontSize: 13, fontWeight: '700' },
});
