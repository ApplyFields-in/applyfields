/**
 * Programs & seats: the courses the college offers, as students see them on its college page.
 * Same data as the partner website: GET/PUT/DELETE /career/colleges/partner/programs.
 * New programs are picked from the published course catalogue (GET /career/courses?q=).
 * Read-only while the desk is under review (the API only lets a verified desk write).
 */
import type { CourseSummary, InstitutionProgram } from '@applyfields/types';
import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Chips, Empty, ErrorNote, Field, Loading, Muted, Page, SearchBox } from '@/components/ui';
import { api } from '@/lib/api';
import { MODES, MODE_LABEL, durationLabel, feeLabel, toDraft, toInput, type Draft, type Mode } from '@/lib/programs';
import { useSession } from '@/lib/session';
import { useApi } from '@/lib/use-api';
import { C, S } from '@/theme';

const PATH = '/career/colleges/partner/programs';
const MODE_OPTIONS = MODES.map((m) => ({ value: m, label: MODE_LABEL[m] }));

function ProgramForm({ draft, onChange }: { draft: Draft; onChange: (d: Draft) => void }) {
  const set = (k: keyof Draft) => (v: string) => onChange({ ...draft, [k]: v });
  return (
    <View style={{ gap: S.md }}>
      <View style={st.pair}>
        <View style={{ flex: 1 }}>
          <Field label="Seats (intake)" value={draft.seats} onChangeText={set('seats')} keyboardType="number-pad" />
        </View>
        <View style={{ flex: 1 }}>
          <Field label="Duration (months)" value={draft.months} onChangeText={set('months')} keyboardType="number-pad" />
        </View>
      </View>
      <Field label="Fee per year (₹)" value={draft.fee} onChangeText={set('fee')} keyboardType="number-pad" />
      <Text style={st.label}>Mode</Text>
      <View style={{ marginHorizontal: -S.lg }}>
        <Chips options={MODE_OPTIONS} value={draft.mode} onChange={(m: Mode) => onChange({ ...draft, mode: m })} />
      </View>
      <Field label="Fee note (optional)" value={draft.feesText} onChangeText={set('feesText')} placeholder="+ hostel ₹60,000" maxLength={200} />
      <Field
        label="Admission process"
        value={draft.admission}
        onChangeText={set('admission')}
        placeholder="Entrance exam, counselling, cutoffs"
        multiline
        maxLength={1000}
      />
    </View>
  );
}

function ProgramCard({
  p,
  canEdit,
  onSaved,
}: {
  p: InstitutionProgram;
  canEdit: boolean;
  onSaved: (message: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(toDraft(p));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    const body = toInput(draft);
    if ('error' in body) return setError(body.error);
    setBusy(true);
    const res = await api.put<InstitutionProgram>(`${PATH}/${p.course_id}`, body.input);
    setBusy(false);
    if (!res.data) return setError(res.error ?? 'Could not save the program.');
    setError(null);
    setEditing(false);
    onSaved(`Saved ${res.data.short_name || res.data.name}.`);
  }

  function remove() {
    Alert.alert('Remove from your college page?', p.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const res = await api.del<{ removed: boolean }>(`${PATH}/${p.course_id}`);
          if (!res.data) Alert.alert('Could not remove', res.error ?? 'Try again.');
          else onSaved(`Removed ${p.short_name || p.name}.`);
        },
      },
    ]);
  }

  return (
    <Card style={st.card}>
      <Badge label={`${p.level.toUpperCase()} · ${MODE_LABEL[p.mode as Mode] ?? p.mode}`} color={C.navy} />
      <Text style={st.name}>{p.name}</Text>
      {editing ? (
        <>
          <ProgramForm draft={draft} onChange={setDraft} />
          <ErrorNote text={error} />
          <View style={st.pair}>
            <Button label="Cancel" variant="secondary" onPress={() => { setEditing(false); setDraft(toDraft(p)); setError(null); }} style={{ flex: 1 }} />
            <Button label={busy ? 'Saving…' : 'Save'} disabled={busy} onPress={() => void save()} style={{ flex: 1 }} />
          </View>
        </>
      ) : (
        <>
          <View style={st.facts}>
            <Fact label="Seats" value={p.seats?.toLocaleString('en-IN') ?? '—'} />
            <Fact label="Fee" value={feeLabel(p.fee_per_year)} />
            <Fact label="Duration" value={durationLabel(p.duration_months)} />
          </View>
          {p.fees_text ? <Muted>Fee note: {p.fees_text}</Muted> : null}
          {p.admission_process ? <Muted>Admission: {p.admission_process}</Muted> : null}
          {canEdit ? (
            <View style={st.pair}>
              <Button label="Edit" icon="create-outline" variant="secondary" onPress={() => setEditing(true)} style={{ flex: 1 }} />
              <Button label="Remove" icon="trash-outline" variant="danger" onPress={remove} style={{ flex: 1 }} />
            </View>
          ) : null}
        </>
      )}
    </Card>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ minWidth: 90, flexGrow: 1 }}>
      <Muted style={{ fontSize: 12 }}>{label}</Muted>
      <Text style={st.factValue}>{value}</Text>
    </View>
  );
}

