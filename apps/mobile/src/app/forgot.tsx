/**
 * Reset a forgotten password, same as the website: POST /auth/otp/send (purpose reset_password)
 * → POST /auth/password/reset with the code and the new password → signed in with it.
 */
import { useRouter } from 'expo-router';
import { useState } from 'react';

import {
  AuthShell,
  Field,
  Notice,
  PrimaryButton,
  SwitchLine,
} from '@/components/auth-form';
import { normalizeIdentifier, passwordProblem } from '@/lib/auth-input';
import { CAPTCHA_SITE_KEY, Captcha } from '@/components/captcha';
import { OtpInput, otpPause, type OtpStatus } from '@/components/otp-input';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';

export default function Forgot() {
  const router = useRouter();
  const { startLogin } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [target, setTarget] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<OtpStatus>('idle');
  const [password, setPassword] = useState('');
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function sendCode(to = normalizeIdentifier(identifier)) {
    if (!to) return setError('Enter the email or 10-digit mobile number on your account.');
    if (CAPTCHA_SITE_KEY && !captcha) return setError('Complete the security check.');
    setBusy(true);
    setError(null);
    const res = await api.post('/auth/otp/send', {
      target: to,
      purpose: 'reset_password',
      captchaToken: captcha || undefined,
    });
    setBusy(false);
    setCaptcha('');
    setCaptchaReset((n) => n + 1);
    if (res.error) return setError(res.error);
    setTarget(to);
    setSuccess(`If an account uses ${to}, a reset code is on its way.`);
  }

  async function reset() {
    const problem = (code.trim().length !== 6 && 'Enter the 6-digit code we sent you.') || passwordProblem(password);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    setCodeStatus('checking');
    const res = await api.post('/auth/password/reset', { target, code: code.trim(), newPassword: password });
    if (res.error) {
      setBusy(false);
      setCodeStatus('error');
      return setError(res.error);
    }
    setCodeStatus('success');
    const [login] = await Promise.all([startLogin(target!, password), otpPause()]);
    setBusy(false);
    if (login.error || login.sentTo) router.replace('/login');
    else router.back();
  }

  if (target) {
    return (
      <AuthShell title="Set a new password" sub={`Enter the code sent to ${target} and choose a new password.`}>
        <Notice error={error} success={success} />
        {/* No auto-check here: the new password is still to come. */}
        <OtpInput
          label="Reset code"
          value={code}
          onChange={(v) => {
            setCode(v);
            setCodeStatus('idle');
          }}
          status={codeStatus}
          disabled={busy}
          action={{ label: 'Resend code', onPress: () => void sendCode(target) }}
        />
        <Field
          label="New password"
          icon="key-outline"
          secret
          value={password}
          onChangeText={setPassword}
          placeholder="8+ characters, Aa, 1 and a symbol"
          textContentType="newPassword"
          autoComplete="new-password"
          returnKeyType="go"
          onSubmitEditing={reset}
        />
        <Captcha onToken={setCaptcha} resetKey={captchaReset} />
        <PrimaryButton label={busy ? 'Saving…' : 'Save password & log in'} onPress={reset} busy={busy} />
        <SwitchLine text="Wrong email or number?" link="Go back" onPress={() => setTarget(null)} />
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Reset your password" sub="We'll send a reset code to your email or mobile number.">
      <Notice error={error} />
      <Field
        label="Email or mobile number"
        icon="mail-outline"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com or 98765 43210"
        keyboardType={identifier.includes('@') ? 'email-address' : 'default'}
        textContentType="username"
        returnKeyType="go"
        onSubmitEditing={() => sendCode()}
      />
      <Captcha onToken={setCaptcha} resetKey={captchaReset} />
      <PrimaryButton label={busy ? 'Sending…' : 'Send reset code'} onPress={() => sendCode()} busy={busy} />
      <SwitchLine text="Remembered it?" link="Log in" onPress={() => router.replace('/login')} />
    </AuthShell>
  );
}
