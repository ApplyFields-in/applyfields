/**
 * Two opportunities side by side, like the website's /compare?a=…&b=…: vacancies, pay, age limit,
 * qualification, fees, deadline, selection process. Opened from an opportunity ("Compare") with ?a=;
 * an empty slot shows a search to pick the other one.
 */
import type { OpportunityDetail, OpportunityList } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Card, Empty, Loading, Muted } from '@/components/ui';
import { formatDate, rupees, TYPE_LABEL } from '@/lib/format';
import { useApi, useDebounced } from '@/lib/use-api';
import { C, R, S, TAP, column } from '@/theme';

type Slot = 'a' | 'b';

export default function Compare() {
  const params = useLocalSearchParams<{ a?: string; b?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const A = useApi<OpportunityDetail>(params.a ? `/opportunities/${params.a}` : null);
  const B = useApi<OpportunityDetail>(params.b ? `/opportunities/${params.b}` : null);
  const pick = (slot: Slot, slug: string | undefined) => router.setParams({ [slot]: slug ?? '' });

  const empty: Slot | null = !params.a ? 'a' : !params.b ? 'b' : null;
  const a = params.a ? A.data : null;
  const b = params.b ? B.data : null;

  if ((params.a && A.loading && !a) || (params.b && B.loading && !b)) return <Loading />;

  return (
    <ScrollView
      contentContainerStyle={[column, s.page, { paddingBottom: S.xxl + insets.bottom }]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={s.heads}>
        {([['a', a], ['b', b]] as const).map(([slot, item]) => (
          <View key={slot} style={s.head}>
            {item ? (
              <>
                <Pressable onPress={() => router.push(`/opportunity/${item.slug}`)}>
                  <Text style={s.headTitle} numberOfLines={3}>
                    {item.title}
                  </Text>
                </Pressable>
                <Muted numberOfLines={1}>{item.organization.short_name || item.organization.name}</Muted>
                <Pressable accessibilityRole="button" onPress={() => pick(slot, undefined)} hitSlop={8}>
                  <Text style={s.change}>Change</Text>
                </Pressable>
              </>
            ) : (
              <Muted>{slot === empty ? 'Pick one below' : 'Empty'}</Muted>
            )}
          </View>
        ))}
      </View>

      {empty ? <Picker exclude={a?.slug ?? b?.slug} onPick={(slug) => pick(empty, slug)} /> : null}

      {a || b ? (
        <Card style={s.table}>
          {ROWS.map(([label, cell]) => (
            <View key={label} style={s.row}>
              <Text style={s.rowLabel}>{label}</Text>
              <View style={s.cells}>
                <Text style={s.cell}>{a ? cell(a) : '–'}</Text>
                <Text style={s.cell}>{b ? cell(b) : '–'}</Text>
              </View>
            </View>
          ))}
        </Card>
      ) : null}
      <Muted>From each official notification. Always confirm on the official site before applying.</Muted>
    </ScrollView>
  );
}

const general = (o: OpportunityDetail) => o.eligibility.find((e) => e.post_id === null) ?? o.eligibility[0];

const ROWS: [string, (o: OpportunityDetail) => string][] = [
  ['Type', (o) => TYPE_LABEL[o.type]],
  ['Vacancies', (o) => (o.vacancies_total ? o.vacancies_total.toLocaleString('en-IN') : 'Not stated')],
  ['Posts', (o) => (o.posts.length ? o.posts.map((p) => p.name).slice(0, 3).join(', ') + (o.posts.length > 3 ? '…' : '') : '–')],
  [
    'Pay',
    (o) => {
      const p = o.posts[0];
      if (!p) return '–';
      if (p.salary_min) return `${rupees(p.salary_min)}${p.salary_max ? ` – ${rupees(p.salary_max)}` : ''}`;
      return p.salary_text || (p.pay_level ? `Pay level ${p.pay_level}` : 'Not stated');
    },
  ],
  [
    'Age limit',
    (o) => {
      const e = general(o);
      if (!e || (!e.age_min && !e.age_max)) return 'Not stated';
      return `${e.age_min ?? '–'} to ${e.age_max ?? 'no limit'} years${e.age_relaxations.length ? ', relaxations apply' : ''}`;
    },
  ],
  [
    'Qualification',
    (o) => {
      const e = general(o);
      return e?.qualification_streams.join(', ') || e?.qualification_level || 'See notification';
    },
  ],
  [
    'Fee',
    (o) =>
      o.fees.length
        ? o.fees
            .slice(0, 3)
            .map((f) => `${f.category === 'ALL' ? 'All' : f.category}: ${f.amount ? rupees(f.amount) : 'Free'}`)
            .join('\n')
        : o.fee_text || 'Not stated',
  ],
  [
    'Last date',
    (o) =>
      o.application_end
        ? `${formatDate(o.application_end)}${o.days_left != null && o.days_left >= 0 ? `\n${o.days_left} days left` : ''}`
        : 'Not announced',
  ],
  ['Selection', (o) => (o.selection_process.length ? o.selection_process.join(' → ') : 'See notification')],
  ['States', (o) => (o.state_codes.length ? o.state_codes.join(', ') : 'All India')],
];

function Picker({ exclude, onPick }: { exclude?: string; onPick: (slug: string) => void }) {
  const [q, setQ] = useState('');
  const query = useDebounced(q.trim(), 300);
  const { data, loading } = useApi<OpportunityList>(
    query.length >= 2 ? `/opportunities?q=${encodeURIComponent(query)}` : null,
  );
  const results = (data?.items ?? []).filter((o) => o.slug !== exclude).slice(0, 6);
  return (
    <Card style={s.picker}>
      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color={C.muted} />
        <TextInput
          value={q}
          onChangeText={setQ}
          placeholder="Search a job, exam or scholarship"
          placeholderTextColor={C.muted}
          autoCorrect={false}
          autoFocus
          style={s.search}
        />
      </View>
      {query.length >= 2 && loading ? <Muted>Searching…</Muted> : null}
      {results.map((o) => (
        <Pressable key={o.slug} accessibilityRole="button" onPress={() => onPick(o.slug)} style={s.result}>
          <View style={{ flex: 1 }}>
            <Text style={s.resultTitle} numberOfLines={2}>
              {o.title}
            </Text>
            <Muted numberOfLines={1}>{o.organization}</Muted>
          </View>
          <Ionicons name="add-circle-outline" size={20} color={C.blue} />
        </Pressable>
      ))}
      {query.length >= 2 && !loading && !results.length ? (
        <Empty title="Nothing found" body="Try another name or exam." />
      ) : null}
    </Card>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  heads: { flexDirection: 'row', gap: S.md },
  head: { flex: 1, gap: 2, padding: S.md, borderRadius: R.md, backgroundColor: C.ice, minHeight: 90 },
  headTitle: { color: C.navy, fontSize: 14, fontWeight: '800', lineHeight: 19 },
  change: { color: C.blue, fontSize: 12.5, fontWeight: '700', marginTop: S.xs },
  table: { padding: S.lg, paddingVertical: S.sm },
  row: { paddingVertical: S.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line, gap: 4 },
  rowLabel: { color: C.muted, fontSize: 12, fontWeight: '700' },
  cells: { flexDirection: 'row', gap: S.md },
  cell: { flex: 1, color: C.navy, fontSize: 13, lineHeight: 19, fontWeight: '600' },
  picker: { padding: S.md, gap: S.sm },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    paddingHorizontal: S.md,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
  },
  search: { flex: 1, minHeight: TAP, color: C.navy, fontSize: 14 },
  result: { flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingVertical: S.sm },
  resultTitle: { color: C.navy, fontSize: 13.5, fontWeight: '700' },
});
