'use client';

/**
 * Cloudflare Turnstile (free CAPTCHA, usually no puzzle). Send the token as `captchaToken` to
 * endpoints that send a code; the API checks it with TURNSTILE_SECRET_KEY.
 * Renders nothing when no site key is configured (NEXT_PUBLIC_TURNSTILE_SITE_KEY).
 * Tokens are single-use: bump `resetKey` after every request that used one.
 */
import { useEffect, useRef } from 'react';

type TurnstileApi = {
  render(el: HTMLElement, opts: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
};
const api = () => (window as { turnstile?: TurnstileApi }).turnstile;
const SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

export function Turnstile({
  siteKey: rawSiteKey,
  onToken,
  resetKey = 0,
  className,
}: {
  siteKey: string | undefined;
  onToken: (token: string) => void;
  resetKey?: number;
  className?: string;
}) {
  const siteKey = rawSiteKey?.trim();
  const box = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    if (!siteKey) return;
    let cancelled = false;
    const mount = () => {
      const ts = api();
      if (cancelled || !box.current || !ts || widget.current) return;
      widget.current = ts.render(box.current, {
        sitekey: siteKey,
        callback: (t: string) => onTokenRef.current(t),
        'expired-callback': () => onTokenRef.current(''),
        'error-callback': () => onTokenRef.current(''),
      });
    };
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (api()) mount();
    else {
      if (!script) {
        script = document.createElement('script');
        script.src = SRC;
        script.async = true;
        document.head.appendChild(script);
      }
      script.addEventListener('load', mount);
    }
    return () => {
      cancelled = true;
      script?.removeEventListener('load', mount);
      if (widget.current) api()?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey]);

  useEffect(() => {
    if (!resetKey || !widget.current) return;
    api()?.reset(widget.current);
    onTokenRef.current('');
  }, [resetKey]);

  if (!siteKey) return null;
  return <div ref={box} className={className} />;
}
