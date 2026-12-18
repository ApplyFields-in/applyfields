/**
 * Review or edit one job on the phone (GET /admin/opportunities/:id, same shape as the review screen).
 * Quick-fix fields only; everything else is kept as saved (lib/opportunity.ts). Long edits (posts, dates,
 * relaxations) stay on the admin website, linked at the bottom.
 * Save → PUT /admin/opportunities/:id · Publish → save, then POST …/publish (reviewer) ·
 * Reject → POST …/status archived + reason (admin, same as the website).
 */
import type { OrganizationOption, ReviewDetail, WriteResult } from '@applyfields/types';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Badge, Button, Card, Empty, ErrorNote, Field, Loading, Muted, Page, SearchBox, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { typeLabel } from '@/lib/format';
import { applyQuickEdit, toInput, toQuickEdit, type QuickEdit } from '@/lib/opportunity';
import { useSession } from '@/lib/session';
import { canUse } from '@/lib/staff';
import { useApi } from '@/lib/use-api';
import { C, S } from '@/theme';

const ADMIN_WEB = (process.env.EXPO_PUBLIC_ADMIN_WEB_URL || 'https://applyfields-admin.vercel.app').replace(/\/$/, '');

const STATUS_TONE: Record<string, string> = {
  draft: C.warn,
  in_review: C.warn,
  published: C.good,
  closed: C.muted,
  archived: C.bad,
};

