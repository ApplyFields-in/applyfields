/**
 * Profile — who you are, what the eligibility engine knows, and the switches
 * for push alerts. The three detail sections fold; their edit sheets are in
 * components/profile-forms.tsx. "What's missing" on top opens the right sheet.
 */
import type { NotificationPreferences, UserEducation } from '@applyfields/types';
import { INDIAN_STATES } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Alert,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SuccessCheck } from '@/components/animated-icons';
import { NotificationRules } from '@/components/notification-rules';
import { AddressForm, EducationForm, PersonalForm } from '@/components/profile-forms';
import { ToolLinks } from '@/components/tool-links';
import { Badge, Button, Card, Loading, Muted, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate, rupees } from '@/lib/format';
import { LANGUAGES, useLocale, useProfileText } from '@/lib/locale';
import { registerForPush } from '@/lib/push';
import { useApi } from '@/lib/use-api';
import {
  isMascotIconSupported,
  resetMascotIcon,
  setAutoEnabled,
  useMascotSettings,
} from '@/services/mascot/IconManager';
import type { MascotIcon } from '@/services/mascot/MascotEventTypes';
import { C, R, S, TAP, column } from '@/theme';

const SITE = 'https://applyfields.com';

type SectionKey = 'eligibility' | 'address' | 'education';
const stateName = (code?: string | null) => INDIAN_STATES.find((st) => st.code === code)?.name ?? code;

