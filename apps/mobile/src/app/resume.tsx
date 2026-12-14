/**
 * Resume builder, the website's /resume/edit on a phone. Same data (ResumeBuilderData, shared draft
 * helpers from @applyfields/types): loads the saved one from GET /me/resume, else starts from the
 * profile. The draft is kept on the phone between visits. "Share PDF" prints it on the device
 * (expo-print) and opens the share sheet; "Save to profile" uploads that PDF + the data to
 * POST /me/resume, like the website.
 */
import type { EducationLevel, MeResponse, ResumeBuilderData } from '@applyfields/types';
import {
  INDIAN_STATES,
  createBlankCertification,
  createBlankEducation,
  createBlankExperience,
  createBlankProject,
  createEmptyResume,
  getPdfFileName,
  hasResumeContent,
  normalizeResumeDraft,
  prefillFromAccount,
} from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import { useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, Card, Chips, Loading, SectionTitle } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { resumeHtml } from '@/lib/resume-html';
import { C, R, S, column } from '@/theme';

const draftFile = () => new File(Paths.document, 'resume-draft.json');

const LEVELS: { value: EducationLevel; label: string }[] = [
  { value: '10th', label: '10th' },
  { value: '12th', label: '12th' },
  { value: 'iti', label: 'ITI' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'graduate', label: 'Graduate' },
  { value: 'post_graduate', label: 'PG' },
  { value: 'phd', label: 'PhD' },
];

const stateName = (code: string) => INDIAN_STATES.find((s) => s.code === code)?.name ?? code;
const lines = (text: string) => text.split('\n');
const list = (text: string) => text.split(',').map((x) => x.trim()).filter(Boolean);
const num = (text: string) => (text.trim() && !Number.isNaN(Number(text)) ? Number(text) : null);

/** What the API's schema accepts: no blank bullets, years 1950–2040, scores 0–100. */
function clean(r: ResumeBuilderData): ResumeBuilderData {
  const bullets = (xs: string[]) => xs.map((b) => b.trim()).filter(Boolean).slice(0, 20);
  return {
    ...r,
    experience: r.experience.map((e) => ({ ...e, bullets: bullets(e.bullets) })),
    projects: r.projects.map((p) => ({ ...p, bullets: bullets(p.bullets) })),
    education: r.education.map((e) => ({
      ...e,
      year_of_passing: e.year_of_passing && e.year_of_passing >= 1950 && e.year_of_passing <= 2040 ? e.year_of_passing : null,
      score: e.score != null && e.score >= 0 && e.score <= 100 ? e.score : null,
    })),
    updated_at: new Date().toISOString(),
  };
}

async function printPdf(r: ResumeBuilderData, base64: boolean) {
  return Print.printToFileAsync({ html: resumeHtml(r, stateName), base64 });
}

