/**
 * Eligibility checker, like the website's /eligibility: anyone (signed in or not) enters date of birth,
 * qualification, category and state, and GET /opportunities?eligible=true checks open notifications
 * against each one's real rules (age on its own cut-off date with relaxation, qualification, gender,
 * domicile). A signed-in user's saved profile fills the form and runs the check once.
 */
import type { OpportunityList } from '@applyfields/types';
import { INDIAN_STATES } from '@applyfields/types';
import { useEffect, useMemo, useState } from 'react';
import { FlatList, StyleSheet, Text, TextInput, View } from 'react-native';

import { OpportunityCard } from '@/components/opportunity-card';
import { Button, Chips, Empty, Loading, Muted } from '@/components/ui';
import { useAuth } from '@/lib/auth';
import { CATEGORIES, EDUCATION_LEVELS, highestLevel, parseDob, showDob } from '@/lib/eligibility';
import { useApi } from '@/lib/use-api';
import { C, R, S, TAP, column } from '@/theme';

const STATES = [{ value: 'ALL', label: 'All India' }, ...INDIAN_STATES.map((s) => ({ value: s.code, label: s.name }))];

export default function Eligibility() {
  const { me } = useAuth();
  const [dob, setDob] = useState('');
  const [edu, setEdu] = useState('');
  const [category, setCategory] = useState('');
  const [state, setState] = useState('ALL');
  const [error, setError] = useState<string | null>(null);
  // The query of the last check; null = nothing checked yet.
  const [path, setPath] = useState<string | null>(null);

  const gender = me?.profile?.gender;

  function check(c = { dob, edu, category, state }) {
    const iso = parseDob(c.dob);
    if (!iso) return setError('Enter your date of birth as DD/MM/YYYY.');
    if (!c.edu) return setError('Pick your highest qualification.');
    setError(null);
    const q = new URLSearchParams({ eligible: 'true', dob: iso, edu: c.edu });
    if (c.category) q.set('social', c.category);
    if (c.state !== 'ALL') q.set('domicile', c.state);
    if (gender && gender !== 'prefer_not_to_say') q.set('gender', gender);
    setPath(`/opportunities?${q}`);
  }

  // Saved profile → form, checked once.
  useEffect(() => {
    const p = me?.profile;
    if (!p) return;
    const saved = {
      dob: showDob(p.date_of_birth ?? ''),
      edu: highestLevel((me.education ?? []).map((e) => e.level as string)),
      category: p.category ?? '',
      state: p.domicile_state_code ?? 'ALL',
    };
    setDob(saved.dob);
    setEdu(saved.edu);
    setCategory(saved.category);
    setState(saved.state);
    if (saved.dob && saved.edu) check(saved);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [me?.user.id]);

  const { data, loading, error: loadError } = useApi<OpportunityList>(path);
  const items = useMemo(() => (path ? (data?.items ?? []) : []), [path, data]);
  const eligible = items.filter((o) => o.eligibility === 'eligible').length;
  const likely = items.filter((o) => o.eligibility === 'likely_eligible').length;
  const counts = [
    eligible && `${eligible} you qualify for`,
    likely && `${likely} you likely qualify for`,
    items.length > eligible + likely && `${items.length - eligible - likely} to check yourself`,
  ];

  const form = (
    <View style={{ gap: S.md, marginBottom: S.md }}>
      <Muted>
        We check each open notification against its own rules: age on its cut-off date with category
        relaxation, qualification and state.
      </Muted>
      <View style={{ gap: 6 }}>
        <Text style={s.label}>Date of birth</Text>
        <TextInput
          value={dob}
          onChangeText={setDob}
          placeholder="DD/MM/YYYY"
          placeholderTextColor={C.muted}
          keyboardType="numbers-and-punctuation"
          maxLength={10}
          accessibilityLabel="Date of birth, DD/MM/YYYY"
          style={s.input}
        />
      </View>
      <Text style={s.label}>Highest qualification</Text>
      <View style={s.bleed}>
        <Chips options={[...EDUCATION_LEVELS]} value={edu} onChange={setEdu} />
      </View>
      <Text style={s.label}>Category</Text>
      <View style={s.bleed}>
        <Chips options={[...CATEGORIES]} value={category} onChange={setCategory} />
      </View>
      <Text style={s.label}>Domicile state</Text>
      <View style={s.bleed}>
        <Chips options={STATES} value={state} onChange={setState} />
      </View>
      {error ? <Text style={s.error}>{error}</Text> : null}
      <Button label="Check eligibility" icon="checkmark-done" onPress={() => check()} />
      {path && !loading && items.length ? (
        <Muted>{counts.filter(Boolean).join(' · ')}</Muted>
      ) : null}
    </View>
  );

  return (
    <FlatList
      data={items}
      keyExtractor={(i) => i.slug}
      renderItem={({ item }) => <OpportunityCard item={item} />}
      contentContainerStyle={[column, s.list]}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={form}
      ListEmptyComponent={
        !path ? undefined : loading ? (
          <Loading label="Checking open notifications…" />
        ) : loadError ? (
          <Empty pose="page-error" title="Could not check" body={loadError} />
        ) : (
          <Empty
            pose="not-eligible"
            title="Nothing open fits these details"
            body="New notifications come out every week. Check again soon, or change a detail above."
          />
        )
      }
    />
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, gap: S.md, flexGrow: 1 },
  label: { color: C.navy, fontSize: 14, fontWeight: '700', marginBottom: -S.sm },
  input: {
    minHeight: TAP,
    paddingHorizontal: S.md,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.inputBorder,
    backgroundColor: C.inputBg,
    color: C.navy,
    fontSize: 15,
  },
  // Chips pad their own row; cancel the list padding so they scroll edge to edge.
  bleed: { marginHorizontal: -S.lg, marginVertical: -S.sm },
  error: { color: C.bad, fontSize: 13, fontWeight: '600' },
});
