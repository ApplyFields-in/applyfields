/**
 * The three edit sheets of the Profile screen. Mount one to open it; it closes itself after a good save.
 * Choices are pills, so nobody has to type a code, and tapping a chosen pill clears it.
 * A cleared field is sent as null: that is what empties it in the API (undefined is dropped from the JSON).
 */
import type { EducationLevel, EducationStatus, ScoreType, UserEducation, UserProfile } from '@applyfields/types';
import { INDIAN_STATES } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { KeyboardSpace } from '@/components/keyboard-space';
import { PullSheet } from '@/components/pull-sheet';
import { Button, ErrorText, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { parseDob, showDob } from '@/lib/eligibility';
import { useProfileText } from '@/lib/locale';
import { C, R, S, TAP } from '@/theme';

interface FormProps {
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}

export function PersonalForm({ profile, onClose, onSaved }: FormProps & { profile: UserProfile | null }) {
  const tx = useProfileText();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [dob, setDob] = useState(showDob(profile?.date_of_birth ?? ''));
  const [gender, setGender] = useState<string>(profile?.gender ?? '');
  const [category, setCategory] = useState<string>(profile?.category ?? '');
  const [income, setIncome] = useState(profile?.annual_family_income ? String(profile.annual_family_income) : '');

  async function save() {
    const iso = parseDob(dob);
    if (dob.trim() && !iso) return `${tx('err_dob')} (DD/MM/YYYY)`;
    const rupees = income.replace(/[\s,₹]/g, ''); // 3,50,000 is fine
    if (!/^\d{0,9}$/.test(rupees)) return `${tx('income')}: ${tx('err_number')}`;
    const res = await api.put('/me/profile', {
      full_name: name.trim() || null,
      date_of_birth: iso,
      gender: gender || null,
      category: category || null,
      annual_family_income: rupees ? Number(rupees) : null,
    });
    if (!res.error) await onSaved();
    return res.error;
  }

  return (
    <Sheet title={tx('personal_title')} onClose={onClose} onSave={save}>
      <Field label={tx('full_name')} value={name} onChangeText={setName} autoCapitalize="words" />
      <Field label={tx('dob')} hint={tx('dob_hint')} value={dob} onChangeText={setDob} placeholder="DD/MM/YYYY" keyboardType="numbers-and-punctuation" maxLength={10} />
      <Pick
        label={tx('gender')}
        value={gender}
        onChange={setGender}
        options={(['male', 'female', 'transgender', 'prefer_not_to_say'] as const).map((v) => ({ value: v, label: tx(`gender_${v}`) }))}
      />
      <Pick
        label={tx('category')}
        value={category}
        onChange={setCategory}
        options={(['GEN', 'OBC', 'SC', 'ST', 'EWS'] as const).map((v) => ({ value: v, label: tx(`cat_${v}`) }))}
      />
      <Field label={tx('income')} hint={tx('income_hint')} value={income} onChangeText={setIncome} placeholder="350000" keyboardType="numeric" />
    </Sheet>
  );
}

export function AddressForm({ profile, onClose, onSaved }: FormProps & { profile: UserProfile | null }) {
  const tx = useProfileText();
  const [state, setState] = useState(profile?.state_code ?? '');
  const [district, setDistrict] = useState(profile?.district ?? '');
  const [domicile, setDomicile] = useState(profile?.domicile_state_code ?? '');

  async function save() {
    const res = await api.put('/me/profile', {
      state_code: state || null,
      district: district.trim() || null,
      domicile_state_code: domicile || null,
    });
    if (!res.error) await onSaved();
    return res.error;
  }

  return (
    <Sheet title={tx('address_title')} onClose={onClose} onSave={save}>
      <Pick label={tx('state_now')} value={state} onChange={setState} options={statesFrom(profile?.state_code)} scroll />
      <Field label={tx('district')} value={district} onChangeText={setDistrict} autoCapitalize="words" />
      <Pick label={tx('domicile')} value={domicile} onChange={setDomicile} options={statesFrom(profile?.domicile_state_code)} scroll />
    </Sheet>
  );
}

/** The saved state first, so it is in view when the row opens. */
const statesFrom = (saved?: string | null) =>
  [...INDIAN_STATES]
    .sort((a, b) => Number(b.code === saved) - Number(a.code === saved))
    .map((s) => ({ value: s.code, label: s.name }));

const LEVELS = ['10th', '12th', 'iti', 'diploma', 'graduate', 'post_graduate', 'phd'] as const;

/** Adds a qualification, or edits `item`. */
export function EducationForm({ item, onClose, onSaved }: FormProps & { item?: UserEducation }) {
  const tx = useProfileText();
  const [level, setLevel] = useState<string>(item?.level ?? '');
  const [degree, setDegree] = useState(item?.degree ?? '');
  const [stream, setStream] = useState(item?.stream ?? '');
  const [college, setCollege] = useState(item?.institution_name ?? '');
  const [year, setYear] = useState(item?.year_of_passing ? String(item.year_of_passing) : '');
  const [score, setScore] = useState(item?.score != null ? String(item.score) : '');
  const [scoreType, setScoreType] = useState<string>(item?.score_type ?? 'percentage');
  const [status, setStatus] = useState<string>(item?.status ?? 'completed');

  async function save() {
    if (!college.trim()) return tx('err_college');
    if (year.trim() && !/^(19[5-9]|20\d)\d$/.test(year.trim())) return `${tx('edu_year')}: ${tx('err_number')}`;
    const marks = score.trim() ? Number(score) : null;
    if (marks !== null && !Number.isFinite(marks)) return `${tx('edu_score')}: ${tx('err_number')}`;
    if (marks !== null && scoreType === 'percentage' && (marks < 0 || marks > 100)) return tx('err_percent');
    if (marks !== null && scoreType === 'cgpa' && (marks < 0 || marks > 10)) return tx('err_cgpa');
    const body = {
      level: level as EducationLevel,
      degree: degree.trim() || null,
      stream: stream.trim() || null,
      institution_name: college.trim(),
      year_of_passing: year.trim() ? Number(year) : null,
      score: marks,
      score_type: marks === null ? null : (scoreType as ScoreType),
      status: (status || null) as EducationStatus | null,
    };
    const res = item ? await api.put(`/me/education/${item.id}`, body) : await api.post('/me/education', body);
    if (!res.error) await onSaved();
    return res.error;
  }

  return (
    <Sheet title={tx(item ? 'edu_edit' : 'edu_add')} onClose={onClose} onSave={save} ready={!!level}>
      <Pick label={tx('edu_level')} value={level} onChange={setLevel} options={LEVELS.map((v) => ({ value: v, label: tx(`lvl_${v}`) }))} />
      <Field label={tx('edu_degree')} value={degree} onChangeText={setDegree} placeholder="B.Tech, B.Sc" />
      <Field label={tx('edu_stream')} value={stream} onChangeText={setStream} placeholder="CSE, Commerce" />
      <Field label={tx('edu_college')} value={college} onChangeText={setCollege} autoCapitalize="words" />
      <Pick
        label={tx('status')}
        value={status}
        onChange={setStatus}
        options={(['completed', 'pursuing'] as const).map((v) => ({ value: v, label: tx(`st_${v}`) }))}
      />
      <Field label={tx('edu_year')} value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} />
      <Field label={tx('edu_score')} value={score} onChangeText={setScore} keyboardType="decimal-pad" />
      <Pick
        label={tx('edu_score_type')}
        value={scoreType}
        onChange={(v) => v && setScoreType(v)}
        options={(['percentage', 'cgpa'] as const).map((v) => ({ value: v, label: tx(`sc_${v}`) }))}
      />
    </Sheet>
  );
}