export default function Resume() {
  const { me, signedIn, loading: authLoading } = useAuth();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [r, setR] = useState<ResumeBuilderData | null>(null);
  const [hasSaved, setHasSaved] = useState(false);
  const [busy, setBusy] = useState<'share' | 'save' | null>(null);
  const loadedFor = useRef<string | null | undefined>(undefined);

  // Phone draft first; else the resume saved on the account; else a fresh one from the profile.
  useEffect(() => {
    if (authLoading || loadedFor.current === (me?.user.id ?? null)) return;
    loadedFor.current = me?.user.id ?? null;
    void (async () => {
      let draft: ResumeBuilderData | null = null;
      try {
        if (draftFile().exists) draft = normalizeResumeDraft(JSON.parse(draftFile().textSync()));
      } catch {
        draft = null;
      }
      if (signedIn) {
        const res = await api.get<{ builder: ResumeBuilderData | null; resume: unknown }>('/me/resume');
        setHasSaved(!!res.data?.resume);
        if ((!draft || !hasResumeContent(draft)) && res.data?.builder) draft = normalizeResumeDraft(res.data.builder);
      }
      setR(prefillFromAccount(draft ?? createEmptyResume(), me as MeResponse | null));
    })();
  }, [authLoading, signedIn, me]);

  // Keep the draft on the phone as it changes.
  useEffect(() => {
    if (!r) return;
    const t = setTimeout(() => {
      try {
        draftFile().write(JSON.stringify(r));
      } catch {
        // Out of space or no permission: the draft just isn't kept.
      }
    }, 600);
    return () => clearTimeout(t);
  }, [r]);

  if (!r) return <Loading label="Opening your resume…" />;

  const set = (patch: Partial<ResumeBuilderData>) => setR({ ...r, ...patch });
  const setPersonal = (patch: Partial<ResumeBuilderData['personal']>) => set({ personal: { ...r.personal, ...patch } });
  function setItem<K extends 'experience' | 'education' | 'projects' | 'certifications'>(
    key: K,
    i: number,
    patch: Partial<ResumeBuilderData[K][number]>,
  ) {
    set({ [key]: r![key].map((x, j) => (j === i ? { ...x, ...patch } : x)) } as Partial<ResumeBuilderData>);
  }
  const remove = (key: 'experience' | 'education' | 'projects' | 'certifications', i: number) =>
    set({ [key]: (r[key] as unknown[]).filter((_, j) => j !== i) } as Partial<ResumeBuilderData>);

  async function share() {
    setBusy('share');
    try {
      const { uri } = await printPdf(clean(r!), false);
      const named = new File(Paths.cache, getPdfFileName(r!));
      if (named.exists) named.delete();
      new File(uri).move(named);
      await Sharing.shareAsync(named.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Share your resume' });
    } catch (e) {
      Alert.alert('Could not make the PDF', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(null);
    }
  }

  async function upload() {
    setBusy('save');
    try {
      const draft = clean(r!);
      const { base64 } = await printPdf(draft, true);
      const res = await api.post<{ resume: unknown }>('/me/resume', {
        fileName: getPdfFileName(draft),
        mimeType: 'application/pdf',
        fileBase64: `data:application/pdf;base64,${base64}`,
        builder: draft,
      });
      if (res.error || !res.data?.resume) Alert.alert('Could not save', res.error ?? 'Please try again.');
      else {
        setHasSaved(true);
        Alert.alert('Saved', 'Your resume PDF is on your ApplyFields profile.');
      }
    } catch (e) {
      Alert.alert('Could not save', e instanceof Error ? e.message : 'Please try again.');
    } finally {
      setBusy(null);
    }
  }

  function save() {
    if (!signedIn) return router.push('/login');
    if (!hasSaved) return void upload();
    Alert.alert('Replace your saved resume?', 'The resume on your profile is replaced with this one.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Replace', onPress: () => void upload() },
    ]);
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        contentContainerStyle={[column, s.page, { paddingBottom: 120 + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <Card style={s.card}>
          <SectionTitle>About you</SectionTitle>
          <Input label="Full name" value={r.personal.full_name} onChangeText={(v) => setPersonal({ full_name: v })} autoCapitalize="words" />
          <Input
            label="Headline"
            placeholder="e.g. B.Com graduate, Tally and GST"
            value={r.personal.headline}
            onChangeText={(v) => setPersonal({ headline: v })}
          />
          <Input label="Email" value={r.personal.email} onChangeText={(v) => setPersonal({ email: v })} keyboardType="email-address" />
          <Input label="Phone" value={r.personal.phone} onChangeText={(v) => setPersonal({ phone: v })} keyboardType="phone-pad" />
          <Input label="City" value={r.personal.city} onChangeText={(v) => setPersonal({ city: v })} autoCapitalize="words" />
          <Input label="LinkedIn (optional)" value={r.personal.linkedin} onChangeText={(v) => setPersonal({ linkedin: v })} />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Summary</SectionTitle>
          <Input
            label="Two or three lines about you"
            value={r.summary}
            onChangeText={(v) => set({ summary: v })}
            multiline
            autoCapitalize="sentences"
          />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Education</SectionTitle>
          {r.education.map((e, i) => (
            <Item key={e.id} onRemove={() => remove('education', i)}>
              <View style={s.bleed}>
                <Chips options={LEVELS} value={e.level} onChange={(level) => setItem('education', i, { level })} />
              </View>
              <Input label="Course / degree" value={e.degree} onChangeText={(v) => setItem('education', i, { degree: v })} />
              <Input label="Subject / stream" value={e.stream} onChangeText={(v) => setItem('education', i, { stream: v })} />
              <Input label="School / college" value={e.institution_name} onChangeText={(v) => setItem('education', i, { institution_name: v })} />
              <View style={s.pair}>
                <Input
                  label="Year"
                  value={e.year_of_passing ? String(e.year_of_passing) : ''}
                  onChangeText={(v) => setItem('education', i, { year_of_passing: num(v) })}
                  keyboardType="number-pad"
                  maxLength={4}
                />
                <Input
                  label={e.score_type === 'cgpa' ? 'CGPA' : 'Percentage'}
                  value={e.score == null ? '' : String(e.score)}
                  onChangeText={(v) => setItem('education', i, { score: num(v) })}
                  keyboardType="decimal-pad"
                />
              </View>
              <Toggle
                label="Still studying"
                on={e.status === 'pursuing'}
                onPress={() => setItem('education', i, { status: e.status === 'pursuing' ? 'completed' : 'pursuing' })}
              />
            </Item>
          ))}
          <Add label="Add education" onPress={() => set({ education: [...r.education, createBlankEducation()] })} />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Experience</SectionTitle>
          {r.experience.map((e, i) => (
            <Item key={e.id} onRemove={() => remove('experience', i)}>
              <Input label="Role" value={e.role} onChangeText={(v) => setItem('experience', i, { role: v })} />
              <Input label="Company" value={e.company} onChangeText={(v) => setItem('experience', i, { company: v })} />
              <View style={s.pair}>
                <Input label="From" placeholder="Jun 2024" value={e.start_date} onChangeText={(v) => setItem('experience', i, { start_date: v })} />
                {e.current ? null : (
                  <Input label="To" placeholder="Mar 2025" value={e.end_date} onChangeText={(v) => setItem('experience', i, { end_date: v })} />
                )}
              </View>
              <Toggle label="I work here now" on={e.current} onPress={() => setItem('experience', i, { current: !e.current })} />
              <Input
                label="What you did (one point per line)"
                value={e.bullets.join('\n')}
                onChangeText={(v) => setItem('experience', i, { bullets: lines(v) })}
                multiline
                autoCapitalize="sentences"
              />
            </Item>
          ))}
          <Add label="Add experience" onPress={() => set({ experience: [...r.experience, createBlankExperience()] })} />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Projects</SectionTitle>
          {r.projects.map((p, i) => (
            <Item key={p.id} onRemove={() => remove('projects', i)}>
              <Input label="Project name" value={p.name} onChangeText={(v) => setItem('projects', i, { name: v })} />
              <Input label="Tools used" value={p.tech_stack} onChangeText={(v) => setItem('projects', i, { tech_stack: v })} />
              <Input label="Link (optional)" value={p.link} onChangeText={(v) => setItem('projects', i, { link: v })} />
              <Input
                label="What it does (one point per line)"
                value={p.bullets.join('\n')}
                onChangeText={(v) => setItem('projects', i, { bullets: lines(v) })}
                multiline
                autoCapitalize="sentences"
              />
            </Item>
          ))}
          <Add label="Add project" onPress={() => set({ projects: [...r.projects, createBlankProject()] })} />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Skills and languages</SectionTitle>
          <ListInput label="Skills, separated by commas" values={r.skills} onChange={(skills) => set({ skills })} />
          <ListInput label="Languages, separated by commas" values={r.languages} onChange={(languages) => set({ languages })} />
        </Card>

        <Card style={s.card}>
          <SectionTitle>Certificates</SectionTitle>
          {r.certifications.map((c, i) => (
            <Item key={c.id} onRemove={() => remove('certifications', i)}>
              <Input label="Certificate" value={c.title} onChangeText={(v) => setItem('certifications', i, { title: v })} />
              <View style={s.pair}>
                <Input label="Issued by" value={c.issuer} onChangeText={(v) => setItem('certifications', i, { issuer: v })} />
                <Input label="Year" value={c.year} onChangeText={(v) => setItem('certifications', i, { year: v })} keyboardType="number-pad" maxLength={4} />
              </View>
            </Item>
          ))}
          <Add label="Add certificate" onPress={() => set({ certifications: [...r.certifications, createBlankCertification()] })} />
        </Card>
      </ScrollView>

      <View style={[s.bar, { paddingBottom: S.md + insets.bottom }]}>
        <Button
          label={busy === 'share' ? 'Making PDF…' : 'Share PDF'}
          icon="share-outline"
          variant="secondary"
          disabled={!!busy}
          onPress={share}
          style={{ flex: 1 }}
        />
        <Button
          label={busy === 'save' ? 'Saving…' : signedIn ? 'Save to profile' : 'Sign in to save'}
          icon="cloud-upload-outline"
          disabled={!!busy}
          onPress={save}
          style={{ flex: 1 }}
        />
      </View>
    </View>
  );
}

function Input({ label, style, ...rest }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 4, flex: 1 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput
        placeholderTextColor={C.muted}
        autoCorrect={false}
        {...rest}
        accessibilityLabel={label}
        style={[s.input, rest.multiline && s.multiline, style]}
      />
    </View>
  );
}

/** Comma-separated list that keeps what's typed (trailing comma and all) until focus leaves. */
function ListInput({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  const [text, setText] = useState(values.join(', '));
  return (
    <Input
      label={label}
      value={text}
      onChangeText={(v) => {
        setText(v);
        onChange(list(v));
      }}
      onBlur={() => setText(list(text).join(', '))}
      autoCapitalize="words"
    />
  );
}

function Item({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <View style={s.item}>
      {children}
      <Pressable accessibilityRole="button" onPress={onRemove} hitSlop={8} style={s.remove}>
        <Ionicons name="trash-outline" size={15} color={C.bad} />
        <Text style={s.removeText}>Remove</Text>
      </Pressable>
    </View>
  );
}

function Add({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={s.add}>
      <Ionicons name="add-circle-outline" size={18} color={C.blue} />
      <Text style={s.addText}>{label}</Text>
    </Pressable>
  );
}

function Toggle({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: on }} onPress={onPress} style={s.toggle}>
      <Ionicons name={on ? 'checkbox' : 'square-outline'} size={20} color={on ? C.blue : C.muted} />
      <Text style={s.label}>{label}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  page: { padding: S.lg, gap: S.md },
  card: { padding: S.lg, gap: S.md },
  label: { color: C.navy, fontSize: 13, fontWeight: '600' },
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
  pair: { flexDirection: 'row', gap: S.md },
  item: { gap: S.md, paddingBottom: S.md, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.line },
  // Chips pad their own row; pull them to the card edge.
  bleed: { marginHorizontal: -S.lg, marginVertical: -S.sm },
  remove: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-end' },
  removeText: { color: C.bad, fontSize: 12.5, fontWeight: '700' },
  add: { flexDirection: 'row', alignItems: 'center', gap: S.sm, minHeight: 40 },
  addText: { color: C.blue, fontSize: 14, fontWeight: '700' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    gap: S.md,
    paddingHorizontal: S.lg,
    paddingTop: S.md,
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.line,
  },
});