export default function Profile() {
  const router = useRouter();
  // ?section=alerts (avatar / Alerts tab long-press menu): scroll to that card once it is laid out.
  const { section } = useLocalSearchParams<{ section?: string }>();
  const scrollRef = useRef<ComponentRef<typeof ScrollView>>(null);
  const jumped = useRef<string | null>(null);
  const mark = (key: string) => (e: LayoutChangeEvent) => {
    if (key !== section || jumped.current === section) return;
    jumped.current = section;
    scrollRef.current?.scrollTo({ y: Math.max(0, e.nativeEvent.layout.y - S.sm), animated: true });
  };
  const { me, name, signedIn, loading, logout, reload } = useAuth();
  const insets = useSafeAreaInsets();
  const { data: education, refresh: refreshEducation } = useApi<UserEducation[]>(
    signedIn ? '/me/education' : null,
  );
  const { data: prefs } = useApi<NotificationPreferences>(
    signedIn ? '/notifications/preferences' : null,
  );

  const [push, setPush] = useState<boolean | null>(null);
  useEffect(() => {
    if (prefs) setPush(prefs.push_enabled);
  }, [prefs]);

  const tx = useProfileText();
  // Folded until opened; a ?section= link opens its own.
  const [open, setOpen] = useState<Partial<Record<SectionKey, boolean>>>({});
  const [form, setForm] = useState<SectionKey | null>(null);
  const [editing, setEditing] = useState<UserEducation | undefined>();
  const [saved, setSaved] = useState<SectionKey | null>(null);

  if (loading) return <Loading />;

  if (!signedIn || !me) {
    return (
      <ScrollView contentContainerStyle={[column, s.gate]}>
        <Ionicons name="person-circle-outline" size={56} color={C.line} />
        <Text style={s.h1}>You are signed out</Text>
        <Muted style={{ textAlign: 'center' }}>
          Sign in to check eligibility, save opportunities and get reminders.
        </Muted>
        <Button label="Sign in" onPress={() => router.replace('/login')} style={s.gateButton} />
        <ToolLinks />
        <LanguageCard />
        <MascotIconCard />
      </ScrollView>
    );
  }

  const p = me.profile;
  const schooling = education ?? me.education ?? [];
  // Same five fields as EligibilityService.missing in the API: what the eligibility rules read.
  const missing = (
    [
      ['dob', 'eligibility', p?.date_of_birth],
      ['gender', 'eligibility', p?.gender],
      ['category', 'eligibility', p?.category],
      ['domicile', 'address', p?.domicile_state_code],
      ['edu_title', 'education', schooling.length],
    ] as const
  ).filter(([, , value]) => !value);

  function edit(key: SectionKey, item?: UserEducation) {
    setSaved(null);
    setEditing(item);
    setForm(key);
  }

  /** After a good save: fresh data, and the section opens with a tick. */
  async function onSaved() {
    if (form === 'education') refreshEducation();
    await reload();
    setSaved(form);
    if (form) setOpen((o) => ({ ...o, [form]: true }));
  }

  const sectionProps = (key: SectionKey) => ({
    open: open[key] ?? section === key,
    saved: saved === key,
    onToggle: () => setOpen((o) => ({ ...o, [key]: !(o[key] ?? section === key) })),
  });

  async function togglePush(next: boolean) {
    setPush(next);
    const res = await api.put('/notifications/preferences', { push_enabled: next });
    if (res.error) {
      setPush(!next);
      Alert.alert('Could not save', res.error);
      return;
    }
    if (next) await registerForPush();
  }

  function confirmLogout() {
    Alert.alert('Sign out?', 'You will stop getting reminders on this phone.', [
      { text: 'Stay signed in', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: async () => {
          await logout();
          router.replace('/');
        },
      },
    ]);
  }

  const removeEducation = (id: string, label: string) => {
    Alert.alert(tx('confirm_remove', { x: label }), undefined, [
      { text: tx('cancel'), style: 'cancel' },
      {
        text: tx('remove_x', { x: label }),
        style: 'destructive',
        onPress: async () => {
          const res = await api.del(`/me/education/${id}`);
          if (res.error) return Alert.alert(tx('remove_failed'), res.error);
          refreshEducation();
          await reload();
        },
      },
    ]);
  };

  return (
    <ScrollView ref={scrollRef} contentContainerStyle={[column, s.page, { paddingBottom: S.xxl + insets.bottom }]}>
      {/* Identity Card */}
      <Card style={[s.card, s.identity]}>
        <View style={s.avatar}>
          <Text style={s.avatarText}>{name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>{name}</Text>
          {me.user.email ? <Muted>{me.user.email}</Muted> : null}
          {me.user.phone ? <Muted>{me.user.phone}</Muted> : null}
          <View style={s.verifyRow}>
            {me.user.email_verified ? <Badge label="Email verified" color={C.good} /> : null}
            {me.user.phone_verified ? <Badge label="Phone verified" color={C.good} /> : null}
          </View>
        </View>
      </Card>

      {missing.length ? (
        <Card style={[s.card, s.missing]}>
          <Text accessibilityRole="header" style={s.h2}>{tx('missing_title')}</Text>
          <Muted>{tx('missing_hint')}</Muted>
          <View style={s.gaps}>
            {missing.map(([word, key]) => (
              <Pressable key={word} accessibilityRole="button" onPress={() => edit(key)} style={s.gap}>
                <Ionicons name="add" size={16} color={C.blue} />
                <Text style={s.gapText}>{tx(word)}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      ) : (
        <View style={s.ready}>
          <Ionicons name="checkmark-circle" size={18} color={C.good} />
          <Text style={s.readyText}>{tx('missing_none')}</Text>
        </View>
      )}

      <View onLayout={mark('eligibility')} style={s.marker} />
      <Section
        {...sectionProps('eligibility')}
        title={tx('personal_title')}
        done={!!(p?.date_of_birth && p.gender && p.category)}
        action={tx('edit')}
        onAction={() => edit('eligibility')}
      >
        <Row label={tx('dob')} value={p?.date_of_birth ? formatDate(p.date_of_birth) : null} />
        <Row label={tx('gender')} value={p?.gender ? tx(`gender_${p.gender}`) : null} />
        <Row label={tx('category')} value={p?.category} />
        <Row label={tx('income')} value={p?.annual_family_income ? rupees(p.annual_family_income) : null} />
        {p?.is_pwbd ? <Row label={tx('pwbd')} value={p.pwbd_type ?? '✓'} /> : null}
        {p?.is_ex_serviceman ? <Row label={tx('exserviceman')} value="✓" /> : null}
      </Section>

      <View onLayout={mark('address')} style={s.marker} />
      <Section
        {...sectionProps('address')}
        title={tx('address_title')}
        done={!!(p?.state_code && p.domicile_state_code)}
        action={tx('edit')}
        onAction={() => edit('address')}
      >
        <Row label={tx('state_now')} value={stateName(p?.state_code)} />
        <Row label={tx('district')} value={p?.district} />
        <Row label={tx('domicile')} value={stateName(p?.domicile_state_code)} />
      </Section>

      <View onLayout={mark('education')} style={s.marker} />
      <Section
        {...sectionProps('education')}
        title={tx('edu_title')}
        done={schooling.length > 0}
        action={tx('edu_add')}
        onAction={() => edit('education')}
      >
        {schooling.length ? (
          schooling.map((e) => {
            const label = e.degree || tx(`lvl_${e.level}`);
            return (
              <View key={e.id} style={s.edu}>
                <View style={{ flex: 1 }}>
                  <Text style={s.eduTitle}>
                    {label}
                    {e.stream ? ` · ${e.stream}` : ''}
                  </Text>
                  <Muted>
                    {[
                      e.institution_name || e.board_or_university,
                      e.year_of_passing,
                      e.score ? `${e.score}${e.score_type === 'percentage' ? '%' : e.score_type === 'cgpa' ? ' CGPA' : ''}` : null,
                      e.status === 'pursuing' ? tx('st_pursuing') : null,
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </Muted>
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel={tx('edit_x', { x: label })} onPress={() => edit('education', e)} style={s.iconButton}>
                  <Ionicons name="create-outline" size={18} color={C.blue} />
                </Pressable>
                <Pressable accessibilityRole="button" accessibilityLabel={tx('remove_x', { x: label })} onPress={() => removeEducation(e.id, label)} style={s.iconButton}>
                  <Ionicons name="trash-outline" size={18} color={C.bad} />
                </Pressable>
              </View>
            );
          })
        ) : (
          <Muted style={{ paddingVertical: S.sm }}>{tx('edu_none')}</Muted>
        )}
      </Section>

      <View onLayout={mark('language')} style={s.marker} />
      <LanguageCard />

      {/* Alerts Card */}
      <View onLayout={mark('alerts')} style={s.marker} />
      <Card style={s.card}>
        <SectionTitle>Alerts</SectionTitle>
        <View style={s.switchRow}>
          <View style={{ flex: 1 }}>
            <Text style={s.switchLabel}>Push notifications</Text>
            <Muted>Reminders before a last date, plus results and admit cards.</Muted>
          </View>
          <Switch
            value={push ?? false}
            onValueChange={togglePush}
            trackColor={{ true: C.blue, false: C.line }}
            thumbColor={C.white}
          />
        </View>
        {prefs ? (
          <View style={{ marginTop: S.lg }}>
            <NotificationRules initial={prefs} />
          </View>
        ) : null}
      </Card>

      <View onLayout={mark('app-icon')} style={s.marker} />
      <MascotIconCard />

      <ToolLinks />
      <Button label="My applications" icon="clipboard-outline" variant="secondary" onPress={() => router.push('/applications')} />
      <Button label="My bookings" icon="calendar-outline" variant="secondary" onPress={() => router.push('/bookings')} />
      <Button
        label="View full web profile"
        icon="open-outline"
        variant="secondary"
        onPress={() => WebBrowser.openBrowserAsync(`${SITE}/profile`)}
      />
      <Button label="Sign out" icon="log-out-outline" variant="danger" onPress={confirmLogout} />

      {form === 'eligibility' ? <PersonalForm profile={p} onClose={() => setForm(null)} onSaved={onSaved} /> : null}
      {form === 'address' ? <AddressForm profile={p} onClose={() => setForm(null)} onSaved={onSaved} /> : null}
      {form === 'education' ? <EducationForm item={editing} onClose={() => setForm(null)} onSaved={onSaved} /> : null}
    </ScrollView>
  );
}

/** Language switch. Content comes back in the chosen language via Accept-Language. */
function LanguageCard() {
  const { locale, setLocale } = useLocale();
  return (
    <Card style={[s.card, { alignSelf: 'stretch' }]}>
      <SectionTitle>Language</SectionTitle>
      <View style={s.langRow}>
        {LANGUAGES.map((l) => {
          const active = l.code === locale;
          return (
            <Pressable
              key={l.code}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              onPress={() => setLocale(l.code)}
              style={[s.lang, active && s.langActive]}
            >
              <Text style={[s.langText, active && s.langTextActive]}>{l.nativeName}</Text>
            </Pressable>
          );
        })}
      </View>
    </Card>
  );
}

const ICON_LABEL: Record<MascotIcon, string> = {
  logo: 'ApplyFields logo',
  default: 'Mascot',
  sleeping: 'Sleeping',
  active: 'Active',
  notification: 'Alert',
  thinking: 'Thinking',
  achievement: 'Achievement',
};

/** Dynamic mascot app icon. Hidden where the native module isn't built in (Expo Go, web). */
function MascotIconCard() {
  const { autoEnabled, current } = useMascotSettings();
  if (!isMascotIconSupported()) return null;

  function toggle(next: boolean) {
    if (!next || Platform.OS !== 'ios') return setAutoEnabled(next);
    // Apple shows its own message on every icon change and offers no silent option: ask first.
    Alert.alert(
      'Change the icon automatically?',
      'Your iPhone shows a short "You have changed the icon" message each time. ApplyFields changes it at most once a day (sooner for a deadline or a new milestone), only while the app is open.',
      [
        { text: 'Not now', style: 'cancel' },
        { text: 'Turn on', onPress: () => setAutoEnabled(true) },
      ],
    );
  }

  async function restore() {
    if (!(await resetMascotIcon())) Alert.alert('Could not change the icon', 'Please try again in a moment.');
  }

  return (
    <Card style={[s.card, { alignSelf: 'stretch' }]}>
      <SectionTitle>App icon</SectionTitle>
      <View style={s.switchRow}>
        <View style={{ flex: 1 }}>
          <Text style={s.switchLabel}>Dynamic mascot icon</Text>
          <Muted>
            The mascot on your home screen reacts: a bell for a deadline, a star after you apply,
            asleep when you have been away.
          </Muted>
        </View>
        <Switch
          value={autoEnabled}
          onValueChange={toggle}
          trackColor={{ true: C.blue, false: C.line }}
          thumbColor={C.white}
        />
      </View>
      <Muted style={{ marginTop: S.sm }}>
        Current icon: {ICON_LABEL[current]}.{' '}
        {Platform.OS === 'ios'
          ? 'iPhone shows a system message whenever the icon changes.'
          : 'Changes appear after you leave the app; some launchers take a moment.'}
      </Muted>
      {current !== 'logo' ? (
        <Button
          label="Restore ApplyFields logo"
          icon="refresh-outline"
          variant="secondary"
          onPress={restore}
          style={{ marginTop: S.md }}
        />
      ) : null}
    </Card>
  );
}

/** A section that folds. Its header says whether it is filled, so a closed one still tells you something. */
function Section({
  title,
  done,
  open,
  saved,
  onToggle,
  action,
  onAction,
  children,
}: {
  title: string;
  done: boolean;
  open: boolean;
  saved: boolean;
  onToggle: () => void;
  action: string;
  onAction: () => void;
  children: React.ReactNode;
}) {
  const tx = useProfileText();
  return (
    <Card style={s.section}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={onToggle} style={s.sectionHead}>
        <Text style={s.sectionTitle}>{title}</Text>
        {saved ? (
          <View accessibilityLiveRegion="polite" style={s.savedRow}>
            <SuccessCheck size={20} color={C.good} />
            <Text style={s.savedText}>{tx('saved')}</Text>
          </View>
        ) : done ? (
          <Ionicons name="checkmark-circle" size={18} color={C.good} accessibilityLabel={tx('done')} />
        ) : (
          <Muted>{tx('not_done')}</Muted>
        )}
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={18} color={C.muted} />
      </Pressable>
      {open ? (
        <View style={s.sectionBody}>
          {children}
          <Button label={action} icon="create-outline" variant="secondary" onPress={onAction} style={{ marginTop: S.md }} />
        </View>
      ) : null}
    </Card>
  );
}

function Row({ label, value }: { label: string; value?: string | null }) {
  const tx = useProfileText();
  return (
    <View style={s.row}>
      <Text style={s.rowKey}>{label}</Text>
      <Text style={[s.rowValue, !value && { color: C.muted, fontWeight: '400' }]}>{value || tx('not_set')}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  /** Zero-height scroll target before a section; the negative margin cancels the page gap. */
  marker: { marginBottom: -S.md },
  gate: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: S.xl, gap: S.sm },
  gateButton: { alignSelf: 'stretch', marginTop: S.lg },
  card: { padding: S.lg },
  missing: { gap: S.xs, borderColor: '#F3D9A4', backgroundColor: '#FFF9EC' },
  gaps: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm, marginTop: S.sm },
  gap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.xs,
    minHeight: TAP,
    paddingHorizontal: S.md,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: '#F3D9A4',
    backgroundColor: C.white,
  },
  gapText: { color: C.navy, fontSize: 14, fontWeight: '700' },
  ready: { flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingHorizontal: S.sm },
  readyText: { flex: 1, color: C.good, fontSize: 13, fontWeight: '700' },
  section: { paddingHorizontal: S.lg },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 56, paddingVertical: S.sm },
  sectionTitle: { flex: 1, color: C.navy, fontSize: 15, fontWeight: '800' },
  sectionBody: { paddingBottom: S.lg },
  savedRow: { flexDirection: 'row', alignItems: 'center', gap: S.xs },
  savedText: { color: C.good, fontSize: 13, fontWeight: '700' },
  iconButton: { width: TAP, height: TAP, alignItems: 'center', justifyContent: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: S.lg },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: R.pill,
    backgroundColor: C.navy,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { color: C.white, fontSize: 22, fontWeight: '800' },
  h1: { color: C.navy, fontSize: 19, fontWeight: '800', marginTop: S.sm },
  h2: { color: C.navy, fontSize: 17, fontWeight: '800' },
  verifyRow: { flexDirection: 'row', gap: S.sm, marginTop: 6, flexWrap: 'wrap' },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: S.md,
    paddingVertical: 7,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
  },
  rowKey: { color: C.muted, fontSize: 13, flex: 1 },
  rowValue: {
    color: C.navy,
    fontSize: 13,
    fontWeight: '600',
    maxWidth: '55%',
  },
  edu: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: S.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: C.line,
    gap: S.xs,
  },
  eduTitle: { color: C.navy, fontSize: 14, fontWeight: '700' },
  switchRow: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  switchLabel: { color: C.navy, fontSize: 14, fontWeight: '700' },
  langRow: { flexDirection: 'row', gap: S.sm, flexWrap: 'wrap' },
  lang: {
    flexGrow: 1,
    alignItems: 'center',
    paddingVertical: S.sm,
    paddingHorizontal: S.md,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  langActive: { backgroundColor: C.navy, borderColor: C.navy },
  langText: { color: C.navy, fontSize: 14, fontWeight: '700' },
  langTextActive: { color: C.white },
});
