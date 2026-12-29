'use client';

/**
 * Google's own "Sign in with Google" button (Google Identity Services). Google shows the account
 * picker and gives back a signed ID token (`credential`). Pass it to POST /auth/social-login — the
 * API verifies it with Google; nothing in the browser vouches for an email.
 * Renders nothing when no client ID is configured (NEXT_PUBLIC_GOOGLE_CLIENT_ID).
 *
 * Inside an ApplyFields app's WebView Google refuses its web sign-in (disallowed_useragent). The app
 * sets window.__afNativeGoogle; this button then asks the app (postMessage 'af_google'), the app signs
 * in natively and sends the ID token back as an 'af-google-credential' event.
 */
import { useEffect, useRef, useState } from 'react';

type NativeBridge = { postMessage(message: string): void };
const nativeBridge = () => {
  const w = window as { __afNativeGoogle?: boolean; ReactNativeWebView?: NativeBridge };
  return w.__afNativeGoogle ? w.ReactNativeWebView : undefined;
};

type GoogleId = {
  initialize(opts: { client_id: string; callback: (r: { credential?: string }) => void }): void;
  renderButton(el: HTMLElement, opts: Record<string, unknown>): void;
};
const googleId = () => (window as { google?: { accounts?: { id?: GoogleId } } }).google?.accounts?.id;

// Google allows one initialize() per page; every button after that reuses it and takes over the callback.
let initializedFor: string | null = null;
let activeCallback: (credential: string) => void = () => {};

export function GoogleButton({
  clientId: rawClientId,
  onCredential,
  text = 'continue_with',
  theme = 'outline',
  locale,
}: {
  clientId: string | undefined;
  onCredential: (credential: string) => void;
  text?: 'signin_with' | 'signup_with' | 'continue_with';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  /** Button language, e.g. 'te'. Left out: Google uses the browser's. */
  locale?: string;
}) {
  // Hosting dashboards sometimes save the ID with a trailing newline; Google then says "client not found".
  const clientId = rawClientId?.trim();
  const holder = useRef<HTMLDivElement>(null);
  const callback = useRef(onCredential);
  callback.current = onCredential;
  const [inApp, setInApp] = useState(false);

  useEffect(() => {
    if (!nativeBridge()) return;
    setInApp(true);
    const onToken = (e: Event) => {
      const credential = (e as CustomEvent<{ credential?: string }>).detail?.credential;
      if (credential) callback.current(credential);
    };
    window.addEventListener('af-google-credential', onToken);
    return () => window.removeEventListener('af-google-credential', onToken);
  }, []);

  useEffect(() => {
    if (!clientId || nativeBridge()) return;
    const render = () => {
      const gis = googleId();
      if (!gis || !holder.current) return;
      activeCallback = (credential) => callback.current(credential);
      if (initializedFor !== clientId) {
        gis.initialize({
          client_id: clientId,
          callback: ({ credential }) => {
            if (credential) activeCallback(credential);
          },
        });
        initializedFor = clientId;
      }
      gis.renderButton(holder.current, {
        theme,
        size: 'large',
        shape: 'pill',
        text,
        ...(locale && { locale }),
        width: Math.min(holder.current.offsetWidth || 400, 400),
      });
    };
    if (googleId()) return render();
    let script = document.getElementById('google-gsi-script') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'google-gsi-script';
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      document.body.appendChild(script);
    }
    script.addEventListener('load', render);
    return () => script?.removeEventListener('load', render);
  }, [clientId, text, theme, locale]);

  if (!clientId) return null;
  if (inApp) {
    return (
      <button
        type="button"
        onClick={() => nativeBridge()?.postMessage(JSON.stringify({ type: 'af_google' }))}
        className="flex min-h-11 w-full max-w-[400px] items-center justify-center gap-2 self-center rounded-full border border-[#DADCE0] bg-white px-4 text-sm font-medium text-[#1F1F1F]"
      >
        <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
          <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.6 5.4 2.7 13.3l7.9 6.1C12.5 13.6 17.8 9.5 24 9.5z" />
          <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
          <path fill="#FBBC05" d="M10.5 28.6c-.5-1.4-.8-3-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C1 16.6 0 20.2 0 24s1 7.4 2.7 10.7l7.8-6.1z" />
          <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.2 0-11.5-4.1-13.4-9.9l-7.9 6.1C6.6 42.6 14.6 48 24 48z" />
        </svg>
        {locale === 'te' ? 'గూగుల్‌తో కొనసాగండి' : text === 'signup_with' ? 'Sign up with Google' : text === 'signin_with' ? 'Sign in with Google' : 'Continue with Google'}
      </button>
    );
  }
  return <div ref={holder} className="flex min-h-11 w-full justify-center" />;
}
