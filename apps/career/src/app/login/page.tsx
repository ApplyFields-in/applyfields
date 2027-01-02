'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ExternalLink,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import { flashToast, GoogleButton, OtpInput, SuccessCheck } from '@applyfields/ui';
import { apiPost } from '@/lib/api';
import { MAIN_WEB_URL } from '@/lib/urls';
import { useAuth, type CitizenUser } from '@/lib/auth-context';

function CareerLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login } = useAuth();

  const rawNext = searchParams.get('next') || searchParams.get('redirect') || '/';
  const safeNext = rawNext.startsWith('/') && !rawNext.startsWith('//') && rawNext !== '/login' ? rawNext : '/';
  const action = searchParams.get('action');
  const redirectTarget =
    action && !safeNext.includes('action=')
      ? `${safeNext}${safeNext.includes('?') ? '&' : '?'}action=${encodeURIComponent(action)}`
      : safeNext;

  const [credType, setCredType] = useState<'phone' | 'email'>('phone');
  const [phone, setPhone] = useState('+91');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [codeTo, setCodeTo] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(true);
  const [code, setCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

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
    type Session = { user: CitizenUser; accessToken: string };
    const res =
      !codeTo || resend
        ? await apiPost<Session | { verificationRequired: true; sentTo: string }>('/auth/login', {
            identifier,
            password,
            rememberMe,
          })
        : await apiPost<Session>('/auth/login/verify', { identifier, password, code: code.trim(), rememberMe });
    setLoading(false);

    if (res.error || !res.data) {
      setError(
        res.error ||
          (codeTo ? 'That code did not work. Check it or send a new one.' : 'Invalid phone/email or password.'),
      );
      return;
    }
    if ('verificationRequired' in res.data) {
      setCodeTo(res.data.sentTo);
      setCode('');
      setSuccess(`Confirm it's you with the 6-digit code sent to ${res.data.sentTo}.`);
      return;
    }

    setVerified(true);
    await login(res.data.user, res.data.accessToken);
    setSuccess('Signed in! Taking you back...');
    flashToast('Signed in successfully!');
    router.replace(redirectTarget);
  }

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
    await login(res.data.user, res.data.accessToken);
    setSuccess('Signed in with Google! Taking you back...');
    flashToast('Signed in with Google.');
    router.replace(redirectTarget);
  }

  return (
    <div className="mx-auto w-full max-w-md px-4 py-10 sm:py-14">
      <Link
        href={safeNext}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-[#0e7bf4] mb-6 transition"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Career
      </Link>

      <div className="flex items-center gap-3">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#0e7bf4] text-white font-black shadow-lg shadow-[#0e7bf4]/20 text-xl">
          AF
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-black leading-tight tracking-tight text-[#082046]">
            Sign In to ApplyFields Career
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 font-medium">
            Track roadmaps, save colleges and get guidance with your ApplyFields account
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs text-[#082046] flex items-start gap-2.5 shadow-sm">
        <ShieldCheck className="h-4 w-4 text-[#0e7bf4] shrink-0 mt-0.5" />
        <div>
          <p className="font-bold text-[#082046]">Unified ApplyFields Account</p>
          <p className="text-slate-600 mt-0.5 leading-relaxed">
            Use the same account as{' '}
            <a
              href={MAIN_WEB_URL}
              target="_blank"
              rel="noreferrer"
              className="text-[#0e7bf4] font-semibold underline inline-flex items-center gap-0.5"
            >
              ApplyFields Portal <ExternalLink className="h-3 w-3 inline" />
            </a>
            . Your current draft stays saved.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-3xl border border-white bg-white p-6 sm:p-7 shadow-xl shadow-slate-200/50">
        {error && (
          <div role="alert" className="mb-5 flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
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

        <form onSubmit={(e) => void handlePasswordLogin(e)} className="space-y-4">
          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="text-xs font-bold text-[#082046]">
                {credType === 'phone' ? 'Mobile Number' : 'Email Address'}
              </label>
              <button
                type="button"
                onClick={() => {
                  setCredType(credType === 'phone' ? 'email' : 'phone');
                  setError(null);
                }}
                className="text-xs font-bold text-[#0e7bf4] hover:underline"
              >
                {credType === 'phone' ? 'Use email instead' : 'Use mobile number instead'}
              </button>
            </div>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                {credType === 'phone' ? <Phone className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
              </div>
              {credType === 'phone' ? (
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-11 w-full rounded-2xl border border-[#d5deea] bg-[#F8FAFC] pl-10 pr-4 text-xs font-semibold text-[#082046] outline-none focus:border-[#0e7bf4] focus:bg-white"
                  required
                />
              ) : (
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@example.com"
                  className="h-11 w-full rounded-2xl border border-[#d5deea] bg-[#F8FAFC] pl-10 pr-4 text-xs font-semibold text-[#082046] outline-none focus:border-[#0e7bf4] focus:bg-white"
                  required
                />
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold text-[#082046]">Password</label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="h-11 w-full rounded-2xl border border-[#d5deea] bg-[#F8FAFC] pl-10 pr-11 text-xs font-semibold text-[#082046] outline-none focus:border-[#0e7bf4] focus:bg-white"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-[#082046]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {codeTo && (
            <div>
              <label htmlFor="login-code" className="block text-xs font-bold text-slate-700">
                6-digit code sent to {codeTo}
              </label>
              <OtpInput
                id="login-code"
                className="mt-2"
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (v) setError(null);
                }}
                status={verified ? 'success' : loading && code.length === 6 ? 'checking' : error ? 'error' : 'idle'}
                disabled={loading}
                onComplete={() => void handlePasswordLogin()}
              />
            </div>
          )}

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="size-4 accent-current"
            />
            Keep me signed in on this device
          </label>

          <button
            type="submit"
            disabled={loading || (codeTo !== null && code.length !== 6)}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-[#082046] text-xs font-bold text-white shadow-md hover:bg-[#0c2f66] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : codeTo ? 'Verify and sign in' : 'Sign In'}
            {!loading && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID && (
          <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
            <p className="text-center text-[11px] font-semibold uppercase tracking-wider text-slate-400">or</p>
            <GoogleButton
              clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
              onCredential={(c) => void handleGoogle(c)}
            />
          </div>
        )}

        <div className="mt-5 text-center text-xs text-slate-500 font-medium">
          Don&apos;t have an ApplyFields account yet?{' '}
          <a href={`${MAIN_WEB_URL}/register`} className="font-bold text-[#0e7bf4] hover:underline">
            Create Account
          </a>
        </div>
      </div>
    </div>
  );
}

export default function CareerLoginPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm font-semibold text-slate-500">Loading sign in...</div>}>
      <CareerLoginForm />
    </Suspense>
  );
}
