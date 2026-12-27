'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';
import type { AskGuidanceResponse, GuidanceSource } from '@applyfields/types';
import { FieldyMascot, prefetchFieldy, type FieldyMood } from '@applyfields/ui';
import { ArrowRight, RefreshCw, Send, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { apiPost } from '@/lib/api';
import { guideLink, parseAnswer, type AnswerPart } from '@/lib/guide-answer';
import { MAIN_WEB_URL, goToMainSite } from '@/lib/urls';

interface Message {
  from: 'me' | 'guide';
  text: string;
  sources?: GuidanceSource[];
}

const STARTERS = [
  'I completed 12th PCB with 70%, what biotechnology options without NEET?',
  'How to become a Software Engineer starting from Class 11?',
  'Compare IIT Madras vs BITS Pilani for Computer Science',
  'What are the eligibility criteria and milestones for UPSC IAS?',
];

const CAPTION: Record<FieldyMood, string> = {
  idle: 'Ask me about any career',
  greeting: 'Hi! Ask me anything',
  working: 'Reading along…',
  thinking: 'Thinking…',
  success: 'Here you go!',
  'bored-idle': 'Still here when you need me',
};

/** Any link or button on the site opens the chat with href="#ask" (old /guidance links redirect to /#ask). */
const ASK_HASH = '#ask';

function GuideLink({ url, onFollow, className, children }: { url: string; onFollow: () => void; className: string; children: ReactNode }) {
  const to = guideLink(url);
  if (!to) return children;
  return to.site === 'main' ? (
    <a href={`${MAIN_WEB_URL}${to.href}`} onClick={(e) => void goToMainSite(e, to.href)} className={className}>
      {children}
    </a>
  ) : (
    <Link href={to.href} onClick={onFollow} className={className}>
      {children}
    </Link>
  );
}

/**
 * Fieldy on every career page: the same floating robot as the citizen site (apps/web floating-ai-assistant.tsx),
 * asking the career guide. Free, no account needed. Lives in the layout, so the chat stays open between pages.
 */
export function FloatingGuide() {
  const pathname = usePathname() ?? '/';
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mood, setMood] = useState<FieldyMood>('greeting');
  const [orbMood, setOrbMood] = useState<FieldyMood>('greeting');
  const [orbHover, setOrbHover] = useState(false);
  const [replay, setReplay] = useState(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const orb = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const lastQuestion = useRef<HTMLDivElement>(null);

  /** Show a mood, then rest: he dozes off when left alone, and stops "reading" when typing pauses. */
  function react(next: FieldyMood, rest: FieldyMood = 'bored-idle', after = 25_000) {
    setMood(next);
    clearTimeout(timer.current);
    if (next !== 'thinking') timer.current = setTimeout(() => setMood(rest), after);
  }

  function wave() {
    if (loading) return;
    react('greeting');
    setReplay((n) => n + 1);
  }

  function openChat() {
    prefetchFieldy('greeting', 'thinking', 'success');
    setOpen(true);
    wave();
  }

  function closeChat() {
    setOpen(false);
    clearTimeout(timer.current);
    requestAnimationFrame(() => orb.current?.focus({ preventScroll: true }));
  }

  // Waves once when the site opens, then rests.
  useEffect(() => {
    const rest = setTimeout(() => setOrbMood('bored-idle'), 3000);
    return () => {
      clearTimeout(rest);
      clearTimeout(timer.current);
    };
  }, []);

  const openRef = useRef(openChat);
  useEffect(() => {
    openRef.current = openChat;
  });
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!(e.target as Element).closest?.(`a[href="${ASK_HASH}"]`)) return;
      e.preventDefault();
      openRef.current();
    };
    document.addEventListener('click', onClick);
    const arrived = setTimeout(() => {
      if (window.location.hash !== ASK_HASH) return;
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
      openRef.current();
    });
    return () => {
      document.removeEventListener('click', onClick);
      clearTimeout(arrived);
    };
  }, []);

  // Keep the question at the top, so a long answer is read from its start.
  useEffect(() => {
    if (box.current && lastQuestion.current) box.current.scrollTop = lastQuestion.current.offsetTop - 12;
  }, [messages, open]);

  async function send(text: string) {
    const question = text.trim();
    if (question.length < 2 || loading) return;
    setInput('');
    setMessages((m) => [...m, { from: 'me', text: question }]);
    setLoading(true);
    react('thinking');
    const { data } = await apiPost<AskGuidanceResponse>('/career/guidance/ask', { question });
    setLoading(false);
    react(data ? 'success' : 'idle');
    setMessages((m) => [
      ...m,
      data
        ? // The answer often links its sources itself: list only the ones it left out.
          { from: 'guide', text: data.answer, sources: data.sources.filter((s) => guideLink(s.url) && !data.answer.includes(`](${s.url})`)) }
        : { from: 'guide', text: 'I couldn’t answer that right now. Our server may be slow. Please try again in a minute.' },
    ]);
  }

  // Phones: the chat covers the page, so following a link closes it.
  const onFollow = () => {
    if (window.innerWidth < 640) setOpen(false);
  };

  const draw = (parts: AnswerPart[]) =>
    parts.map((p, i) => {
      const text = p.bold ? <strong className="font-bold text-[#082046]">{p.text}</strong> : p.text;
      return p.url ? (
        <GuideLink key={i} url={p.url} onFollow={onFollow} className="font-semibold text-[#0e7bf4] underline hover:text-[#082046]">
          {text}
        </GuideLink>
      ) : (
        <span key={i}>{text}</span>
      );
    });

  if (/^\/(login|sso)(\/|$)/.test(pathname)) return null;

  if (!open) {
    return (
      <aside
        aria-label="Fieldy, the ApplyFields AI guide"
        className="fixed bottom-3 right-3 z-40 flex items-center gap-3 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 duration-300 lg:bottom-6 lg:right-6 print:hidden"
      >
        <button
          type="button"
          onClick={openChat}
          className="group hidden items-center gap-2.5 rounded-full border border-blue-200/80 bg-white/95 px-4 py-2.5 text-left shadow-xl shadow-blue-900/10 backdrop-blur-md transition hover:border-[#0e7bf4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0e7bf4] xl:flex"
        >
          <span>
            <span className="block text-[11px] font-black leading-tight text-[#082046]">Ask Fieldy AI</span>
            <span className="block text-[10px] font-medium text-slate-500">Free, no sign-in needed</span>
          </span>
          <ArrowRight className="size-3 text-[#0e7bf4] transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </button>
        <button
          ref={orb}
          type="button"
          onClick={openChat}
          onMouseEnter={() => setOrbHover(true)}
          onMouseLeave={() => setOrbHover(false)}
          onFocus={() => setOrbHover(true)}
          onBlur={() => setOrbHover(false)}
          aria-label="Ask Fieldy, the AI career guide"
          className="flex size-16 items-center justify-center drop-shadow-[0_8px_14px_rgba(8,32,70,0.22)] transition-transform hover:scale-108 focus-visible:rounded-2xl focus-visible:outline-2 focus-visible:outline-[#0e7bf4] active:scale-95 lg:size-20"
        >
          <FieldyMascot mood={orbHover ? 'greeting' : orbMood} className="size-full bg-transparent!" />
        </button>
      </aside>
    );
  }

  const questionIndex = messages.findLastIndex((m) => m.from === 'me');
  return (
    <section
      aria-label="Fieldy, the ApplyFields AI career guide"
      onKeyDown={(e) => e.key === 'Escape' && closeChat()}
      className="fixed inset-x-3 bottom-3 z-50 flex h-[min(620px,calc(100dvh-6rem))] flex-col overflow-hidden rounded-3xl border border-[#0e7bf4]/25 bg-white shadow-2xl shadow-blue-950/25 motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 duration-200 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[420px] print:hidden"
    >
      <header className="flex items-center gap-3 bg-[#082046] px-4 py-3 text-white">
        <button
          type="button"
          onClick={wave}
          aria-label="Say hi to Fieldy"
          className="shrink-0 rounded-2xl border border-white/30 transition active:scale-95"
        >
          <FieldyMascot mood={mood} replay={replay} className="size-12 rounded-2xl" />
        </button>
        <div className="min-w-0 flex-1">
          <h2 className="text-sm font-black leading-tight text-white">
            Fieldy <span className="text-[11px] font-medium text-blue-200">· AI career guide</span>
          </h2>
          <p className="text-[11px] font-medium italic text-blue-100/80">{CAPTION[mood]}</p>
        </div>
        {messages.length > 0 && !loading && (
          <button
            type="button"
            onClick={() => {
              setMessages([]);
              wave();
            }}
            aria-label="Start a new chat"
            title="Start a new chat"
            className="grid size-9 place-items-center rounded-full text-blue-100/80 transition hover:bg-white/10 hover:text-white"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={closeChat}
          aria-label="Close Fieldy"
          title="Close"
          className="grid size-9 place-items-center rounded-full text-blue-100/80 transition hover:bg-white/10 hover:text-white"
        >
          <X className="size-5" aria-hidden="true" />
        </button>
      </header>

      <div ref={box} role="log" aria-live="polite" className="relative flex-1 space-y-3 overflow-y-auto overscroll-contain bg-[#f8fafc] p-4 text-[13px] leading-relaxed text-[#334a69]">
        {messages.length === 0 && (
          <>
            <p className="rounded-2xl border border-blue-100 bg-blue-50/60 p-3.5">
              Ask me about choosing a stream, courses, colleges or the steps to a career. My answers use ApplyFields data
              and link to the pages they come from.
            </p>
            <p className="pt-1 text-xs font-semibold text-[#526987]">Try asking</p>
            {STARTERS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => void send(s)}
                className="block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-left font-medium text-[#082046] transition hover:border-[#0e7bf4] hover:text-[#0e7bf4]"
              >
                {s}
              </button>
            ))}
          </>
        )}

        {messages.map((m, i) =>
          m.from === 'me' ? (
            <div key={i} ref={i === questionIndex ? lastQuestion : undefined} className="ml-auto w-fit max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-[#082046] px-3.5 py-2.5 font-medium text-white wrap-anywhere">
              {m.text}
            </div>
          ) : (
            <div key={i} className="w-fit max-w-[94%] space-y-2 rounded-2xl rounded-bl-sm border border-[#e2e8f0] bg-white px-3.5 py-3 wrap-anywhere">
              {parseAnswer(m.text).map((b, j) =>
                b.kind === 'heading' ? (
                  <h3 key={j} className="pt-1 text-sm font-extrabold text-[#082046]">{draw(b.parts)}</h3>
                ) : b.kind === 'text' ? (
                  <p key={j}>{draw(b.parts)}</p>
                ) : (
                  <p key={j} className="flex gap-2 pl-1">
                    <span className="shrink-0 font-bold text-[#0e7bf4]">{b.n ? `${b.n}.` : '•'}</span>
                    <span className="min-w-0">{draw(b.parts)}</span>
                  </p>
                ),
              )}
              {!!m.sources?.length && (
                <div className="flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                  <span className="w-full text-xs font-semibold text-[#526987]">Pages to read</span>
                  {m.sources.map((s) => (
                    <GuideLink
                      key={s.url}
                      url={s.url}
                      onFollow={onFollow}
                      className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-[#0e7bf4] transition hover:bg-blue-100 hover:text-[#082046]"
                    >
                      {s.title}
                    </GuideLink>
                  ))}
                </div>
              )}
            </div>
          ),
        )}

        {loading && (
          <div className="flex w-fit items-center gap-3 rounded-2xl border border-slate-200 bg-white p-2 pr-4">
            <FieldyMascot mood="thinking" className="size-14 rounded-xl" />
            <span className="font-medium text-[#526987]">Fieldy is thinking…</span>
          </div>
        )}
      </div>

      <footer className="space-y-1.5 border-t border-slate-200 bg-white p-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
          className="flex items-center gap-2"
        >
          {/* 16px on phones: iPhones zoom the page when a smaller box is tapped */}
          <input
            type="text"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              if (!loading) react(e.target.value.trim() ? 'working' : 'idle', 'idle', 2_500);
            }}
            aria-label="Your question"
            placeholder="Ask about a career, course or college"
            className="h-11 min-w-0 flex-1 rounded-xl border border-slate-300 bg-[#f8fafc] px-3.5 text-base text-[#082046] placeholder:text-slate-500 focus:border-[#0e7bf4] focus:bg-white focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={input.trim().length < 2 || loading}
            aria-label="Send"
            className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#0e7bf4] text-white transition hover:bg-[#0c6cd7] active:scale-95 disabled:opacity-40"
          >
            <Send className="size-4" aria-hidden="true" />
          </button>
        </form>
        <p className="px-1 text-[11px] text-slate-500">Answers can be wrong. Check big decisions with a teacher or parent.</p>
      </footer>
    </section>
  );
}
