'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  Circle,
  ExternalLink,
} from 'lucide-react';
import { GoogleButton } from '@applyfields/ui';
import { apiPost, MAIN_WEB_URL } from '@/lib/api';
import { useAuth, type CitizenUser } from '@/lib/auth-context';
import { flashToast } from '@applyfields/ui';
import { SuccessCheck } from '@applyfields/ui';

export function validatePassword(password: string) {
  const hasLength = (password || '').length >= 8;
  const hasUpper = /[A-Z]/.test(password || '');
  const hasLower = /[a-z]/.test(password || '');
  const hasDigit = /[0-9]/.test(password || '');
  const hasSymbol = /[^A-Za-z0-9]/.test(password || '');
  return {
    hasLength,
    hasUpper,
    hasLower,
    hasDigit,
    hasSymbol,
    isValid: hasLength && hasUpper && hasLower && hasDigit && hasSymbol,
  };
}

function ServiceLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || searchParams.get('next') || searchParams.get('from');
  const redirectTarget = rawRedirect && rawRedirect !== '/login' ? rawRedirect : '/';

  const { login } = useAuth();

  // Sign in = Google or mobile/email + password. Codes only for sign-up and forgot password.
  const [credType, setCredType] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  // Set only when the account still has to confirm its email/phone once (first sign-in).
  const [codeTo, setCodeTo] = useState<string | null>(null);
  // Remember me: stay signed in across browser restarts until sign-out.
  const [rememberMe, setRememberMe] = useState(true);
  const [code, setCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);


  const passwordVal = validatePassword(password);

  async function handlePasswordLogin(e?: React.FormEvent, resend = false) {
    e?.preventDefault();
    setError(null);
    setSuccess(null);

    const identifier = credType === 'phone' ? phone.trim() : email.trim();
    if (!identifier || (credType === 'phone' && identifier.length < 5)) {
      setError(credType === 'phone' ? 'Please enter your mobile number.' : 'Please enter your email address.');
      return;
    }

    if (!password) {
      setError('Please enter your password.');
      return;
    }

    setLoading(true);
    // Verified accounts sign in with the password alone; a never-verified account gets one code, once.
    type Session = { user: CitizenUser; accessToken: string };
    const res = !codeTo || resend
      ? await apiPost<Session | { verificationRequired: true; sentTo: string }>('/auth/login', {
          identifier,
          password,
          rememberMe,
        })
      : await apiPost<Session>('/auth/login/verify', { identifier, password, code: code.trim(), rememberMe });
    setLoading(false);

    if (res.error || !res.data) {
      setError(res.error || (codeTo ? 'That code did not work. Check it or send a new one.' : 'Invalid phone/email or password. Please try again.'));
      return;
    }
    if ('verificationRequired' in res.data) {
      setCodeTo(res.data.sentTo);
      setCode('');
      setSuccess(`First sign-in: confirm it's you with the 6-digit code sent to ${res.data.sentTo}. You won't be asked again.`);
      return;
    }

    login(res.data.user, res.data.accessToken);
    setSuccess('Signed in successfully! Redirecting...');
    flashToast('Logged in successfully. Welcome back!');
    setTimeout(() => {
      router.push(redirectTarget);
    }, 600);
  }

  /** Google sign-in: the API verifies the token with Google. */
  async function handleGoogle(credential: string) {
    setError(null);
    setLoading(true);
    const res = await apiPost<{ user: CitizenUser; accessToken: string }>('/auth/social-login', {
      provider: 'google',
      credential,
    });
    setLoading(false);
    if (res.error || !res.data) {
      setError(res.error || 'Google sign-in failed. Please try again.');
      return;
    }
    login(res.data.user, res.data.accessToken);
    setSuccess('Signed in with Google! Redirecting...');
    flashToast('Logged in successfully with Google.');
    setTimeout(() => router.push(redirectTarget), 600);
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-bold text-zinc-500 hover:text-zinc-900 mb-6 transition"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Services Hub
        </Link>

        {/* Brand Header */}
        <div className="flex items-center gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-zinc-900 text-white font-semibold shadow-lg shadow-zinc-900/20 text-xl">
            AF
          </div>
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold leading-tight tracking-tight text-zinc-900">
              Citizen Services Sign In
            </h1>
            <p className="mt-0.5 text-xs text-zinc-500 font-medium">
              Access MeeSeva, CSC, PAN, Aadhaar bookings &amp; documents
            </p>
          </div>
        </div>

        {/* Single Sign-On Info Banner */}
        <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs text-zinc-900 flex items-start gap-2.5 shadow-sm">
          <ShieldCheck className="h-4 w-4 text-zinc-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-zinc-900">Unified ApplyFields Account</p>
            <p className="text-zinc-600 mt-0.5 leading-relaxed">
              Use the <strong>exact same account</strong> (e.g. your registered phone or email) across both{' '}
              <a href={MAIN_WEB_URL} target="_blank" rel="noreferrer" className="text-zinc-900 font-semibold underline inline-flex items-center gap-0.5">
                Citizen Opportunities <ExternalLink className="h-3 w-3 inline" />
              </a>{' '}
              and <strong>Citizen Services</strong>.
            </p>
          </div>
        </div>

      </div>

      <div className="mt-4">
        <div className="rounded-2xl border border-white bg-white p-6 sm:p-7 shadow-xl shadow-zinc-200/50">
          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div className="mb-5 flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
              <SuccessCheck key={success} className="mt-0.5 shrink-0 text-emerald-600" />
              <span>{success}</span>
            </div>
          )}

          <form onSubmit={handlePasswordLogin} className="space-y-5">
              {/* Identifier Input */}
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-900">
                    {credType === 'phone' ? 'Mobile Number' : 'Email Address'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setCredType(credType === 'phone' ? 'email' : 'phone');
                      setError(null);
                    }}
                    className="text-xs font-bold text-zinc-900 hover:underline"
                  >
                    {credType === 'phone' ? 'Use email instead' : 'Use mobile number instead'}
                  </button>
                </div>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                    {credType === 'phone' ? <Phone className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  </div>
                  {credType === 'phone' ? (
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-11 w-full rounded-2xl border border-zinc-200 bg-zinc-50 pl-10 pr-4 text-xs font-semibold text-zinc-900 placeholder-zinc-400 transition focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/10"
                      required
                    />
                  ) : (
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="yourname@example.com"
                      className="h-11 w-full rounded-2xl border border-zinc-200 bg-zinc-50 pl-10 pr-4 text-xs font-semibold text-zinc-900 placeholder-zinc-400 transition focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/10"
                      required
                    />
                  )}
                </div>
              </div>

              {/* Password Input with Show Password Option */}
              <div>
                <label className="mb-1.5 block text-xs font-bold text-zinc-900">Password</label>
                <div className="relative">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-zinc-400">
                    <Lock className="h-4 w-4" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-2xl border border-zinc-200 bg-zinc-50 pl-10 pr-11 text-xs font-semibold text-zinc-900 placeholder-zinc-400 transition focus:border-zinc-900 focus:bg-white focus:outline-none focus:ring-4 focus:ring-zinc-900/10"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    title={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-zinc-400 hover:text-zinc-900 transition"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {/* Password requirements: a strength bar + checklist, shown once typing starts */}
                {password && (() => {
                  const rules = [
                    { label: '8+ characters', met: passwordVal.hasLength },
                    { label: 'Uppercase (A-Z)', met: passwordVal.hasUpper },
                    { label: 'Lowercase (a-z)', met: passwordVal.hasLower },
                    { label: 'Number (0-9)', met: passwordVal.hasDigit },
                    { label: 'Symbol (!@#…)', met: passwordVal.hasSymbol },
                  ];
                  const metCount = rules.filter((r) => r.met).length;
                  return (
                    <div className="mt-2.5 rounded-2xl border border-zinc-200 bg-zinc-50 p-3">
                      <div className="flex items-center gap-1" aria-hidden="true">
                        {rules.map((r, i) => (
                          <span
                            key={r.label}
                            className={`h-1 flex-1 rounded-full transition-colors ${
                              i < metCount ? (metCount === 5 ? 'bg-emerald-500' : 'bg-zinc-900') : 'bg-zinc-200'
                            }`}
                          />
                        ))}
                      </div>
                      <ul className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] font-semibold">
                        {rules.map((rule) => (
                          <li
                            key={rule.label}
                            className={`flex items-center gap-1.5 ${rule.met ? 'text-emerald-700' : 'text-zinc-500'}`}
                          >
                            {rule.met ? (
                              <CheckCircle2 className="size-3.5 shrink-0 text-emerald-600" />
                            ) : (
                              <Circle className="size-3.5 shrink-0 text-zinc-300" />
                            )}
                            {rule.label}
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })()}
              </div>

              {codeTo && (
                <div>
                  <label htmlFor="login-code" className="block text-xs font-bold text-zinc-700">
                    6-digit code sent to {codeTo}
                  </label>
                  <input
                    id="login-code"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    autoFocus
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    className="mt-1.5 block h-12 w-full rounded-2xl border border-zinc-200 bg-white text-center font-mono text-lg font-bold tracking-[0.4em] text-zinc-900 focus:border-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-900/15"
                  />
                  <div className="mt-2 flex justify-between text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => {
                        setCodeTo(null);
                        setCode('');
                        setSuccess(null);
                      }}
                      className="text-zinc-500 hover:text-zinc-900"
                    >
                      Change details
                    </button>
                    <button
                      type="button"
                      disabled={loading}
                      onClick={() => void handlePasswordLogin(undefined, true)}
                      className="text-zinc-900 hover:underline disabled:opacity-50"
                    >
                      Send a new code
                    </button>
                  </div>
                </div>
              )}

              {/* Submit button */}
              <label className="flex items-center gap-2 text-xs font-semibold text-zinc-600">
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} className="size-4 accent-current" />
                Keep me signed in on this device
              </label>
              <button
                type="submit"
                disabled={loading || (codeTo !== null && code.length !== 6)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 text-xs font-bold text-white shadow-md shadow-zinc-900/20 transition hover:bg-zinc-800 disabled:opacity-60"
              >
                {loading ? 'Signing in...' : codeTo ? 'Verify and sign in' : 'Sign In to Services'}
                {!loading && <ArrowRight className="h-4 w-4" />}
              </button>
            </form>

          {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
            <div className="mt-6 space-y-3 border-t border-zinc-100 pt-5">
              <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-zinc-400">or</p>
              <GoogleButton clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID} onCredential={(c) => void handleGoogle(c)} />
            </div>
          )}

          {/* Register Link */}
          <div className="mt-5 text-center text-xs text-zinc-500 font-medium">
            Don&apos;t have an ApplyFields account yet?{' '}
            <a
              href={`${MAIN_WEB_URL}/register`}
              className="font-bold text-zinc-900 hover:underline"
            >
              Create Account
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ServiceLoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-semibold text-zinc-500">Loading sign in...</div>}>
      <ServiceLoginForm />
    </Suspense>
  );
}

