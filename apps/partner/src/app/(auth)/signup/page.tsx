'use client';

import { Suspense, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { flashToast, OtpInput, Turnstile } from '@applyfields/ui';
import { apiPost, MAIN_WEB_URL } from '@/lib/api';
import { usePartnerAuth } from '@/lib/auth-context';

const TURNSTILE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

const input =
  'block w-full rounded-xl border border-[#d4d4d8] bg-white px-3.5 py-2.5 text-sm text-[#18181b] placeholder:text-[#71717a] transition focus:border-[#18181b] focus:outline-none focus:ring-4 focus:ring-[#18181b]/15';
const label = 'block text-[13px] font-semibold text-[#3f3f46]';
const primary =
  'flex w-full items-center justify-center rounded-xl bg-[#18181b] py-3 text-sm font-bold text-white transition hover:bg-[#3f3f46] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#18181b]/30 disabled:opacity-50';

/**
 * Partner sign-up: create the account, confirm the code, sign in, then fill in the centre or college form.
 * Separate entry points: /signup?type=centre (xerox / MeeSeva / CSC shops) and /signup?type=college.
 */
function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const isCollege = params.get('type') === 'college';
  const { refreshSession } = usePartnerAuth();

  const [fullName, setFullName] = useState('');
  const [contact, setContact] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [target, setTarget] = useState<string | null>(null); // set once the code is sent
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  // Turnstile token: single-use, so clear it and reset the widget after every request that used one.
  const [captcha, setCaptcha] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const captchaMissing = Boolean(TURNSTILE_KEY?.trim()) && !captcha;
  const captchaUsed = () => {
    setCaptcha('');
    setCaptchaReset((n) => n + 1);
  };

  const contactValue = () => {
    const v = contact.trim();
    return /^\d{10}$/.test(v) ? { phone: `+91${v}` } : { email: v.toLowerCase() };
  };

  async function createAccount(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const c = contactValue();
    if (fullName.trim().length < 2) return setError('Enter your full name.');
    if (!('phone' in c) && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) {
      return setError('Enter a 10-digit mobile number or an email address.');
    }
    if (password.length < 8) return setError('Choose a password of at least 8 characters.');
    if (!agreed) return setError('Please accept the Partner Terms and Privacy Policy.');

    setLoading(true);
    const res = await apiPost<{ target: string; devOtp?: string }>('/auth/register', {
      fullName: fullName.trim(),
      ...c,
      password,
      captchaToken: captcha || undefined,
    });
    setLoading(false);
    captchaUsed();
    if (res.error || !res.data) return setError(res.error || 'Could not create the account. Try again.');
    setTarget(res.data.target);
    if (res.data.devOtp) setCode(res.data.devOtp);
  }

  async function verify(e?: React.FormEvent) {
    e?.preventDefault();
    if (!target) return;
    setError(null);
    if (!/^\d{6}$/.test(code)) return setError('Enter the 6-digit code.');

    setLoading(true);
    const purpose = target.includes('@') ? 'verify_email' : 'verify_phone';
    const ok = await apiPost('/auth/otp/verify', { target, purpose, code });
    if (ok.error) {
      setLoading(false);
      return setError(ok.error);
    }
    setVerified(true);
    // Verified now, so a plain password sign-in gives a session straight away.
    const login = await apiPost<{ user: unknown }>('/auth/login', { identifier: target, password, rememberMe: true });
    setLoading(false);
    if (!login.data?.user) {
      flashToast('Account created. Please sign in.');
      return router.push('/login');
    }
    localStorage.setItem('currentUser', JSON.stringify(login.data.user));
    window.dispatchEvent(new Event('auth-changed'));
    await refreshSession();
    flashToast('Account created. Now tell us about your ' + (isCollege ? 'college.' : 'centre.'));
    router.push(isCollege ? '/institution/onboard' : '/onboard');
  }

  async function resend() {
    if (!target) return;
    setError(null);
    const purpose = target.includes('@') ? 'verify_email' : 'verify_phone';
    const res = await apiPost<{ devOtp?: string }>('/auth/otp/send', {
      target,
      purpose,
      captchaToken: captcha || undefined,
    });
    captchaUsed();
    if (res.error) setError(res.error);
    else {
      flashToast('A new code was sent.');
      if (res.data?.devOtp) setCode(res.data.devOtp);
    }
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5] px-4 py-12">
      <main className="mx-auto max-w-md rounded-3xl border border-[#e4e4e7] bg-white p-6 shadow-[0_12px_32px_-16px_rgba(0,0,0,0.18)] sm:p-8">
        <p className="text-xs font-bold text-[#18181b]">
          {isCollege ? 'College partner' : 'Service centre partner'}
        </p>
        <h1 className="mt-1 text-2xl font-extrabold text-[#18181b]">
          {isCollege ? 'Register your college' : 'Register your centre'}
        </h1>
        <p className="mt-2 text-sm text-[#52525b]">
          {isCollege
            ? 'Step 1 of 3: create your account. Next you pick your college and get your authorisation letter.'
            : 'Step 1 of 3: create your account. Next you add your shop details, services and ID for approval.'}
        </p>

        {error && (
          <div role="alert" className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-sm text-rose-800">
            <p>{error}</p>
            {/already exists/i.test(error) && (
              <p className="mt-1.5 text-xs text-rose-700">
                Already have an ApplyFields Citizen / Services account with this email or phone?{' '}
                <Link href="/login" className="font-semibold underline hover:text-rose-900">
                  Sign in here
                </Link>{' '}
                to add your partner centre, or register with a separate partner email ID.
              </p>
            )}
          </div>
        )}

        {!target ? (
          <form onSubmit={createAccount} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="name" className={label}>
                {isCollege ? 'Your name (admissions officer)' : 'Owner name'}
              </label>
              <input id="name" className={`${input} mt-1`} value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" />
            </div>
            <div>
              <label htmlFor="contact" className={label}>
                Mobile number or email
              </label>
              <input
                id="contact"
                className={`${input} mt-1`}
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                placeholder={isCollege ? 'admissions@yourcollege.edu.in' : 'yourshop@gmail.com'}
                autoComplete="username"
              />
            </div>
            <div>
              <label htmlFor="password" className={label}>
                Password
              </label>
              <div className="relative mt-1">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  className={`${input} pr-10`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-[#52525b] hover:bg-slate-100 hover:text-[#18181b]"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#52525b]">
              <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 size-4" />
              <span>
                I accept the ApplyFields{' '}
                <a href={`${MAIN_WEB_URL}/partner-terms`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Partner Terms</a>{' '}
                and{' '}
                <a href={`${MAIN_WEB_URL}/privacy`} target="_blank" rel="noopener noreferrer" className="font-semibold underline">Privacy Policy</a>.
              </span>
            </label>
            <Turnstile siteKey={TURNSTILE_KEY} onToken={setCaptcha} resetKey={captchaReset} />
            <button type="submit" disabled={loading || captchaMissing} className={primary}>
              {loading ? 'Creating account…' : 'Create account'}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-6 space-y-4" noValidate>
            <p className="text-sm text-[#3f3f46]">
              We sent a 6-digit code to <strong>{target}</strong>.
            </p>
            <div>
              <label htmlFor="code" className={label}>
                Code
              </label>
              <OtpInput
                id="code"
                className="mt-2"
                value={code}
                onChange={(v) => {
                  setCode(v);
                  if (v) setError(null);
                }}
                status={verified ? 'success' : loading && code.length === 6 ? 'checking' : error ? 'error' : 'idle'}
                disabled={loading}
                onComplete={() => void verify()}
              />
            </div>
            <button type="submit" disabled={loading} className={primary}>
              {loading ? 'Checking…' : 'Confirm and continue'}
            </button>
            <button
              type="button"
              onClick={() => void resend()}
              disabled={captchaMissing}
              className="w-full text-xs font-semibold text-[#18181b] hover:underline disabled:opacity-50"
            >
              Send a new code
            </button>
            <Turnstile siteKey={TURNSTILE_KEY} onToken={setCaptcha} resetKey={captchaReset} />
          </form>
        )}

        <p className="mt-6 text-center text-sm text-[#52525b]">
          Already registered?{' '}
          <Link href="/login" className="font-bold text-[#18181b] hover:underline">
            Sign in
          </Link>
        </p>
      </main>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f5f5f5]" />}>
      <SignupForm />
    </Suspense>
  );
}
