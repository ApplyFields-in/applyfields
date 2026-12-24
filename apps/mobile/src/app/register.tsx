/**
 * Create an account, same flow as the website: POST /auth/register sends a 6-digit code to the email
 * or phone → POST /auth/otp/verify → signed in with the new password. Google sign-up is the same
 * button as on the sign-in screen (the API creates the account on first use).
 */
import * as WebBrowser from 'expo-web-browser';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import {
  AuthShell,
  Field,
  GoogleButton,
  Notice,
  PrimaryButton,
  SwitchLine,
  authStyles,
} from '@/components/auth-form';
import { normalizeIdentifier, passwordProblem } from '@/lib/auth-input';
import { CAPTCHA_SITE_KEY, Captcha } from '@/components/captcha';
import { OtpInput, otpPause, type OtpStatus } from '@/components/otp-input';
import { api } from '@/lib/api';
import { googleSignInAvailable, useAuth } from '@/lib/auth';
import { WEB_URL } from '@/lib/share';
import { C, S } from '@/theme';

export default function Register() {
  const router = useRouter();
  const { startLogin, loginWithGoogle } = useAuth();
  const [name, setName] = useState('');
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  // Set once the code is sent: the normalized email/phone the account was created with.
  const [target, setTarget] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<OtpStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const purpose = target?.includes('@') ? 'verify_email' : 'verify_phone';
  const captchaMissing = !!CAPTCHA_SITE_KEY && !captcha;

  function captchaUsed() {
    setCaptcha('');
    setCaptchaReset((n) => n + 1);
  }

  async function createAccount() {
    const id = normalizeIdentifier(identifier);
    const problem =
      (!name.trim() && 'Enter your full name.') ||
      (!id && 'Enter a valid email or 10-digit mobile number.') ||
      passwordProblem(password) ||
      (password !== confirm && 'Passwords do not match.') ||
      (!agreed && 'Accept the Terms of Service and Privacy Policy to continue.') ||
      (captchaMissing && 'Complete the security check.');
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    const res = await api.post<{ target: string; message: string }>('/auth/register', {
      fullName: name.trim(),
      email: id!.includes('@') ? id : undefined,
      phone: id!.includes('@') ? undefined : id,
      password,
      captchaToken: captcha || undefined,
    });
    setBusy(false);
    captchaUsed();
    if (res.error || !res.data) return setError(res.error ?? 'Could not create your account. Please try again.');
    setTarget(res.data.target);
    setSuccess(res.data.message);
  }

  async function verify() {
    if (code.trim().length !== 6) return setError('Enter the 6-digit code we sent you.');
    setBusy(true);
    setError(null);
    setCodeStatus('checking');
    const res = await api.post('/auth/otp/verify', { target, purpose, code: code.trim() });
    if (res.error) {
      setBusy(false);
      setCodeStatus('error');
      return setError(res.error);
    }
    setCodeStatus('success');
    // Sign in while the tick plays.
    const [login] = await Promise.all([startLogin(target!, password), otpPause()]);
    setBusy(false);
    if (login.error || login.sentTo) {
      // Verified but the automatic sign-in didn't finish: the sign-in screen takes it from here.
      router.replace('/login');
      return;
    }
    router.back();
  }

  async function resend() {
    if (captchaMissing) return setError('Complete the security check, then tap Resend code.');
    setBusy(true);
    setError(null);
    const res = await api.post('/auth/otp/send', { target, purpose, captchaToken: captcha || undefined });
    setBusy(false);
    captchaUsed();
    if (res.error) setError(res.error);
    else setSuccess(`A new code is on its way to ${target}.`);
  }

  async function google() {
    setBusy(true);
    setError(null);
    const failure = await loginWithGoogle();
    setBusy(false);
    if (failure === 'cancelled') return;
    if (failure) setError(failure);
    else router.back();
  }

  if (target) {
    return (
      <AuthShell title="Check your messages" sub={`Enter the 6-digit code sent to ${target}.`}>
        <Notice error={error} success={success} />
        <OtpInput
          label="Verification code"
          value={code}
          onChange={(v) => {
            setCode(v);
            setCodeStatus('idle');
          }}
          status={codeStatus}
          onComplete={() => void verify()}
          disabled={busy}
          action={{ label: 'Resend code', onPress: () => void resend() }}
        />
        <Captcha onToken={setCaptcha} resetKey={captchaReset} />
        <PrimaryButton label={busy ? 'Verifying…' : 'Verify & continue'} onPress={verify} busy={busy} />
        <SwitchLine
          text="Wrong email or number?"
          link="Go back"
          onPress={() => {
            setTarget(null);
            setCode('');
            setCodeStatus('idle');
            setSuccess(null);
            setError(null);
          }}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Create your account" sub="Save opportunities, check eligibility and get deadline alerts.">
      <Notice error={error} />
      <Field
        label="Full name"
        icon="person-outline"
        value={name}
        onChangeText={setName}
        placeholder="As on your certificates"
        autoCapitalize="words"
        textContentType="name"
        autoComplete="name"
      />
      <Field
        label="Email or mobile number"
        icon="mail-outline"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com or 98765 43210"
        keyboardType={identifier.includes('@') ? 'email-address' : 'default'}
        textContentType="username"
      />
      <Field
        label="Password"
        icon="key-outline"
        secret
        value={password}
        onChangeText={setPassword}
        placeholder="8+ characters, Aa, 1 and a symbol"
        textContentType="newPassword"
        autoComplete="new-password"
      />
      <Field
        label="Confirm password"
        icon="key-outline"
        secret
        value={confirm}
        onChangeText={setConfirm}
        placeholder="Type it again"
        textContentType="newPassword"
        returnKeyType="go"
        onSubmitEditing={createAccount}
      />
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: agreed }}
        onPress={() => setAgreed((v) => !v)}
        style={{ flexDirection: 'row', gap: S.sm, alignItems: 'flex-start' }}
      >
        <Ionicons name={agreed ? 'checkbox' : 'square-outline'} size={20} color={agreed ? C.blue : C.muted} />
        <Text style={[authStyles.body, { flex: 1 }]}>
          I agree to the{' '}
          <Text style={authStyles.smallLink} onPress={() => WebBrowser.openBrowserAsync(`${WEB_URL}/terms`)}>
            Terms of Service
          </Text>{' '}
          and{' '}
          <Text style={authStyles.smallLink} onPress={() => WebBrowser.openBrowserAsync(`${WEB_URL}/privacy`)}>
            Privacy Policy
          </Text>
          .
        </Text>
      </Pressable>
      <Captcha onToken={setCaptcha} resetKey={captchaReset} />
      <PrimaryButton label={busy ? 'Creating account…' : 'Create account'} onPress={createAccount} busy={busy} />
      {googleSignInAvailable ? <GoogleButton onPress={google} busy={busy} /> : null}
      <SwitchLine text="Already have an account?" link="Log in" onPress={() => router.replace('/login')} />
    </AuthShell>
  );
}
