/**
 * Settings, both workspaces. Only switches the API really honours:
 * - notifications: push on/off and email on/off (GET/PUT /notifications/preferences), the same
 *   account-wide preferences the website uses; they cover everything ApplyFields sends this account.
 * - signed-in devices: GET /me/sessions, sign one out (DELETE /me/sessions/:id) or all others
 *   (POST /me/sessions/logout-others; the access token's session id keeps this phone signed in).
 */
import type { NotificationPreferences, UserSessionItem } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, StyleSheet, Switch, Text, View } from 'react-native';

import { Button, Card, ErrorNote, Loading, Muted, Page, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { ago } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, S } from '@/theme';

function Toggle({
  icon,
  title,
  body,
  value,
  disabled,
  onChange,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  value: boolean;
  disabled?: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={st.row}>
      <Ionicons name={icon} size={20} color={C.navy} />
      <View style={{ flex: 1 }}>
        <Text style={st.title}>{title}</Text>
        <Muted>{body}</Muted>
      </View>
      <Switch
        accessibilityLabel={title}
        value={value}
        disabled={disabled}
        onValueChange={onChange}
        trackColor={{ true: C.blue, false: C.line }}
        thumbColor={C.white}
      />
    </View>
  );
}

function Notifications() {
  const { data, loading, error, setData } = useApi<NotificationPreferences>('/notifications/preferences');
  const [saveError, setSaveError] = useState<string | null>(null);

  async function save(change: Partial<Pick<NotificationPreferences, 'push_enabled' | 'email_enabled'>>) {
    if (!data) return;
    const before = data;
    setData({ ...data, ...change }); // flip at once, undo if the save fails
    setSaveError(null);
    const res = await api.put<NotificationPreferences>('/notifications/preferences', change);
    if (res.data) setData(res.data);
    else {
      setData(before);
      setSaveError(res.error ?? 'Not saved. Check your connection and try again.');
    }
  }

  if (loading && !data) return <Loading />;
  if (!data) return <ErrorNote text={error ?? 'Could not load your notification settings.'} />;
  return (
    <Card style={st.card}>
      <Toggle
        icon="phone-portrait-outline"
        title="Push notifications"
        body="Approval updates and notices from ApplyFields on this phone."
        value={data.push_enabled}
        onChange={(v) => void save({ push_enabled: v })}
      />
      <Toggle
        icon="mail-outline"
        title="Email"
        body={data.email_available ? 'The same notices by email.' : 'Add and verify an email on your account to get email.'}
        value={data.email_enabled && data.email_available}
        disabled={!data.email_available}
        onChange={(v) => void save({ email_enabled: v })}
      />
      <ErrorNote text={saveError} />
    </Card>
  );
}

function Devices() {
  const { data, loading, error, refresh } = useApi<UserSessionItem[]>('/me/sessions');
  const [busy, setBusy] = useState(false);
  const others = (data ?? []).filter((d) => !d.isCurrent);

  async function signOut(path: string, method: 'del' | 'post') {
    setBusy(true);
    const res = method === 'del' ? await api.del(path) : await api.post(path);
    setBusy(false);
    if (res.error) Alert.alert('Could not sign out', res.error);
    else void refresh();
  }

  if (loading && !data) return <Loading />;
  if (!data) return <ErrorNote text={error ?? 'Could not load your devices.'} />;
  return (
    <Card style={st.card}>
      {data.map((d) => (
        <View key={d.id} style={st.row}>
          <Ionicons name={/android|iphone|ios|mobile/i.test(d.device) ? 'phone-portrait-outline' : 'desktop-outline'} size={20} color={C.navy} />
          <View style={{ flex: 1 }}>
            <Text style={st.title}>
              {d.device || 'Unknown device'}
              {d.isCurrent ? '  · this phone' : ''}
            </Text>
            <Muted>{[d.location, d.lastActive ? `active ${ago(d.lastActive)}` : null].filter(Boolean).join(' · ')}</Muted>
          </View>
          {d.isCurrent ? null : (
            <Button label="Sign out" variant="secondary" disabled={busy} onPress={() => void signOut(`/me/sessions/${d.id}`, 'del')} />
          )}
        </View>
      ))}
      {others.length > 1 ? (
        <Button
          label="Sign out all other devices"
          icon="log-out-outline"
          variant="danger"
          disabled={busy}
          onPress={() =>
            Alert.alert('Sign out all other devices?', 'This phone stays signed in.', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign out', style: 'destructive', onPress: () => void signOut('/me/sessions/logout-others', 'post') },
            ])
          }
        />
      ) : null}
    </Card>
  );
}

export default function Settings() {
  return (
    <Page>
      <SectionTitle>Notifications</SectionTitle>
      <Notifications />
      <SectionTitle>Signed-in devices</SectionTitle>
      <Devices />
      <Muted>See a device you don’t recognise? Sign it out, then change your password from the sign-in screen (Forgot password).</Muted>
    </Page>
  );
}

const st = StyleSheet.create({
  card: { padding: S.lg, gap: S.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  title: { color: C.navy, fontSize: 14, fontWeight: '700' },
});
