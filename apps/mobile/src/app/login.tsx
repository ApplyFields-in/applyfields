/** Sign in with the same email/phone + password the website uses. POST /auth/login (+ /auth/login/verify on a first sign-in). */
import { useRouter } from 'expo-router';
import { useState } from 'react';

import { AuthShell, Field, GoogleButton, Notice, PrimaryButton, SwitchLine } from '@/components/auth-form';
import { OtpInput, otpPause, type OtpStatus } from '@/components/otp-input';
import { googleSignInAvailable, useAuth } from '@/lib/auth';

export default function Login() {
  const router = useRouter();
  // Sign in = Google or email/phone + password. Codes only for sign-up and forgot password.
  const { startLogin, login, loginWithGoogle } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  // Set only on a first sign-in, when the account still has to confirm its email/phone once.
  const [codeTo, setCodeTo] = useState<string | null>(null);
  const [codeStatus, setCodeStatus] = useState<OtpStatus>('idle');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(resend = false) {
    if (!identifier.trim() || !password) {
      setError('Enter your email or mobile number and your password.');
      return;
    }
    if (codeTo && !resend && code.trim().length !== 6) {
      setError('Enter the 6-digit code we sent you.');
      return;
    }
    setBusy(true);
    setError(null);
    if (!codeTo || resend) {
      const res = await startLogin(identifier, password);
      setBusy(false);
      if (res.error) setError(res.error);
      else if (res.sentTo) {
        // First sign-in of an account that never confirmed its email/phone: one code, then never again.
        setCodeTo(res.sentTo);
        setCode('');
        setCodeStatus('idle');
      } else {
        router.back();
      }
      return;
    }
    setCodeStatus('checking');
    const failure = await login(identifier, password, code);
    setBusy(false);
    if (failure) {
      setCodeStatus('error');
      setError(failure);
      return;
    }
    setCodeStatus('success');
    await otpPause();
    router.back();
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

  return (
    <AuthShell title="Welcome back" sub="Log in to explore opportunities tailored for you.">
      <Notice error={error} />
      <Field
        label="Email or mobile number"
        icon="mail-outline"
        value={identifier}
        onChangeText={setIdentifier}
        placeholder="you@example.com or 98765 43210"
        // The email layout hides the number row, so only switch to it once there's an @.
        keyboardType={identifier.includes('@') ? 'email-address' : 'default'}
        textContentType="username"
        editable={!codeTo}
      />
      <Field
        label="Password"
        icon="key-outline"
        secret
        value={password}
        onChangeText={setPassword}
        placeholder="Your password"
        textContentType="password"
        editable={!codeTo}
        returnKeyType="go"
        onSubmitEditing={() => submit()}
        action={{ label: 'Forgot password?', onPress: () => router.replace('/forgot') }}
      />
      {codeTo ? (
        <>
          <OtpInput
            label={`First sign-in: code sent to ${codeTo}`}
            value={code}
            onChange={(v) => {
              setCode(v);
              setCodeStatus('idle');
            }}
            status={codeStatus}
            onComplete={() => void submit()}
            disabled={busy}
            action={{ label: 'Resend code', onPress: () => void submit(true) }}
          />
          <SwitchLine
            text="Typed something wrong?"
            link="Change it"
            onPress={() => {
              setCodeTo(null);
              setCode('');
              setCodeStatus('idle');
            }}
          />
        </>
      ) : null}
      <PrimaryButton
        label={busy ? 'Signing in…' : codeTo ? 'Verify & log in' : 'Sign in'}
        onPress={() => submit()}
        busy={busy}
      />
      {googleSignInAvailable ? <GoogleButton onPress={google} busy={busy} /> : null}
      <SwitchLine text="Don't have an account?" link="Sign up" onPress={() => router.replace('/register')} />
    </AuthShell>
  );
}