/** Half-page sheet with Cancel and Save. `onSave` gives back what went wrong, or null; null closes the sheet. */
function Sheet({
  title,
  ready = true,
  onClose,
  onSave,
  children,
}: {
  title: string;
  ready?: boolean;
  onClose: () => void;
  onSave: () => Promise<string | null>;
  children: React.ReactNode;
}) {
  const tx = useProfileText();
  const insets = useSafeAreaInsets();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true);
    setError(null);
    const problem = await onSave();
    setSaving(false);
    if (problem) setError(problem);
    else onClose();
  }

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <KeyboardSpace>
        <View style={s.overlay}>
          <PullSheet
            half={0.75}
            fit
            style={[s.sheet, { paddingBottom: S.lg + insets.bottom }]}
            header={
              <View style={s.head}>
                <Text accessibilityRole="header" style={s.title}>{title}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={tx('close')} onPress={onClose} hitSlop={12}>
                  <Ionicons name="close" size={22} color={C.navy} />
                </Pressable>
              </View>
            }
          >
            <ScrollView contentContainerStyle={s.body} keyboardShouldPersistTaps="handled">
              {children}
            </ScrollView>
            {/* Outside the scroll area: the reason a save failed is always in view. */}
            {error ? <View style={{ marginTop: S.sm }}><ErrorText>{error}</ErrorText></View> : null}
            <View style={s.actions}>
              <Button label={tx('cancel')} variant="secondary" onPress={onClose} style={{ flex: 1 }} />
              <Button label={tx(saving ? 'saving' : 'save')} onPress={() => void save()} disabled={saving || !ready} style={{ flex: 1 }} />
            </View>
          </PullSheet>
        </View>
      </KeyboardSpace>
    </Modal>
  );
}

function Field({ label, hint, ...input }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={C.muted} style={s.input} {...input} />
      {hint ? <Muted>{hint}</Muted> : null}
    </View>
  );
}

/** One choice from a few pills, or from a sideways row (`scroll`) when there are many. */
function Pick({
  label,
  options,
  value,
  onChange,
  scroll,
}: {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  scroll?: boolean;
}) {
  const pills = options.map((o) => {
    const on = o.value === value;
    return (
      <Pressable
        key={o.value}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        onPress={() => onChange(on ? '' : o.value)}
        style={[s.pill, on && s.pillOn]}
      >
        <Text style={[s.pillText, on && { color: C.white }]}>{o.label}</Text>
      </Pressable>
    );
  });
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      {scroll ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: S.sm }}>
          {pills}
        </ScrollView>
      ) : (
        <View style={s.pills}>{pills}</View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(8, 32, 70, 0.45)' },
  sheet: {
    backgroundColor: C.white,
    paddingHorizontal: S.lg,
    maxWidth: 720,
    alignSelf: 'center',
  },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: S.md,
    paddingBottom: S.md,
    borderBottomWidth: 1,
    borderBottomColor: C.line,
  },
  title: { flex: 1, color: C.navy, fontSize: 16, fontWeight: '800' },
  body: { paddingVertical: S.md, gap: S.lg },
  field: { gap: 6 },
  label: { color: C.navy, fontSize: 13, fontWeight: '700' },
  input: {
    minHeight: TAP,
    backgroundColor: C.canvas,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.inputBorder,
    paddingHorizontal: S.md,
    fontSize: 15,
    color: C.navy,
  },
  pills: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  pill: {
    minHeight: TAP,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: S.md,
    paddingVertical: S.sm,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: C.inputBorder,
    backgroundColor: C.white,
  },
  pillOn: { backgroundColor: C.blue, borderColor: C.blue },
  pillText: { color: C.navy, fontSize: 13, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: S.md, marginTop: S.md },
});
