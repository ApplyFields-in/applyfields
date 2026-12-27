/** Sign in with the same ApplyFields account as the website. New accounts are made on the website. */
import { useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';

import { OtpInput, otpPause, type OtpStatus } from '@/components/otp-input';
import { Button, ErrorNote, Field, Muted, Page } from '@/components/ui';
import { useSession } from '@/lib/session';
import { WEB_URL } from '@/lib/urls';

export default function Login() {
  const router = useRouter();
  const { startLogin, finishLogin } = useSession();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [codeStatus, setCodeStatus] = useState<OtpStatus>('idle');
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError(null);
    if (sentTo) {
      setCodeStatus('checking');
      const err = await finishLogin(identifier, password, code);
      setBusy(false);
      if (err) {
        setCodeStatus('error');
        setError(err);
        return;
      }
      setCodeStatus('success');
      await otpPause();
      router.back();
      return;
    }
    const res = await startLogin(identifier, password);
    setBusy(false);
    if (res.error) setError(res.error);
    else if (res.sentTo) setSentTo(res.sentTo);
    else router.back();
  }

  return (
    <Page>
      <Field
        label="Email or phone"
        value={identifier}
        onChangeText={setIdentifier}
        autoCapitalize="none"
        autoComplete="username"
        keyboardType="email-address"
        editable={!sentTo}
      />
      <Field
        label="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoComplete="current-password"
        editable={!sentTo}
      />
      {sentTo ? (
        <OtpInput
          label={`We sent a code to ${sentTo}`}
          value={code}
          onChange={(v) => {
            setCode(v);
            setCodeStatus('idle');
          }}
          status={codeStatus}
          onComplete={() => void submit()}
          disabled={busy}
        />
      ) : null}
      <ErrorNote text={error} />
      <Button
        label={busy ? 'Please wait…' : sentTo ? 'Confirm code' : 'Sign in'}
        disabled={busy || !identifier.trim() || !password || (!!sentTo && !code.trim())}
        onPress={() => void submit()}
      />
      <Muted style={{ textAlign: 'center' }}>No account yet, or forgot your password?</Muted>
      <Button
        label="Open ApplyFields website"
        variant="secondary"
        onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/register`)}
      />
      <Muted style={{ textAlign: 'center' }}>
        By signing in you agree to the{' '}
        <Muted style={{ textDecorationLine: 'underline' }} onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/terms`)}>Terms</Muted>
        {' '}and{' '}
        <Muted style={{ textDecorationLine: 'underline' }} onPress={() => void WebBrowser.openBrowserAsync(`${WEB_URL}/privacy`)}>Privacy Policy</Muted>.
      </Muted>
    </Page>
  );
}
