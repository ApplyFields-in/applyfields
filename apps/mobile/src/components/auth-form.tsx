/** Shared pieces of the sign-in, sign-up and reset-password screens: page shell, fields, buttons. */
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Shake } from '@/components/ui';
import { C, R, S, column, page } from '@/theme';

const LOGO = require('../../assets/images/logo-mark.png');

export function AuthShell({ title, sub, children }: { title: string; sub: string; children: React.ReactNode }) {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={page}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[s.topBar, { paddingTop: insets.top + S.sm }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          hitSlop={12}
          style={s.backBtn}
        >
          <Ionicons name="arrow-back" size={24} color={C.navy} />
        </Pressable>
      </View>
      <ScrollView
        contentContainerStyle={[column, s.page, { paddingBottom: S.xl + insets.bottom }]}
        keyboardShouldPersistTaps="handled"
      >
        <View style={s.card}>
          <View style={s.logoWrap}>
            <Image source={LOGO} style={s.logo} resizeMode="contain" />
          </View>
          <Text style={s.h1}>{title}</Text>
          <Text style={s.sub}>{sub}</Text>
          {children}
        </View>
        <Text style={s.disclaimer}>
          ApplyFields is not a government website. Always apply through the official link.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Notice({ error, success }: { error?: string | null; success?: string | null }) {
  if (!error && !success) return null;
  const color = error ? C.bad : C.good;
  const box = (
    <View accessibilityRole={error ? 'alert' : undefined} style={[s.notice, { borderColor: `${color}33`, backgroundColor: `${color}0d` }]}>
      <Ionicons name={error ? 'alert-circle-outline' : 'checkmark-circle-outline'} size={16} color={color} />
      <Text style={[s.noticeText, { color }]}>{error || success}</Text>
    </View>
  );
  return error ? <Shake key={error}>{box}</Shake> : box;
}

type FieldProps = TextInputProps & {
  label: string;
  icon: React.ComponentProps<typeof Ionicons>['name'];
  /** small link at the right of the label, e.g. "Forgot password?" */
  action?: { label: string; onPress: () => void };
  /** a password field: hidden text with a show/hide eye */
  secret?: boolean;
};

export function Field({ label, icon, action, secret, style, ...input }: FieldProps) {
  const [focused, setFocused] = useState(false);
  const [shown, setShown] = useState(false);
  const tint = focused ? C.blue : C.muted;
  return (
    <View style={s.field}>
      <View style={s.labelRow}>
        <Text style={[s.label, { flex: 1 }]}>{label}</Text>
        {action ? (
          <Pressable onPress={action.onPress} hitSlop={8}>
            <Text style={s.smallLink}>{action.label}</Text>
          </Pressable>
        ) : null}
      </View>
      <View style={[s.inputWrap, focused && s.inputWrapFocused]}>
        <Ionicons name={icon} size={18} color={tint} style={s.inputIcon} />
        <TextInput
          placeholderTextColor={C.muted}
          autoCapitalize="none"
          autoCorrect={false}
          {...input}
          secureTextEntry={secret && !shown}
          accessibilityLabel={label}
          onFocus={(e) => {
            setFocused(true);
            input.onFocus?.(e);
          }}
          onBlur={(e) => {
            setFocused(false);
            input.onBlur?.(e);
          }}
          style={[s.input, secret && { paddingRight: 44 }, style]}
        />
        {secret ? (
          <Pressable
            accessibilityLabel={shown ? 'Hide password' : 'Show password'}
            onPress={() => setShown((v) => !v)}
            hitSlop={13}
            style={s.eye}
          >
            <Ionicons name={shown ? 'eye-off-outline' : 'eye-outline'} size={18} color={tint} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function PrimaryButton({ label, onPress, busy }: { label: string; onPress: () => void; busy?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!busy }}
      disabled={busy}
      onPress={onPress}
      style={[s.primaryBtn, busy && s.btnDisabled]}
    >
      <Text style={s.primaryBtnText}>{label}</Text>
      <Ionicons name="arrow-forward" size={18} color={C.white} />
    </Pressable>
  );
}

export function GoogleButton({ onPress, busy }: { onPress: () => void; busy?: boolean }) {
  return (
    <>
      <View style={s.orRow}>
        <View style={s.orLine} />
        <Text style={s.orText}>or</Text>
        <View style={s.orLine} />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ disabled: !!busy }}
        disabled={busy}
        onPress={onPress}
        style={[s.googleBtn, busy && s.btnDisabled]}
      >
        <Ionicons name="logo-google" size={18} color="#4285F4" />
        <Text style={s.googleBtnText}>Continue with Google</Text>
      </Pressable>
    </>
  );
}

/** "Question? Link" line under a form. */
export function SwitchLine({ text, link, onPress }: { text: string; link: string; onPress: () => void }) {
  return (
    <View style={s.switchRow}>
      <Text style={s.sub}>{text} </Text>
      <Pressable onPress={onPress} hitSlop={8}>
        <Text style={s.smallLink}>{link}</Text>
      </Pressable>
    </View>
  );
}

export const authStyles = StyleSheet.create({
  sub: { color: C.muted, fontSize: 14, textAlign: 'center' },
  smallLink: { color: C.blue, fontSize: 13, fontWeight: '600' },
  body: { color: C.navy, fontSize: 13, lineHeight: 19 },
});

const s = StyleSheet.create({
  ...authStyles,
  page: { flexGrow: 1, justifyContent: 'center', padding: S.md, gap: S.md },
  topBar: { paddingHorizontal: S.lg, paddingBottom: S.xs, flexDirection: 'row', alignItems: 'center' },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: R.pill,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    shadowColor: C.navy,
    shadowOpacity: 0.05,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  card: {
    backgroundColor: C.white,
    borderRadius: 24,
    padding: S.xl,
    gap: S.md,
    borderWidth: 1,
    borderColor: 'rgba(8, 32, 70, 0.08)',
    shadowColor: C.navy,
    shadowOpacity: 0.06,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 3,
  },
  logoWrap: { alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  logo: { width: 56, height: 42 },
  h1: { color: C.navy, fontSize: 26, fontWeight: '800', letterSpacing: -0.5, textAlign: 'center' },
  field: { gap: 6 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: S.sm },
  label: { color: C.navy, fontSize: 14, fontWeight: '600' },
  inputWrap: {
    justifyContent: 'center',
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: '#CAD7E7',
    borderRadius: 14,
  },
  inputWrapFocused: { borderColor: C.blue, borderWidth: 1.5 },
  inputIcon: { position: 'absolute', left: S.md, zIndex: 1 },
  input: { height: 48, paddingLeft: 42, paddingRight: S.md, color: C.navy, fontSize: 15 },
  eye: { position: 'absolute', right: S.md },
  notice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: S.sm,
    padding: S.md,
    borderRadius: R.md,
    borderWidth: 1,
  },
  noticeText: { flex: 1, fontSize: 13, fontWeight: '600' },
  primaryBtn: {
    height: 48,
    borderRadius: 999,
    backgroundColor: C.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.xs,
    marginTop: S.sm,
    shadowColor: C.blue,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  btnDisabled: { opacity: 0.55 },
  primaryBtnText: { color: C.white, fontSize: 16, fontWeight: '700' },
  orRow: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  orLine: { flex: 1, height: 1, backgroundColor: '#E2E8F0' },
  orText: { color: C.muted, fontSize: 13 },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: S.sm,
    minHeight: 48,
    borderRadius: R.pill,
    borderWidth: 1,
    borderColor: '#DADCE0',
    backgroundColor: C.white,
  },
  googleBtnText: { color: '#1F1F1F', fontSize: 15, fontWeight: '600' },
  switchRow: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', marginTop: S.xs },
  disclaimer: { color: C.muted, fontSize: 12, textAlign: 'center', paddingHorizontal: S.lg },
});
