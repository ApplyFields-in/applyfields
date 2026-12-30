import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import legal from '@/content/legal.json';

// Text comes from the company's legal Word file via scripts/legal-from-docx.py. Edit the docx, rerun, commit the JSON.
type Block = { p: string } | { ul: string[] } | { table: string[][]; header: boolean };
type LegalDoc = {
  title: string;
  meta: string | null;
  box?: { title: string; items: string[] };
  intro: Block[];
  sections: { id: string; title: string; blocks: Block[] }[];
};
export type LegalSlug = keyof typeof legal;
const DOCS = legal as Record<LegalSlug, LegalDoc>;

/** Footer / app links to every legal page, in reading order. */
export const LEGAL_LINKS = (Object.keys(DOCS) as LegalSlug[]).map((slug) => ({ href: `/${slug}`, title: DOCS[slug].title }));

/** Pages whose first line doesn't describe the page on its own. */
const DESCRIPTIONS: Partial<Record<LegalSlug, string>> = {
  contact: 'Contact ApplyFields: support email and hours, and where to send privacy questions or a complaint.',
  grievance: 'How to raise a complaint with ApplyFields, who handles it and how long a reply takes.',
  safety: 'Stay safe from job scams: what ApplyFields never asks for, how to spot a fake offer and how to report one.',
};

export function legalMetadata(slug: LegalSlug): Metadata {
  const doc = DOCS[slug];
  return {
    title: doc.title,
    description: DESCRIPTIONS[slug] ?? doc.box?.items[0] ?? `ApplyFields ${doc.title}.`,
    alternates: { canonical: `/${slug}` },
  };
}

// Emails, applyfields.com/<page> and official .gov.in sites become links; [brackets] are details the company has
// not filled in yet, highlighted like the yellow placeholders in the Word file.
const TOKEN = /([\w.+-]+@applyfields\.com|applyfields\.com\/[\w-]+|\b[\w.-]+\.gov\.in\b|\[[^\]]+\])/g;
const linkClass = 'font-semibold text-sea underline';

function rich(text: string): ReactNode[] {
  return text.split(TOKEN).map((part, i) => {
    if (i % 2 === 0) return part;
    if (part.startsWith('[')) return <mark key={i} className="rounded bg-amber-100 px-0.5 text-inherit">{part}</mark>;
    if (part.includes('@')) return <a key={i} href={`mailto:${part}`} className={linkClass}>{part}</a>;
    if (part.startsWith('applyfields.com/')) return <Link key={i} href={part.slice('applyfields.com'.length)} className={linkClass}>{part}</Link>;
    return <a key={i} href={`https://${part}`} target="_blank" rel="noopener noreferrer" className={linkClass}>{part}</a>;
  });
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return blocks.map((b, i) => {
    if ('p' in b) return <p key={i} className="mt-2">{rich(b.p)}</p>;
    if ('ul' in b)
      return (
        <ul key={i} className="mt-2 list-disc space-y-1 pl-5">
          {b.ul.map((li, j) => <li key={j}>{rich(li)}</li>)}
        </ul>
      );
    const [head, ...rows] = b.header ? b.table : [null, ...b.table];
    return (
      <div key={i} className="mt-3 overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[480px] text-left text-sm">
          {head && (
            <thead className="bg-[#f3f6fa] text-teal">
              <tr>{head.map((c, j) => <th key={j} className="px-3 py-2 font-semibold">{c}</th>)}</tr>
            </thead>
          )}
          <tbody>
            {(rows as string[][]).map((r, j) => (
              <tr key={j} className="border-t border-line first:border-t-0 align-top">
                {r.map((c, k) => (
                  <td key={k} className={`px-3 py-2 ${k === 0 && !head ? 'w-40 font-semibold text-teal' : ''}`}>{rich(c)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  });
}

export function LegalPage({ slug, children }: { slug: LegalSlug; children?: ReactNode }) {
  const doc = DOCS[slug];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="rounded-2xl border border-line bg-canvas p-5 shadow-clay sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-sea">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-teal sm:text-4xl">{doc.title}</h1>
        {doc.meta && <p className="mt-2 text-sm text-[#536780]">{rich(doc.meta)}</p>}

        <div className="mt-6 text-sm leading-relaxed text-[#536780]">
          {doc.box && (
            <div className="rounded-xl border border-line bg-[#f3f6fa] p-4 sm:p-5">
              <p className="font-bold text-teal">{doc.box.title}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                {doc.box.items.map((li, i) => <li key={i}>{rich(li)}</li>)}
              </ul>
            </div>
          )}
          {children}
          <Blocks blocks={doc.intro} />

          {doc.sections.length > 6 && (
            <nav aria-label="On this page" className="mt-6">
              <p className="font-bold text-teal">On this page</p>
              <ol className="mt-2 grid gap-1 sm:grid-cols-2">
                {doc.sections.map((s) => (
                  <li key={s.id}><a href={`#${s.id}`} className="hover:text-teal hover:underline">{s.title}</a></li>
                ))}
              </ol>
            </nav>
          )}

          {doc.sections.map((s) => (
            <section key={s.id} id={s.id} className="mt-8 scroll-mt-24">
              <h2 className="text-base font-bold text-teal">{s.title}</h2>
              <Blocks blocks={s.blocks} />
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
