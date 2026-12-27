'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { SkillGuideCodeExample } from '@/lib/skill-guides-types';
import { useStored } from '@/lib/use-stored';

const LANG_NAMES: Record<string, string> = {
  python: 'Python', java: 'Java', cpp: 'C++', c: 'C', sql: 'SQL', javascript: 'JavaScript',
  jsx: 'JSX', html: 'HTML', css: 'CSS', bash: 'Bash', dockerfile: 'Dockerfile', text: 'Text',
};

/**
 * One topic's example in a light code panel. When the topic has the same example in several
 * languages, tabs switch between them; the chosen language is remembered for every topic.
 */
export function CodeExample({ examples }: { examples: SkillGuideCodeExample[] }) {
  const [lang, setLang] = useStored('af_code_lang');
  const [copied, setCopied] = useState(false);
  const ex = examples.find((e) => e.language === lang) ?? examples[0];
  const lines = ex.code.split('\n');

  async function copy() {
    try {
      await navigator.clipboard.writeText(ex.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard not available (http, old browser): nothing to do.
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[#e3d9c6] bg-[#fdfbf7]">
      <div className="flex flex-wrap items-center gap-2 border-b border-[#ece3d2] px-3 py-2 sm:px-4">
        <p className="min-w-0 flex-1 truncate text-[13px] font-semibold text-[#082046]">{ex.title}</p>
        {examples.length > 1 ? (
          <div role="tablist" aria-label="Code language" className="flex rounded-lg bg-[#f1eadc] p-0.5 print:hidden">
            {examples.map((e) => (
              <button
                key={e.language}
                type="button"
                role="tab"
                aria-selected={e === ex}
                onClick={() => setLang(e.language)}
                className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                  e === ex ? 'bg-white text-[#082046] shadow-sm' : 'text-[#76562d] hover:text-[#082046]'
                }`}
              >
                {LANG_NAMES[e.language] ?? e.language}
              </button>
            ))}
          </div>
        ) : (
          <span className="rounded-lg bg-[#f1eadc] px-2 py-0.5 text-[11px] font-semibold text-[#76562d]">
            {LANG_NAMES[ex.language] ?? ex.language}
          </span>
        )}
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded-lg border border-[#e3d9c6] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#243b5b] transition hover:border-[#082046] print:hidden"
        >
          {copied ? <Check className="size-3 text-emerald-600" aria-hidden="true" /> : <Copy className="size-3" aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="flex overflow-x-auto py-3 font-mono text-[12.5px] leading-relaxed">
        <pre aria-hidden="true" className="shrink-0 border-r border-[#ece3d2] px-3 text-right text-[#c2b393] select-none">
          {lines.map((_, i) => i + 1).join('\n')}
        </pre>
        <pre className="px-4 text-[#1b2f4f]">
          <code>{ex.code}</code>
        </pre>
      </div>

      {ex.output && (
        <div className="border-t border-[#d7eadf] bg-[#f0f8f3] px-4 py-2.5">
          <p className="mb-1 text-[11px] font-semibold text-[#2f7a55]">Output</p>
          <pre className="overflow-x-auto font-mono text-[12.5px] whitespace-pre-wrap text-[#1d4d36]">{ex.output}</pre>
        </div>
      )}
    </div>
  );
}