export default function OpportunityEditor() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const roles = useSession().staff?.roles ?? [];
  const { data: d, error, loading, refresh, setData } = useApi<ReviewDetail>(`/admin/opportunities/${id}`);
  const { data: orgs } = useApi<OrganizationOption[]>('/admin/organizations');
  const base = useMemo(() => (d ? toInput(d) : null), [d]);
  const [form, setForm] = useState<QuickEdit | null>(null);
  const [orgQuery, setOrgQuery] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState<'save' | 'publish' | 'reject' | null>(null);
  const [note, setNote] = useState<{ text: string; ok: boolean } | null>(null);

  // Fill the form once per loaded version (a save bumps the version and refills it).
  useEffect(() => {
    if (base) setForm(toQuickEdit(base));
  }, [base]);

  if (loading && !d) return <Loading />;
  if (!d || !base || !form) return <Empty icon="alert-circle-outline" title="Could not open this job" body={error ?? undefined} />;

  const set = (k: keyof QuickEdit) => (v: string) => setForm((f) => f && { ...f, [k]: v });
  const org = orgs?.find((o) => o.id === form.organization_id);
  const orgMatches = orgQuery.trim()
    ? (orgs ?? [])
        .filter((o) => `${o.name} ${o.short_name ?? ''}`.toLowerCase().includes(orgQuery.trim().toLowerCase()))
        .slice(0, 8)
    : [];

  /** PUT the form; true when saved. */
  async function save(): Promise<boolean> {
    if (!base || !form) return false;
    const built = applyQuickEdit(base, form);
    if ('error' in built) {
      setNote({ text: built.error, ok: false });
      return false;
    }
    const res = await api.put<WriteResult>(`/admin/opportunities/${id}`, built.input);
    if (!res.data) {
      setNote({ text: res.error ?? 'Could not save.', ok: false });
      return false;
    }
    await refresh(); // fresh blockers + version
    return true;
  }

  async function run(kind: 'save' | 'publish' | 'reject') {
    setBusy(kind);
    setNote(null);
    if (kind === 'save') {
      if (await save()) setNote({ text: 'Saved.', ok: true });
    } else if (kind === 'publish') {
      if (await save()) {
        const res = await api.post<WriteResult>(`/admin/opportunities/${id}/publish`);
        if (res.data) {
          setData((prev) => prev && { ...prev, status: res.data!.status });
          setNote({ text: 'Published. Citizens can see it now.', ok: true });
        } else setNote({ text: res.error ?? 'Could not publish.', ok: false });
      }
    } else {
      if (reason.trim().length < 3) setNote({ text: 'Write a short reason for rejecting.', ok: false });
      else {
        const res = await api.post<WriteResult>(`/admin/opportunities/${id}/status`, { status: 'archived', reason: reason.trim() });
        if (res.data) {
          setNote({ text: 'Rejected and archived.', ok: true });
          setTimeout(() => router.back(), 600);
        } else setNote({ text: res.error ?? 'Could not reject.', ok: false });
      }
    }
    setBusy(null);
  }

  const canPublish = canUse(roles, ['reviewer']) && d.status !== 'published';
  const canReject = canUse(roles, ['admin']) && d.status !== 'archived';

  return (
    <>
      <Stack.Screen options={{ title: d.status === 'published' ? 'Edit job' : 'Review draft' }} />
      <Page refreshing={false} onRefresh={() => void refresh()}>
        <Card style={st.card}>
          <View style={st.badges}>
            <Badge label={typeLabel(d.status)} color={STATUS_TONE[d.status] ?? C.muted} />
            <Badge label={typeLabel(d.type)} color={C.blue} />
            {d.needs_care ? <Badge label="Check carefully" color={C.warn} /> : null}
            {d.source.confidence !== null ? <Badge label={`AI ${Math.round(d.source.confidence * 100)}%`} color={C.blue} /> : null}
          </View>
          <Muted>
            v{d.version} · {d.source.key ?? 'manual entry'}
          </Muted>
          {d.missing.length ? (
            <View style={st.blockers}>
              <Text style={st.blockTitle}>Can’t publish yet</Text>
              {d.missing.map((m) => (
                <Text key={m} style={st.blockItem}>
                  • {m}
                </Text>
              ))}
            </View>
          ) : (
            <Text style={[st.blockTitle, { color: C.good }]}>Ready to publish</Text>
          )}
          {d.pdf.url ? (
            <Button
              label="Open official notice"
              icon="document-text-outline"
              variant="secondary"
              onPress={() => void WebBrowser.openBrowserAsync(d.pdf.url!)}
            />
          ) : null}
        </Card>

        <SectionTitle>Basics</SectionTitle>
        <Field label="Title" value={form.title} onChangeText={set('title')} multiline />
        <View style={{ gap: 6 }}>
          <Text style={st.label}>Organisation</Text>
          <Text style={st.value}>{org ? org.name : d.organization.name}</Text>
          <SearchBox value={orgQuery} onChange={setOrgQuery} placeholder="Search to change organisation" />
          {orgMatches.map((o) => (
            <Pressable
              key={o.id}
              accessibilityRole="button"
              onPress={() => {
                set('organization_id')(o.id);
                setOrgQuery('');
              }}
              style={({ pressed }) => [st.orgRow, pressed && { opacity: 0.7 }]}
            >
              <Text style={st.value}>{o.name}</Text>
              {o.short_name ? <Muted>{o.short_name}</Muted> : null}
            </Pressable>
          ))}
        </View>
        <Field label="Notification number" value={form.notification_number} onChangeText={set('notification_number')} />
        <Field label="Summary" value={form.summary} onChangeText={set('summary')} multiline />
        <Field label="Total vacancies" value={form.vacancies_total} onChangeText={set('vacancies_total')} keyboardType="number-pad" />
        <Field label="Fee" value={form.fee_text} onChangeText={set('fee_text')} multiline placeholder="General ₹100, SC/ST/Women nil" />

        <SectionTitle>Dates</SectionTitle>
        <Field label="Application start" value={form.application_start} onChangeText={set('application_start')} placeholder="2026-12-01" autoCapitalize="none" />
        <Field label="Last date" value={form.application_end} onChangeText={set('application_end')} placeholder="2026-12-31" autoCapitalize="none" />

        <SectionTitle>Age</SectionTitle>
        <View style={st.pair}>
          <View style={{ flex: 1 }}>
            <Field label="Minimum" value={form.age_min} onChangeText={set('age_min')} keyboardType="number-pad" />
          </View>
          <View style={{ flex: 1 }}>
            <Field label="Maximum" value={form.age_max} onChangeText={set('age_max')} keyboardType="number-pad" />
          </View>
        </View>

        <SectionTitle>Official links</SectionTitle>
        {(
          [
            ['apply_url', 'Apply link'],
            ['official_page_url', 'Official page'],
            ['notification_pdf_url', 'Notification PDF'],
            ['official_website', 'Official website'],
          ] as const
        ).map(([k, label]) => (
          <Field key={k} label={label} value={form[k]} onChangeText={set(k)} autoCapitalize="none" keyboardType="url" placeholder="https://" />
        ))}

        <ErrorNote text={note && !note.ok ? note.text : null} />
        {note?.ok ? <Text style={st.ok}>{note.text}</Text> : null}

        <View style={{ gap: S.sm }}>
          <Button label={busy === 'save' ? 'Saving…' : 'Save'} icon="save-outline" variant="secondary" disabled={busy !== null} onPress={() => void run('save')} />
          {canPublish ? (
            <Button label={busy === 'publish' ? 'Publishing…' : 'Save & publish'} icon="send-outline" disabled={busy !== null} onPress={() => void run('publish')} />
          ) : null}
        </View>

        {canReject ? (
          <Card style={st.card}>
            <SectionTitle>Reject</SectionTitle>
            <Field label="Reason" value={reason} onChangeText={setReason} multiline placeholder="Duplicate of SSC CGL 2026 / not an official notice…" />
            <Button label={busy === 'reject' ? 'Rejecting…' : 'Reject & archive'} icon="close-circle-outline" variant="danger" disabled={busy !== null} onPress={() => void run('reject')} />
          </Card>
        ) : null}

        <Button
          label="Posts, dates & full editor on the website"
          icon="open-outline"
          variant="secondary"
          onPress={() => void WebBrowser.openBrowserAsync(`${ADMIN_WEB}/${d.status === 'published' ? 'opportunities' : 'review'}/${d.id}`)}
        />
      </Page>
    </>
  );
}

const st = StyleSheet.create({
  card: { padding: S.lg, gap: S.sm },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  blockers: { gap: 2 },
  blockTitle: { color: C.bad, fontSize: 14, fontWeight: '800' },
  blockItem: { color: C.navy, fontSize: 13 },
  label: { color: C.navy, fontSize: 14, fontWeight: '600' },
  value: { color: C.navy, fontSize: 15, fontWeight: '700' },
  orgRow: { paddingVertical: S.sm, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  pair: { flexDirection: 'row', gap: S.md },
  ok: { color: C.good, fontSize: 14, fontWeight: '700' },
});
