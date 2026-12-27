'use client';

import { safeNextPath } from '@/lib/sites';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { ArrowLeft, ArrowRight, Eye, EyeOff, KeyRound, Mail } from 'lucide-react';
import { CountryPhoneInput, extractNationalDigits, isValidPhone } from '@/components/country-phone-input';
import { OtpInput, type OtpStatus } from '@/components/otp-input';
import { AuthDivider, SocialAuthButtons } from '@/components/social-auth-buttons';
import { PasskeySignInButton } from '@/components/passkeys';
import {
  Checkbox,
  DevCode,
  IconInput,
  LABEL,
  Notice,
  PasswordInput,
  PRIMARY,
  SIDE_BTN,
  TEXT_BTN,
  validatePassword,
} from '@/components/auth-ui';
import type { AuthResponse } from '@applyfields/types';
import { Turnstile } from '@applyfields/ui';

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
import { flashAppToast } from '@/components/toast-notification-provider';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const verifiedNotice = searchParams.get('verified') === 'true';
  const rawRedirect = searchParams.get('redirect') || searchParams.get('target') || searchParams.get('next');
  // Paths on this site only: never another origin (open redirect). /sso/out hands the session to apply.
  const redirectTarget = rawRedirect !== '/me' ? safeNextPath(rawRedirect) : '/';

  // Sign in = Google or email/phone + password. Codes only for sign-up and forgot password.
  const [mode, setMode] = useState<'password' | 'forgot'>('password');

  // Password mode states
  const [passwordCredType, setPasswordCredType] = useState<'phone' | 'email'>('phone');
  const [passwordPhone, setPasswordPhone] = useState('+91');
  const [passwordEmail, setPasswordEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  // Set only when the account still has to confirm its email/phone once (first sign-in).
  const [pwCodeTo, setPwCodeTo] = useState<string | null>(null);
  const [pwCode, setPwCode] = useState('');
  const [pwStatus, setPwStatus] = useState<OtpStatus>('idle');

  const [devOtp, setDevOtp] = useState<string | null>(null);

  // Forgot password states
  const [forgotCredType, setForgotCredType] = useState<'phone' | 'email'>('phone');
  const [forgotPhone, setForgotPhone] = useState('+91');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtpSent, setForgotOtpSent] = useState(false);
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotStatus, setForgotStatus] = useState<OtpStatus>('idle');
  // Turnstile token for "Send code" (single-use; the widget resets after each send).
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [newPassword, setNewPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(
    verifiedNotice ? 'Email verified successfully! You can now log in.' : null,
  );

  async function handlePasswordLogin(e?: React.FormEvent, resend = false) {
    e?.preventDefault();
    setError(null);

    const target = passwordCredType === 'phone' ? passwordPhone.trim() : passwordEmail.trim();
    if (passwordCredType === 'phone') {
      const national = extractNationalDigits(target);
      if (!national || !isValidPhone(target)) {
        setError('Please select your country and enter your mobile number.');
        return;
      }
    } else {
      if (!target.includes('@')) {
        setError('Please enter a valid email address.');
        return;
      }
    }

    setLoading(true);
    const verifying = !!pwCodeTo && !resend;
    if (verifying) setPwStatus('checking');
    // Verified accounts sign in with the password alone. Only an account that never confirmed its
    // email/phone gets a one-time code (then never again).
    const res = !pwCodeTo || resend
      ? await apiPost<AuthResponse | { verificationRequired: true; sentTo: string }>('/auth/login', {
          identifier: target,
          password,
          rememberMe,
        })
      : await apiPost<AuthResponse>('/auth/login/verify', {
          identifier: target,
          password,
          code: pwCode.trim(),
          rememberMe,
        });
    setLoading(false);

    if (res.error || !res.data) {
      if (verifying) setPwStatus('error');
      setError(res.error || (pwCodeTo ? 'That code did not work. Check it or send a new one.' : 'Failed to log in. Please check your credentials.'));
      return;
    }
    if ('verificationRequired' in res.data) {
      setPwCodeTo(res.data.sentTo);
      setPwCode('');
      setPwStatus('idle');
      setSuccess(`First sign-in: confirm it's you with the 6-digit code sent to ${res.data.sentTo}. You won't be asked again.`);
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('currentUser', JSON.stringify(res.data.user));
      window.dispatchEvent(new Event('auth-changed'));
    }

    if (verifying) setPwStatus('success');
    setSuccess('Logged in successfully! Redirecting...');
    flashAppToast('Logged in successfully. Welcome back!');
    setTimeout(() => {
      router.push(redirectTarget);
    }, 1000);
  }

  async function handleSendForgotOtp() {
    setError(null);
    const target = forgotCredType === 'phone' ? forgotPhone.trim() : forgotEmail.trim();
    if (forgotCredType === 'phone') {
      if (!isValidPhone(target)) {
        setError('Please select your country and enter your mobile number.');
        return;
      }
    } else {
      if (!target.includes('@')) {
        setError('Please enter your email address.');
        return;
      }
    }

    setLoading(true);
    const res = await apiPost<{ success: boolean; message: string; devOtp?: string }>('/auth/otp/send', {
      target,
      purpose: 'reset_password',
      captchaToken: captcha || undefined,
    });
    setLoading(false);
    setCaptcha('');
    setCaptchaReset((n) => n + 1);

    if (res.error) {
      setError(res.error);
    } else {
      setForgotOtpSent(true);
      setSuccess('Reset code generated.');
      if (res.data?.devOtp) {
        setDevOtp(res.data.devOtp);
        setForgotOtp(res.data.devOtp);
      }
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const v = validatePassword(newPassword);
    if (!v.isValid) {
      setError(
        'New password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special symbol.',
      );
      return;
    }

    const target = forgotCredType === 'phone' ? forgotPhone.trim() : forgotEmail.trim();

    setLoading(true);
    setForgotStatus('checking');
    const res = await apiPost<{ success: boolean; message: string }>('/auth/password/reset', {
      target,
      code: forgotOtp.trim(),
      newPassword,
    });
    setLoading(false);

    if (res.error) {
      setForgotStatus('error');
      setError(res.error);
      return;
    }

    // Let the tick play before switching back to sign-in.
    setForgotStatus('success');
    setTimeout(() => {
      setSuccess('Password reset successfully. You may now log in.');
      setMode('password');
      setForgotOtpSent(false);
      setForgotOtp('');
      setForgotStatus('idle');
    }, 900);
  }

  const switchMode = (next: 'password' | 'forgot') => {
    setMode(next);
    setError(null);
  };

  return (
    <div className="w-full">
      {mode === 'forgot' ? (
        <>
          <h1 className="text-3xl font-extrabold tracking-tight text-teal sm:text-4xl">Reset your password</h1>
          <p className="mt-2 text-base text-teal/60">We&apos;ll send a reset code to your mobile number or email.</p>
        </>
      ) : (
        <h1 className="sr-only">Log in</h1>
      )}

      <Notice error={error} success={success} />

      {mode === 'password' && (
        <form onSubmit={handlePasswordLogin} className="mt-5 space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="login-id" className="text-sm font-semibold text-teal">
                {passwordCredType === 'phone' ? 'Mobile number' : 'Email address'}
              </label>
              <button
                type="button"
                onClick={() => {
                  setPasswordCredType(passwordCredType === 'phone' ? 'email' : 'phone');
                  setError(null);
                }}
                className="text-xs font-semibold text-sea hover:underline"
              >
                {passwordCredType === 'phone' ? 'Use email instead' : 'Use mobile number instead'}
              </button>
            </div>
            {passwordCredType === 'phone' ? (
              <CountryPhoneInput id="login-id" value={passwordPhone} onChange={setPasswordPhone} placeholder="9876543210" />
            ) : (
              <IconInput
                icon={Mail}
                id="login-id"
                type="email"
                autoComplete="email"
                value={passwordEmail}
                onChange={(e) => setPasswordEmail(e.target.value)}
                placeholder="yourname@example.com"
                required
              />
            )}
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label htmlFor="login-password" className={LABEL}>
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-xs font-semibold text-sea hover:underline flex items-center gap-1 cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                <span>{showPassword ? 'Hide password' : 'Show password'}</span>
              </button>
            </div>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              value={password}
              onChange={setPassword}
              show={showPassword}
              onToggleShow={() => setShowPassword(!showPassword)}
              placeholder="Enter your password"
              required
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <Checkbox checked={rememberMe} onChange={setRememberMe}>
              Remember me
            </Checkbox>
            <button type="button" onClick={() => switchMode('forgot')} className={TEXT_BTN}>
              Forgot password?
            </button>
          </div>

          {pwCodeTo && (
            <div>
              <span className={LABEL}>Enter the 6-digit code sent to {pwCodeTo}</span>
              <OtpInput
                value={pwCode}
                onChange={(v) => {
                  setPwCode(v);
                  setPwStatus('idle');
                }}
                status={pwStatus}
                onComplete={() => void handlePasswordLogin()}
                disabled={loading}
                length={6}
              />
              <div className="mt-2 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setPwCodeTo(null);
                    setPwCode('');
                    setPwStatus('idle');
                    setSuccess(null);
                  }}
                  className={TEXT_BTN}
                >
                  Change details
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handlePasswordLogin(undefined, true)}
                  className={TEXT_BTN}
                >
                  Send a new code
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (pwCodeTo !== null && pwCode.length !== 6)}
            className={PRIMARY}
          >
            {loading ? 'Signing in...' : pwCodeTo ? 'Verify and sign in' : 'Sign in'}
            {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>
        </form>
      )}

      {mode === 'forgot' && (
        <form onSubmit={handleResetPassword} className="mt-8 space-y-5">
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label htmlFor="forgot-id" className="text-sm font-semibold text-teal">
                {forgotCredType === 'phone' ? 'Mobile number' : 'Email address'}
              </label>
              {!forgotOtpSent && (
                <button
                  type="button"
                  onClick={() => {
                    setForgotCredType(forgotCredType === 'phone' ? 'email' : 'phone');
                    setError(null);
                  }}
                  className="text-xs font-semibold text-sea hover:underline"
                >
                  {forgotCredType === 'phone' ? 'Use email instead' : 'Use mobile number instead'}
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <div className="min-w-0 flex-1">
                {forgotCredType === 'phone' ? (
                  <CountryPhoneInput
                    id="forgot-id"
                    value={forgotPhone}
                    onChange={setForgotPhone}
                    disabled={forgotOtpSent}
                    placeholder="9876543210"
                  />
                ) : (
                  <IconInput
                    icon={Mail}
                    id="forgot-id"
                    type="email"
                    autoComplete="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="yourname@example.com"
                    disabled={forgotOtpSent}
                    required
                  />
                )}
              </div>
              {!forgotOtpSent && (
                <button
                  type="button"
                  onClick={handleSendForgotOtp}
                  disabled={loading || (Boolean(TURNSTILE_KEY?.trim()) && !captcha)}
                  className={SIDE_BTN}
                >
                  Send code
                </button>
              )}
            </div>
          </div>
          {!forgotOtpSent && <Turnstile siteKey={TURNSTILE_KEY} onToken={setCaptcha} resetKey={captchaReset} />}

          {forgotOtpSent && (
            <>
              {devOtp && <DevCode code={devOtp} onFill={() => setForgotOtp(devOtp)} />}

              <div>
                <span className={LABEL}>6-digit reset code</span>
                <OtpInput
                  value={forgotOtp}
                  onChange={(v) => {
                    setForgotOtp(v);
                    setForgotStatus('idle');
                  }}
                  status={forgotStatus}
                  disabled={loading}
                  length={6}
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label htmlFor="new-password" className={LABEL}>
                    New password
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="text-xs font-semibold text-sea hover:underline flex items-center gap-1 cursor-pointer"
                    aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                  >
                    {showNewPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
                    <span>{showNewPassword ? 'Hide password' : 'Show password'}</span>
                  </button>
                </div>
                <PasswordInput
                  id="new-password"
                  icon={KeyRound}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={setNewPassword}
                  show={showNewPassword}
                  onToggleShow={() => setShowNewPassword(!showNewPassword)}
                  placeholder="At least 8 characters with capital, small, digit & symbol"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || forgotOtp.length !== 6 || !validatePassword(newPassword).isValid}
                className={PRIMARY}
              >
                {loading ? 'Saving...' : 'Set new password'}
              </button>
            </>
          )}

          <button type="button" onClick={() => switchMode('password')} className={`${TEXT_BTN} flex items-center gap-1.5`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to sign in
          </button>
        </form>
      )}

      {mode !== 'forgot' && (
        <div className="mt-6 space-y-3">
          <AuthDivider label="or sign in with" />
          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
            <SocialAuthButtons
              mode="login"
              redirectUrl={redirectTarget}
              onError={setError}
              onSuccess={setSuccess}
            />
          )}
          <PasskeySignInButton redirectTo={redirectTarget} onError={setError} onSuccess={setSuccess} />
        </div>
      )}

      <p className="mt-6 text-center text-sm text-teal/60">
        Don&apos;t have an account?{' '}
        <Link href="/register" className="font-semibold text-sea hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-sm text-teal/60">Loading sign in...</p>}>
      <LoginForm />
    </Suspense>
  );
}
