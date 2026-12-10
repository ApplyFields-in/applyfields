'use client';

import { useState } from 'react';
import type { AskGuidanceResponse, GuidanceSource } from '@applyfields/types';
import { cn } from '@applyfields/ui';
import { Bot, ExternalLink, GraduationCap, Send, User } from 'lucide-react';
import Link from 'next/link';
import { apiPost } from '@/lib/api';
import { useSite } from '@/lib/site-context';
import { siteHref } from '@/lib/sites';
import { Spinner } from '@applyfields/ui';

const STARTER_PROMPTS = [
  'I completed 12th PCB with 70%, what biotechnology options without NEET?',
  'How to become a Software Engineer starting from Class 11?',
  'Compare IIT Madras vs BITS Pilani for Computer Science',
  'What are the eligibility criteria and milestones for UPSC IAS?',
];

export default function CareerGuidancePage() {
  const site = useSite();
  const href = (internal: string) => siteHref(site, internal);
  const [messages, setMessages] = useState<
    Array<{
      id: string;
      role: 'user' | 'assistant';
      content: string;
      sources?: GuidanceSource[];
    }>
  >([
    {
      id: 'welcome',
      role: 'assistant',
      content: `Hi! Ask me about choosing a stream, courses, colleges or the steps to a career.\n\nMy answers use ApplyFields data, and I link to the pages they come from. Type a question below, or tap one of the examples.`,
      sources: [],
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const handleSend = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    setInput('');
    const userMsgId = `user-${Date.now()}`;
    const nextMessages = [
      ...messages,
      { id: userMsgId, role: 'user' as const, content: q },
    ];
    setMessages(nextMessages);
    setLoading(true);

    try {
      const res = await apiPost<AskGuidanceResponse>('/career/guidance/ask', {
        question: q,
      });

      if (res && res.data) {
        setMessages([
          ...nextMessages,
          {
            id: `assistant-${Date.now()}`,
            role: 'assistant',
            content: res.data.answer,
            sources: res.data.sources,
          },
        ]);
      } else {
        setMessages([
          ...nextMessages,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            content:
              'I encountered an issue processing that query. Please try asking in a slightly different way or browse our directory.',
          },
        ]);
      }
    } catch (err) {
      console.error('Failed to ask AI guide:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <section className="border-y border-[#e5d0aa] bg-[#F4E8D1]">
        <div className="mx-auto max-w-[1360px] px-4 pt-8 pb-6 sm:pt-10 sm:pb-7 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-[#082046] sm:text-3xl">Career Guidance</h1>
              <p className="mt-1 max-w-2xl text-sm text-[#435775]">
                Ask about courses, entrance exams, colleges or career paths. Answers come from ApplyFields data and link to the pages they are based on.
              </p>
            </div>
            <Link
              href={href('/career/roadmaps')}
              className="inline-flex min-h-9 shrink-0 items-center gap-2 self-start rounded-md border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] shadow-sm transition-colors hover:bg-[#ffffff]"
            >
              <GraduationCap className="size-4 text-[#76562d]" aria-hidden="true" /> Career roadmaps
            </Link>
          </div>
        </div>
      </section>

      <div className="bg-[#F2F1ED]">
        <div className="mx-auto max-w-[1360px] px-4 py-6 pb-16 sm:px-6 lg:px-8">
      {/* Chat workspace: open to everyone (the API has no paywall; ApplyFields Plus is the only paid plan) */}
      <div className="flex min-h-[500px] flex-col justify-between space-y-4 rounded-md border border-[#dec9a5] bg-[#ffffff] p-4 sm:p-6">
          <div className="space-y-4 overflow-y-auto max-h-[600px] pr-1">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={cn(
                  'flex gap-3 sm:gap-4',
                  msg.role === 'user' ? 'justify-end' : 'justify-start',
                )}
              >
                {msg.role === 'assistant' && (
                  <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#dec9a5] bg-[#F4E8D1] text-[#76562d]">
                    <Bot className="size-4" />
                  </div>
                )}

                <div
                  className={cn(
                    'rounded-md p-4 text-sm leading-relaxed max-w-[85%] sm:max-w-[75%]',
                    msg.role === 'user'
                      ? 'bg-[#082046] text-[#ffffff]'
                      : 'border border-[#ebdcc0] bg-[#f8f5ef] text-[#082046]',
                  )}
                >
                  {/* Message Body rendering */}
                  <div className="space-y-2 whitespace-pre-wrap">
                    {msg.content.split('\n\n').map((para, pIdx) => (
                      <p key={pIdx}>
                        {para.split(/(\[[^\]]+\]\([^)]+\))/g).map((chunk, cIdx) => {
                          const linkMatch = chunk.match(/\[([^\]]+)\]\(([^)]+)\)/);
                          if (linkMatch) {
                            return (
                              <Link
                                key={cIdx}
                                href={linkMatch[2]}
                                className="font-semibold text-[#0e7bf4] underline hover:opacity-80"
                              >
                                {linkMatch[1]}
                              </Link>
                            );
                          }
                          return chunk;
                        })}
                      </p>
                    ))}
                  </div>

                  {/* Sources list if present */}
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-4 space-y-1.5 border-t border-[#ebdcc0] pt-3 text-xs">
                      <span className="block font-semibold text-[#76562d]">Sources</span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.sources.map((src, sIdx) => (
                          <Link
                            key={sIdx}
                            href={src.url}
                            className="inline-flex items-center gap-1 rounded border border-[#dec9a5] bg-[#ffffff] px-2 py-1 text-xs text-[#082046] hover:border-[#76562d]"
                          >
                            <span>{src.title}</span>
                            <ExternalLink className="size-2.5 opacity-60" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {msg.role === 'user' && (
                  <div className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#dec9a5] bg-[#ffffff] text-[#082046]">
                    <User className="size-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex animate-pulse items-center gap-3 text-xs text-[#536780]">
                <div className="flex size-8 items-center justify-center rounded-full border border-[#dec9a5] bg-[#F4E8D1] text-[#76562d]">
                  <Bot className="size-4" />
                </div>
                <span className="flex items-center gap-1.5 font-semibold">
                  <Spinner size={14} /> Looking this up…
                </span>
              </div>
            )}
          </div>

          {/* Input & Starter Prompts */}
          <div className="space-y-3 border-t border-[#ebdcc0] pt-4">
            {/* Starter Prompt Chips */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#76562d]">Try asking:</span>
              {STARTER_PROMPTS.map((prompt, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSend(prompt)}
                  disabled={loading}
                  className="rounded-md border border-[#dec9a5] bg-[#f8f5ef] px-3 py-1.5 text-left text-xs text-[#243b5b] transition-colors hover:bg-[#ffffff]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Prompt Form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend(input);
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about careers, eligibility, college cutoffs or roadmaps…"
                className="h-11 w-full rounded-md border border-[#dec9a5] bg-[#ffffff] px-4 text-sm text-[#082046] placeholder:text-[#536780]/70 focus:border-[#082046] focus:outline-none"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="inline-flex h-11 shrink-0 items-center gap-1.5 rounded-md bg-[#082046] px-4 text-sm font-semibold text-[#ffffff] hover:bg-[#0c2e63] disabled:opacity-50"
              >
                {loading ? (
                  <Spinner size={16} />
                ) : (
                  <>
                    <span>Ask</span>
                    <Send className="size-3.5" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
        </div>
      </div>
    </div>
  );
}
