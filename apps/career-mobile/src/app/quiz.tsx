/**
 * Find my career: 1) which class, 2) what you enjoy (pick any). Answers are saved on the phone
 * (and to the profile when signed in); Discover then shows the matches.
 */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Page } from '@/components/ui';
import { loadAnswers, saveAnswers } from '@/lib/answers';
import { INTERESTS, STAGES, type Stage } from '@/lib/quiz';
import { useSession } from '@/lib/session';
import { C, R, S } from '@/theme';

export default function Quiz() {
  const router = useRouter();
  const { signedIn } = useSession();
  const [step, setStep] = useState<1 | 2>(1);
  const [stage, setStage] = useState<Stage | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);

  // Redoing the quiz starts from the last answers.
  useEffect(() => {
    void loadAnswers().then((a) => {
      if (!a) return;
      setStage(a.stage);
      setPicked(a.interests);
    });
  }, []);

  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  async function finish() {
    if (!stage) return;
    setSaving(true);
    await saveAnswers({ stage, interests: picked }, signedIn);
    setSaving(false);
    router.dismissTo('/'); // the matches are on Discover, also when the quiz was opened from My path
  }

  return (
    <Page>
      <Text style={s.stepLabel}>Question {step} of 2</Text>

      {step === 1 ? (
        <>
          <Text style={s.question}>Which class are you in?</Text>
          {STAGES.map((o) => (
            <Choice
              key={o.value}
              label={o.label}
              hint={o.hint}
              selected={stage === o.value}
              onPress={() => {
                setStage(o.value);
                setStep(2);
              }}
            />
          ))}
        </>
      ) : (
        <>
          <Text style={s.question}>What do you enjoy?</Text>
          <Text style={s.hint}>Pick as many as you like.</Text>
          <View style={s.grid}>
            {INTERESTS.map((i) => {
              const on = picked.includes(i.id);
              return (
                <Pressable
                  key={i.id}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: on }}
                  onPress={() => toggle(i.id)}
                  style={[s.tile, on && s.tileOn]}
                >
                  <Ionicons
                    name={i.icon as keyof typeof Ionicons.glyphMap}
                    size={28}
                    color={on ? C.white : C.blue}
                  />
                  <Text style={[s.tileText, on && { color: C.white }]}>{i.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button
            label={saving ? 'Saving…' : picked.length ? 'See my careers' : 'Pick at least one'}
            icon="arrow-forward"
            disabled={!picked.length || saving}
            onPress={() => void finish()}
          />
          <Button label="Back" variant="secondary" onPress={() => setStep(1)} />
        </>
      )}
    </Page>
  );
}

function Choice({
  label,
  hint,
  selected,
  onPress,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[s.choice, selected && s.choiceOn]}
    >
      <View style={{ flex: 1 }}>
        <Text style={s.choiceLabel}>{label}</Text>
        <Text style={s.hint}>{hint}</Text>
      </View>
      <Ionicons name={selected ? 'radio-button-on' : 'radio-button-off'} size={24} color={C.blue} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  stepLabel: { color: C.blue, fontSize: 13, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 0.8 },
  question: { color: C.navy, fontSize: 26, fontWeight: '800', lineHeight: 32 },
  hint: { color: C.muted, fontSize: 15, lineHeight: 21 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.md,
    padding: S.lg,
    borderRadius: R.lg,
    borderWidth: 2,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  choiceOn: { borderColor: C.blue },
  choiceLabel: { color: C.navy, fontSize: 18, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  tile: {
    flexBasis: '47%',
    flexGrow: 1,
    minHeight: 104,
    padding: S.md,
    gap: S.sm,
    borderRadius: R.lg,
    borderWidth: 2,
    borderColor: C.line,
    backgroundColor: C.white,
    justifyContent: 'center',
  },
  tileOn: { backgroundColor: C.navy, borderColor: C.navy },
  tileText: { color: C.navy, fontSize: 15, fontWeight: '700', lineHeight: 20 },
});
