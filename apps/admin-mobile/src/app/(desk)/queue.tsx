/**
 * Jobs desk. "To review": the reviewer queue (GET /admin/review) with what blocks publishing.
 * "All jobs": every job in any status (GET /admin/opportunities?q=). Each row opens the phone editor
 * (app/opportunity/[id].tsx); posts, dates and relaxations are still edited on the admin website.
 */
import type { AdminOpportunityList, AdminOpportunityListItem, ReviewList, ReviewListItem } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { TabFlatList } from '@/components/tab-motion';
import { Badge, Chips, Empty, ErrorNote, Loading, Muted, SearchBox } from '@/components/ui';
import { shortDate, typeLabel } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, S, card, column } from '@/theme';

type Tab = 'review' | 'all';

const STATUS_TONE: Record<string, string> = {
  draft: C.warn,
  in_review: C.warn,
  published: C.good,
  closed: C.muted,
  archived: C.bad,
};

const open = (id: string) => router.push({ pathname: '/opportunity/[id]', params: { id } });

export default function JobsDesk() {
  const [tab, setTab] = useState<Tab>('review');
  return (
    <View style={{ flex: 1 }}>
      <View style={{ paddingTop: S.md }}>
        <Chips
          options={[
            { value: 'review', label: 'To review' },
            { value: 'all', label: 'All jobs' },
          ]}
          value={tab}
          onChange={setTab}
        />
      </View>
      {tab === 'review' ? <ReviewQueue /> : <AllJobs />}
    </View>
  );
}

function ReviewQueue() {
  const { data, error, loading, refreshing, refresh } = useApi<ReviewList>('/admin/review');
  if (loading && !data) return <Loading />;
  return (
    <TabFlatList
      data={data?.items ?? []}
      keyExtractor={(r) => r.id}
      contentContainerStyle={[column, s.list]}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={C.blue} />}
      ListHeaderComponent={
        <View style={{ gap: S.sm }}>
          <ErrorNote text={error} />
          {data ? (
            <Muted>
              {data.total} waiting · {data.needs_care} need care · {data.waiting_extraction} notices not extracted yet
            </Muted>
          ) : null}
        </View>
      }
      ListEmptyComponent={error ? undefined : <Empty icon="checkmark-done-outline" title="Queue is clear" />}
      renderItem={({ item }) => <DraftRow r={item} />}
    />
  );
}

function AllJobs() {
  const [q, setQ] = useState('');
  const [query, setQuery] = useState('');
  // Search after typing stops, not on every key.
  useEffect(() => {
    const t = setTimeout(() => setQuery(q.trim()), 350);
    return () => clearTimeout(t);
  }, [q]);
  const { data, error, loading, refreshing, refresh } = useApi<AdminOpportunityList>(
    `/admin/opportunities${query ? `?q=${encodeURIComponent(query)}` : ''}`,
  );
  return (
    <TabFlatList
      data={data?.items ?? []}
      keyExtractor={(r) => r.id}
      contentContainerStyle={[column, s.list]}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={C.blue} />}
      ListHeaderComponent={
        <View style={{ gap: S.sm }}>
          <SearchBox value={q} onChange={setQ} placeholder="Search jobs by title" />
          <ErrorNote text={error} />
          {data ? (
            <Muted>
              {data.total} found · {data.counts.published ?? 0} live · {data.counts.draft ?? 0} drafts
            </Muted>
          ) : null}
        </View>
      }
      ListEmptyComponent={loading ? <Loading /> : error ? undefined : <Empty title="No jobs match" />}
      renderItem={({ item }) => <JobRow r={item} />}
    />
  );
}

function DraftRow({ r }: { r: ReviewListItem }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens this draft to review"
      onPress={() => open(r.id)}
      style={({ pressed }) => [card, s.row, pressed && { opacity: 0.85 }]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.title} numberOfLines={3}>
          {r.title}
        </Text>
        <Muted numberOfLines={1}>
          {r.organization} · {r.source_key ?? 'manual'}
        </Muted>
        <View style={s.meta}>
          {r.needs_care ? <Badge label="Check carefully" color={C.warn} /> : null}
          {r.confidence !== null ? <Badge label={`${Math.round(r.confidence * 100)}%`} color={C.blue} /> : null}
          {r.missing.length ? <Badge label={`${r.missing.length} blocker${r.missing.length === 1 ? '' : 's'}`} color={C.bad} /> : null}
        </View>
        {r.missing.length ? <Muted numberOfLines={2}>Missing: {r.missing.join(', ')}</Muted> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

function JobRow({ r }: { r: AdminOpportunityListItem }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint="Opens this job to edit"
      onPress={() => open(r.id)}
      style={({ pressed }) => [card, s.row, pressed && { opacity: 0.85 }]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.title} numberOfLines={3}>
          {r.title}
        </Text>
        <Muted numberOfLines={1}>
          {r.organization}
          {r.application_end ? ` · last date ${shortDate(r.application_end)}` : ''}
        </Muted>
        <View style={s.meta}>
          <Badge label={typeLabel(r.status)} color={STATUS_TONE[r.status] ?? C.muted} />
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, gap: S.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.sm, padding: S.md },
  title: { color: C.navy, fontSize: 15, fontWeight: '700' },
  meta: { flexDirection: 'row', gap: S.sm, flexWrap: 'wrap' },
});
