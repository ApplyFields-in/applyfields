/**
 * My applications: the website's tracker (/applications) on the phone. GET /applications lists
 * them; add one by hand, move it to the next stage, edit numbers/dates/notes, or remove it.
 * Jobs tracked from an opportunity page ("Track my application") show up here too.
 * Personal data: never kept on disk (lib/cacheable.ts only allows public lists).
 */
import type {
  ApplicationTrackerItem,
  ApplicationTrackerListResponse,
  ApplicationTrackerStatus,
} from '@applyfields/types';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';

import { Badge, Button, Card, Chips, Empty, Loading, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { STAGES, STAGE_LABEL, nextStage, validDate } from '@/lib/tracker';
import { useApi, useRefreshOnFocus } from '@/lib/use-api';
import { C, R, S, card, column } from '@/theme';

const STAGE_COLOR: Record<ApplicationTrackerStatus, string> = {
  saved: C.mutedNavy,
  planning: C.warn,
  applied: C.blue,
  exam_interview: C.blue,
  selected: C.good,
  rejected: C.bad,
  completed: C.good,
};

type Form = {
  id: string | null; // null = new
  title: string;
  organization: string;
  status: ApplicationTrackerStatus;
  application_number: string;
  roll_number: string;
  exam_date: string;
  exam_center: string;
  notes: string;
};

const EMPTY: Form = {
  id: null,
  title: '',
  organization: '',
  status: 'planning',
  application_number: '',
  roll_number: '',
  exam_date: '',
  exam_center: '',
  notes: '',
};

function toForm(a: ApplicationTrackerItem): Form {
  return {
    id: a.id,
    title: a.title,
    organization: a.organization,
    status: a.status,
    application_number: a.application_number ?? '',
    roll_number: a.roll_number ?? '',
    exam_date: a.exam_date?.slice(0, 10) ?? '',
    exam_center: a.exam_center ?? '',
    notes: a.notes ?? '',
  };
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  multiline,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={{ gap: 4 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={C.muted}
        multiline={multiline}
        style={[s.input, multiline && s.multiline]}
      />
    </View>
  );
}

function Editor({ initial, onDone }: { initial: Form; onDone: (saved: boolean) => void }) {
  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const set = (k: keyof Form) => (v: string) => setF((x) => ({ ...x, [k]: v }));
  const isNew = f.id === null;

  async function save() {
    if (isNew && !f.title.trim()) return setError('Give it a name, for example "SSC CGL 2026".');
    if (!validDate(f.exam_date)) return setError('Write the exam date as YYYY-MM-DD, for example 2027-03-14.');
    setSaving(true);
    setError(null);
    // Editing: an emptied field clears it (null); a new entry just leaves it out.
    const blank = isNew ? undefined : null;
    const fields = {
      status: f.status,
      application_number: f.application_number.trim() || blank,
      roll_number: f.roll_number.trim() || blank,
      exam_date: f.exam_date.trim() || blank,
      exam_center: f.exam_center.trim() || blank,
      notes: f.notes.trim() || blank,
    };
    const res = isNew
      ? await api.post<ApplicationTrackerItem>('/applications', {
          ...fields,
          title: f.title.trim(),
          organization: f.organization.trim() || 'Recruitment Commission',
        })
      : await api.put<ApplicationTrackerItem>(`/applications/${f.id}`, fields);
    setSaving(false);
    if (res.error) setError(res.error);
    else onDone(true);
  }

  return (
    <Card style={s.editor}>
      <Text style={s.title}>{isNew ? 'Add an application' : f.title}</Text>
      {isNew ? (
        <>
          <Field label="Name" value={f.title} onChange={set('title')} placeholder="SSC CGL 2026" />
          <Field label="Organisation" value={f.organization} onChange={set('organization')} placeholder="Staff Selection Commission" />
        </>
      ) : null}
      <Text style={s.label}>Stage</Text>
      <View style={{ marginHorizontal: -S.lg }}>
        <Chips options={STAGES} value={f.status} onChange={(v) => setF((x) => ({ ...x, status: v }))} />
      </View>
      <Field label="Application number" value={f.application_number} onChange={set('application_number')} />
      <Field label="Roll number" value={f.roll_number} onChange={set('roll_number')} />
      <Field label="Exam date" value={f.exam_date} onChange={set('exam_date')} placeholder="YYYY-MM-DD" />
      <Field label="Exam centre" value={f.exam_center} onChange={set('exam_center')} />
      <Field label="Notes" value={f.notes} onChange={set('notes')} multiline />
      {error ? <Text style={s.error}>{error}</Text> : null}
      <View style={s.pair}>
        <Button label="Cancel" variant="secondary" onPress={() => onDone(false)} style={{ flex: 1 }} />
        <Button label={saving ? 'Saving…' : 'Save'} disabled={saving} onPress={() => void save()} style={{ flex: 1 }} />
      </View>
    </Card>
  );
}

function Row({
  a,
  onEdit,
  onChanged,
}: {
  a: ApplicationTrackerItem;
  onEdit: () => void;
  onChanged: () => void;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const next = nextStage(a.status);

  async function advance() {
    if (!next) return;
    setBusy(true);
    const res = await api.put(`/applications/${a.id}`, { status: next });
    setBusy(false);
    if (res.error) Alert.alert('Could not update', res.error);
    else onChanged();
  }

  function remove() {
    Alert.alert('Remove from your tracker?', a.title, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: async () => {
          const res = await api.del(`/applications/${a.id}`);
          if (res.error) Alert.alert('Could not remove', res.error);
          else onChanged();
        },
      },
    ]);
  }

  const facts = [
    a.deadline ? `Last date ${formatDate(a.deadline)}` : null,
    a.exam_date ? `Exam ${formatDate(a.exam_date)}` : null,
    a.application_number ? `App. no. ${a.application_number}` : null,
    a.roll_number ? `Roll no. ${a.roll_number}` : null,
  ].filter(Boolean);

  return (
    <View style={[card, s.row]}>
      <View style={s.head}>
        <Text
          style={[s.title, a.opportunity_id && s.link]}
          numberOfLines={2}
          onPress={a.opportunity_id ? () => router.push({ pathname: '/opportunity/[slug]', params: { slug: a.slug } }) : undefined}
        >
          {a.title}
        </Text>
        <Badge label={STAGE_LABEL[a.status] ?? a.status} color={STAGE_COLOR[a.status] ?? C.mutedNavy} />
      </View>
      <Muted>{a.organization}</Muted>
      {facts.length ? <Muted style={{ fontSize: 12 }}>{facts.join(' · ')}</Muted> : null}
      {a.exam_center ? <Muted style={{ fontSize: 12 }}>Centre: {a.exam_center}</Muted> : null}
      <View style={[s.pair, { marginTop: S.sm }]}>
        {next ? (
          <Button
            label={busy ? 'Moving…' : `Move to ${STAGE_LABEL[next]}`}
            icon="arrow-forward"
            disabled={busy}
            onPress={() => void advance()}
            style={{ flex: 1 }}
          />
        ) : null}
        <Button label="Edit" icon="create-outline" variant="secondary" onPress={onEdit} />
        <Button label="Remove" icon="trash-outline" variant="danger" onPress={remove} />
      </View>
    </View>
  );
}

type Filter = 'all' | ApplicationTrackerStatus;

export default function Applications() {
  const router = useRouter();
  const { signedIn, loading: authLoading } = useAuth();
  const { data, loading, error, refreshing, refresh } = useApi<ApplicationTrackerListResponse>(
    signedIn ? '/applications' : null,
  );
  useRefreshOnFocus(refresh);
  const [filter, setFilter] = useState<Filter>('all');
  const [editing, setEditing] = useState<Form | null>(null);

  if (authLoading || (loading && !refreshing && !data)) return <Loading />;
  if (!signedIn) {
    return (
      <View style={s.gate}>
        <Empty
          icon="clipboard-outline"
          title="Sign in to track your applications"
          body="Keep every form you filled, its application number, exam date and result in one place."
        />
        <Button label="Sign in" onPress={() => router.push('/login')} style={{ marginHorizontal: S.xl }} />
      </View>
    );
  }

  const all = data?.items ?? [];
  const items = filter === 'all' ? all : all.filter((a) => a.status === filter);
  const filters: { value: Filter; label: string }[] = [
    { value: 'all', label: `All (${all.length})` },
    ...STAGES.filter((st) => all.some((a) => a.status === st.value)).map((st) => ({
      value: st.value as Filter,
      label: `${st.label} (${all.filter((a) => a.status === st.value).length})`,
    })),
  ];

  function done(saved: boolean) {
    setEditing(null);
    if (saved) refresh();
  }

  return (
    <FlatList
      data={editing ? [] : items}
      keyExtractor={(a) => a.id}
      renderItem={({ item }) => <Row a={item} onEdit={() => setEditing(toForm(item))} onChanged={refresh} />}
      contentContainerStyle={[column, s.list]}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />}
      ListHeaderComponent={
        editing ? (
          <Editor initial={editing} onDone={done} />
        ) : (
          <View style={{ gap: S.sm }}>
            <Button label="Add an application" icon="add" onPress={() => setEditing(EMPTY)} />
            {all.length ? (
              <View style={{ marginHorizontal: -S.lg }}>
                <Chips options={filters} value={filter} onChange={setFilter} />
              </View>
            ) : null}
          </View>
        )
      }
      ListEmptyComponent={
        editing ? undefined : error ? (
          <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
        ) : (
          <Empty
            icon="clipboard-outline"
            title={all.length ? 'Nothing at this stage' : 'No applications yet'}
            body={all.length ? undefined : 'Add one here, or tap "Track my application" on any job or exam.'}
          />
        )
      }
    />
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, gap: S.md, flexGrow: 1 },
  gate: { flex: 1, justifyContent: 'center', backgroundColor: C.canvas },
  row: { padding: S.lg, gap: 4 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: S.sm, justifyContent: 'space-between' },
  title: { flex: 1, color: C.navy, fontSize: 15, fontWeight: '800' },
  link: { textDecorationLine: 'underline' },
  editor: { padding: S.lg, gap: S.md },
  label: { color: C.navy, fontSize: 13, fontWeight: '700' },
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
  multiline: { minHeight: 88, paddingTop: S.sm, textAlignVertical: 'top' },
  pair: { flexDirection: 'row', gap: S.sm, flexWrap: 'wrap' },
  error: { color: C.bad, fontSize: 13 },
});