/** Add flow: search the catalogue, pick a course, fill the details. */
function AddProgram({ have, onDone }: { have: Set<string>; onDone: (message: string | null) => void }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<CourseSummary[] | null>(null);
  const [picked, setPicked] = useState<CourseSummary | null>(null);
  const [draft, setDraft] = useState<Draft>(toDraft());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const q = query.trim();
  useEffect(() => {
    if (q.length < 2) return setResults(null);
    let live = true;
    const t = setTimeout(async () => {
      const res = await api.get<CourseSummary[]>(`/career/courses?q=${encodeURIComponent(q)}`);
      if (live) setResults((res.data ?? []).filter((c) => !have.has(c.id)).slice(0, 8));
    }, 300);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q, have]);

  async function save() {
    if (!picked) return;
    const body = toInput(draft);
    if ('error' in body) return setError(body.error);
    setBusy(true);
    const res = await api.put<InstitutionProgram>(`${PATH}/${picked.id}`, body.input);
    setBusy(false);
    if (!res.data) return setError(res.error ?? 'Could not add the program.');
    onDone(`Added ${res.data.short_name || res.data.name}.`);
  }

  return (
    <Card style={st.card}>
      <Text style={st.name}>{picked ? picked.name : 'Find the course'}</Text>
      {picked ? (
        <>
          <ProgramForm draft={draft} onChange={setDraft} />
          <ErrorNote text={error} />
          <View style={st.pair}>
            <Button label="Back" variant="secondary" onPress={() => setPicked(null)} style={{ flex: 1 }} />
            <Button label={busy ? 'Adding…' : 'Add to my college'} disabled={busy} onPress={() => void save()} style={{ flex: 1 }} />
          </View>
        </>
      ) : (
        <>
          <View style={{ marginHorizontal: -S.lg }}>
            <SearchBox value={query} onChange={setQuery} placeholder="B.Tech CSE, MBA, B.Pharm…" />
          </View>
          {results?.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => {
                setPicked(c);
                setDraft({ ...toDraft(), months: c.duration_months?.toString() ?? '' });
              }}
              style={({ pressed }) => [st.result, pressed && { opacity: 0.7 }]}
            >
              <Text style={st.resultName}>{c.name}</Text>
              <Muted style={{ fontSize: 12 }}>{c.level.toUpperCase()}</Muted>
            </Pressable>
          ))}
          {results && results.length === 0 ? (
            <Muted>No matching course in the catalogue (or you already offer it). Ask ApplyFields to add a missing course.</Muted>
          ) : null}
          <Button label="Cancel" variant="secondary" onPress={() => onDone(null)} />
        </>
      )}
    </Card>
  );
}

export default function Programs() {
  const { data, loading, error, refreshing, refresh } = useApi<InstitutionProgram[]>(PATH);
  const canEdit = useSession().partner?.verification_status === 'verified';
  const [adding, setAdding] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  function changed(message: string | null) {
    setAdding(false);
    if (!message) return;
    setToast(message);
    void refresh();
  }

  if (loading && !data) return <Loading />;
  if (!data) return <Empty icon="link-outline" title="Could not load programs" body={error ?? undefined} />;

  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Muted>The courses your college offers, with seats and fees. Students see these on your college page.</Muted>
      {toast ? <Text style={st.toast}>{toast}</Text> : null}
      {!canEdit ? <Muted>Read-only while ApplyFields reviews your college desk. Editing opens after approval.</Muted> : null}
      {adding ? (
        <AddProgram have={new Set(data.map((p) => p.course_id))} onDone={changed} />
      ) : canEdit ? (
        <Button label="Add program" icon="add" onPress={() => { setToast(null); setAdding(true); }} />
      ) : null}
      {data.length === 0 && !adding ? (
        <Empty icon="book-outline" title="No programs yet" body="Add the courses you offer so students can find them." />
      ) : (
        data.map((p) => (
          // Key on the saved values too, so a card's form resets after the list reloads.
          <ProgramCard key={`${p.course_id}:${p.seats}:${p.fee_per_year}:${p.duration_months}:${p.mode}`} p={p} canEdit={canEdit} onSaved={changed} />
        ))
      )}
    </Page>
  );
}

const st = StyleSheet.create({
  card: { padding: S.lg, gap: S.md },
  name: { color: C.navy, fontSize: 16, fontWeight: '800' },
  label: { color: C.navy, fontSize: 14, fontWeight: '600' },
  pair: { flexDirection: 'row', gap: S.sm },
  facts: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md },
  factValue: { color: C.navy, fontSize: 14, fontWeight: '700' },
  result: { paddingVertical: S.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  resultName: { color: C.navy, fontSize: 14, fontWeight: '600' },
  toast: { color: C.navy, fontSize: 13, fontWeight: '700', backgroundColor: C.ice, padding: S.md, borderRadius: 12 },
});
