'use client';

import { safeNextPath } from '@/lib/sites';
import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { ArrowLeft, ArrowRight, Check, Eye, EyeOff, Mail, User } from 'lucide-react';
import { CountryPhoneInput, extractNationalDigits, isValidPhone } from '@/components/country-phone-input';
import { OtpInput, type OtpStatus } from '@/components/otp-input';
import { AuthDivider, SocialAuthButtons } from '@/components/social-auth-buttons';
import {
  Checkbox,
  DevCode,
  IconInput,
  LABEL,
  Notice,
  PasswordInput,
  PRIMARY,
  TEXT_BTN,
  validatePassword,
} from '@/components/auth-ui';
import type { UserSummary } from '@applyfields/types';
import { Turnstile } from '@applyfields/ui';

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;
import { flashAppToast } from '@/components/toast-notification-provider';

function Steps({ step }: { step: 'form' | 'verify' }) {
  const verifying = step === 'verify';
  return (
    <ol className="flex items-center gap-3 text-sm font-semibold">
      <li aria-current={verifying ? undefined : 'step'} className="flex items-center gap-2 text-teal">
        <span className={`grid size-7 place-items-center rounded-full text-xs font-bold text-cream ${verifying ? 'bg-sea' : 'bg-teal'}`}>
          {verifying ? <Check className="size-3.5" aria-label="Done" /> : '1'}
        </span>
        Account details
      </li>
      <li aria-hidden="true" className={`h-px flex-1 ${verifying ? 'bg-sea' : 'bg-line'}`} />
      <li aria-current={verifying ? 'step' : undefined} className={`flex items-center gap-2 ${verifying ? 'text-teal' : 'text-teal/50'}`}>
        <span
          className={`grid size-7 place-items-center rounded-full text-xs font-bold ${
            verifying ? 'bg-teal text-cream' : 'border border-line'
          }`}
        >
          2
        </span>
        Verify account
      </li>
    </ol>
  );
}

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || searchParams.get('target') || searchParams.get('next');
  // Paths on this site only: never another origin (open redirect). /sso/out hands the session to apply.
  const redirectTarget = rawRedirect !== '/me' ? safeNextPath(rawRedirect) : '/';

  const [step, setStep] = useState<'form' | 'verify'>('form');
  const [fullName, setFullName] = useState('');
  // Email sign-up → code by email; phone sign-up → code by SMS. One or the other.
  const [signupWith, setSignupWith] = useState<'email' | 'phone'>('email');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+91');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);

  const [otpCode, setOtpCode] = useState('');
  const [otpStatus, setOtpStatus] = useState<OtpStatus>('idle');
  const [target, setTarget] = useState('');
  const [devOtp, setDevOtp] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  // Turnstile token: single-use, so clear it and reset the widget after every request that used one.
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const captchaMissing = Boolean(TURNSTILE_KEY?.trim()) && !captcha;
  const captchaUsed = () => {
    setCaptcha('');
    setCaptchaReset((n) => n + 1);
  };

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const cleanName = fullName.trim();
    if (!cleanName) {
      setError('Please enter your full name.');
      return;
    }

    const cleanEmail = email.toLowerCase().trim();
    const cleanPhone = phone.trim();
    if (signupWith === 'email' && !cleanEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (signupWith === 'phone' && (!extractNationalDigits(cleanPhone) || !isValidPhone(cleanPhone))) {
      setError('Please enter a valid phone number with your country code selected.');
      return;
    }

    const v = validatePassword(password);
    if (!v.isValid) {
      setError(
        'Password must be at least 8 characters long and include an uppercase letter, lowercase letter, number, and special symbol.',
      );
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!agreeTerms || !agreePrivacy) {
      setError('You must accept both the Terms of Service and Privacy Policy to proceed.');
      return;
    }

    setLoading(true);
    const res = await apiPost<{ user: UserSummary; message: string; target: string; devOtp?: string }>(
      '/auth/register',
      {
        fullName: cleanName,
        email: signupWith === 'email' ? cleanEmail : undefined,
        phone: signupWith === 'phone' ? cleanPhone : undefined,
        password,
        captchaToken: captcha || undefined,
      },
    );
    setLoading(false);
    captchaUsed();

    if (res.error || !res.data) {
      setError(res.error || 'Failed to register. Please check your details and try again.');
      return;
    }

    setTarget(res.data.target);
    setSuccessMsg(res.data.message);
    if (res.data.devOtp) {
      setDevOtp(res.data.devOtp);
      setOtpCode(res.data.devOtp);
    }
    setStep('verify');
  }

  async function handleVerifyOtp(e?: React.FormEvent) {
    e?.preventDefault();
    setError(null);

    if (otpCode.length !== 6) {
      setError('Please enter the complete 6-digit code.');
      return;
    }

    setLoading(true);
    setOtpStatus('checking');
    const purpose = target.includes('@') ? 'verify_email' : 'verify_phone';
    const res = await apiPost<{ verified: boolean; message: string }>('/auth/otp/verify', {
      target,
      purpose,
      code: otpCode,
    });

    if (res.error || !res.data) {
      setLoading(false);
      setOtpStatus('error');
      setError(res.error || 'Verification failed. Please check the code.');
      return;
    }

    setOtpStatus('success');
    // Auto-login after successful verification — go straight to dashboard. Uses the email/phone
    // that was just verified, so phone-only sign-ups work too and no second code is asked.
    const loginRes = await apiPost<{ user: UserSummary }>('/auth/login', {
      identifier: target,
      password,
      rememberMe: true,
    });
    setLoading(false);

    if (loginRes.data?.user) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('currentUser', JSON.stringify(loginRes.data.user));
        window.dispatchEvent(new Event('auth-changed'));
      }
      setSuccessMsg('Account verified! Redirecting to dashboard...');
      flashAppToast('Account created successfully. Welcome to ApplyFields!');
      setTimeout(() => {
        router.push('/');
      }, 1000);
    } else {
      // Fallback: if auto-login fails, send to login page
      setSuccessMsg('Email verified! Redirecting to login...');
      setTimeout(() => {
        router.push('/login?verified=true');
      }, 1500);
    }
  }

  async function handleResendOtp() {
    setError(null);
    setLoading(true);
    const purpose = target.includes('@') ? 'verify_email' : 'verify_phone';
    const res = await apiPost<{ success: boolean; message: string; devOtp?: string }>('/auth/otp/send', {
      target,
      purpose,
      captchaToken: captcha || undefined,
    });
    setLoading(false);
    captchaUsed();

    if (res.error) {
      setError(res.error);
    } else {
      setSuccessMsg('A new verification code has been generated.');
      if (res.data?.devOtp) {
        setDevOtp(res.data.devOtp);
        setOtpCode(res.data.devOtp);
      }
    }
  }

  if (step === 'verify') {
    return (
      <div className="w-full">
        <Steps step={step} />

        <h1 className="mt-8 text-3xl font-extrabold tracking-tight text-teal sm:text-4xl">
          {target.includes('@') ? 'Verify your email' : 'Verify your mobile number'}
        </h1>
        <p className="mt-2 text-base text-teal/60">
          Enter the 6-digit code we sent to <strong className="font-semibold text-teal">{target}</strong>.
        </p>

        <Notice error={error} success={successMsg} />

        <form onSubmit={handleVerifyOtp} className="mt-5 space-y-4">
          {devOtp && <DevCode code={devOtp} onFill={() => setOtpCode(devOtp)} />}

          <div>
            <span className={LABEL}>6-digit code</span>
            <OtpInput
              value={otpCode}
              onChange={(v) => {
                setOtpCode(v);
                setOtpStatus('idle');
              }}
              status={otpStatus}
              onComplete={() => void handleVerifyOtp()}
              disabled={loading}
              length={6}
            />
            {devOtp && (
              <p className="mt-1.5 text-xs text-teal/50">
                Dev mode: the code appears in the API terminal, no {target.includes('@') ? 'email' : 'SMS'} is sent.
              </p>
            )}
          </div>

          <button type="submit" disabled={loading || otpCode.length !== 6} className={PRIMARY}>
            {loading ? 'Verifying...' : 'Verify and continue'}
            {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
          </button>

          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep('form')}
              className={`${TEXT_BTN} flex items-center gap-1.5`}
            >
              <ArrowLeft className="size-4" aria-hidden="true" />
              Back to details
            </button>
            <button
              type="button"
              onClick={handleResendOtp}
              disabled={loading || captchaMissing}
              className={`${TEXT_BTN} disabled:opacity-50`}
            >
              Send the code again
            </button>
          </div>
          <Turnstile siteKey={TURNSTILE_KEY} onToken={setCaptcha} resetKey={captchaReset} />
        </form>
      </div>
    );
  }

  return (
    <div className="w-full">
      <Steps step={step} />

      <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-teal sm:text-4xl">Create your account</h1>
      <p className="mt-2 text-base text-teal/60">Sign up in seconds with your verified device account.</p>

      <Notice error={error} success={successMsg} />

      {/* Sign up with Google (shown only when a Google Client ID is configured) */}
      {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
      <div className="mt-6">
        <SocialAuthButtons
          mode="register"
          redirectUrl={redirectTarget}
          onError={setError}
          onSuccess={setSuccessMsg}
        />
        <AuthDivider label="or create account with email or mobile & password" />
      </div>
      )}

      <form onSubmit={handleRegister} className="mt-5 space-y-4">
        <div>
          <label htmlFor="reg-name" className={LABEL}>
            Full name
          </label>
          <IconInput
            icon={User}
            id="reg-name"
            autoComplete="name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Enter your full name"
            maxLength={100}
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <label htmlFor="reg-id" className="text-sm font-semibold text-teal">
              {signupWith === 'email' ? 'Email address' : 'Mobile number'}
            </label>
            <button
              type="button"
              onClick={() => {
                setSignupWith(signupWith === 'email' ? 'phone' : 'email');
                setError(null);
              }}
              className="text-xs font-semibold text-sea hover:underline"
            >
              {signupWith === 'email' ? 'Use mobile number instead' : 'Use email instead'}
            </button>
          </div>
          {signupWith === 'email' ? (
            <IconInput
              icon={Mail}
              id="reg-id"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
          ) : (
            <CountryPhoneInput id="reg-id" value={phone} onChange={setPhone} placeholder="9876543210" />
          )}
          <p className="mt-1.5 text-xs text-teal/50">
            We&apos;ll send a 6-digit code to {signupWith === 'email' ? 'this email' : 'this number by SMS'} to verify it.
          </p>
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="reg-password" className={LABEL}>
              Create password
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
            id="reg-password"
            autoComplete="new-password"
            value={password}
            onChange={setPassword}
            show={showPassword}
            onToggleShow={() => setShowPassword(!showPassword)}
            placeholder="At least 8 characters with capital, small, digit & symbol"
            required
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="reg-confirm" className={LABEL}>
              Confirm password
            </label>
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="text-xs font-semibold text-sea hover:underline flex items-center gap-1 cursor-pointer"
              aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
            >
              {showConfirmPassword ? <EyeOff className="size-3.5" /> : <Eye className="size-3.5" />}
              <span>{showConfirmPassword ? 'Hide password' : 'Show password'}</span>
            </button>
          </div>
          <PasswordInput
            id="reg-confirm"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            show={showConfirmPassword}
            onToggleShow={() => setShowConfirmPassword(!showConfirmPassword)}
            placeholder="Re-enter your password"
            required
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <Checkbox checked={agreeTerms} onChange={setAgreeTerms}>
            I agree to the{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-teal underline">
              Terms of Service
            </a>
          </Checkbox>
          <Checkbox checked={agreePrivacy} onChange={setAgreePrivacy}>
            I agree to the{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-teal underline">
              Privacy Policy
            </a>{' '}
            (as required
            under DPDP Act 2023)
          </Checkbox>
        </div>

        <Turnstile siteKey={TURNSTILE_KEY} onToken={setCaptcha} resetKey={captchaReset} />

        <button type="submit" disabled={loading || captchaMissing} className={PRIMARY}>
          {loading ? 'Creating account...' : 'Create account'}
          {!loading && <ArrowRight className="size-4" aria-hidden="true" />}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-teal/60">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-sea hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<p className="text-sm text-teal/60">Loading registration...</p>}>
      <RegisterForm />
    </Suspense>
  );
}
