/** Reads the career guide's markdown answers (POST /career/guidance/ask) into blocks the chat can draw. */
export interface AnswerPart {
  text: string;
  bold?: true;
  url?: string;
}
export interface AnswerBlock {
  kind: 'heading' | 'bullet' | 'step' | 'text';
  /** The number of a step, as written */
  n?: string;
  parts: AnswerPart[];
}

function inline(text: string, bold?: true): AnswerPart[] {
  const parts: AnswerPart[] = [];
  // Stars left over here belong to bold that never closed (long answers get cut off).
  const add = (raw: string, url?: string) => {
    const t = raw.replaceAll('**', '');
    if (t) parts.push({ text: t, ...(bold && { bold }), ...(url && { url }) });
  };
  let at = 0;
  for (const m of text.matchAll(/\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]*)\)/g)) {
    add(text.slice(at, m.index));
    if (m[1] !== undefined) parts.push(...inline(m[1], true));
    else add(m[2], m[3]);
    at = m.index + m[0].length;
  }
  add(text.slice(at));
  return parts;
}

export function parseAnswer(markdown: string): AnswerBlock[] {
  const blocks: AnswerBlock[] = [];
  const lines = markdown.replace(/<br\s*\/?>/gi, ' ').split('\n').map((l) => l.trim().replace(/^>\s*/, ''));
  const isRule = (l = '') => /^[-*_|:\s]+$/.test(l); // blank, a --- rule, or a table's |---| row
  let columns: string[] = [];
  for (const [i, line] of lines.entries()) {
    if (!line || isRule(line)) continue;
    if (line.startsWith('|')) {
      const cells = line.replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replaceAll('**', ''));
      if (lines[i + 1]?.startsWith('|') && isRule(lines[i + 1])) {
        columns = cells;
        continue;
      }
      // The chat is too narrow for a table: each row becomes a title and one "column: value" line per cell.
      const [title, ...values] = cells;
      if (values.length === 1) {
        blocks.push({ kind: 'text', parts: inline(`**${title}**: ${values[0]}`) });
        continue;
      }
      if (title) blocks.push({ kind: 'text', parts: inline(title, true) });
      values.forEach((v, c) => {
        if (v) blocks.push({ kind: 'bullet', parts: inline(columns[c + 1] ? `**${columns[c + 1]}**: ${v}` : v) });
      });
      continue;
    }
    const heading = /^#{1,6}\s+(.*)/.exec(line);
    const bullet = /^[-*•]\s+(.*)/.exec(line);
    const step = /^(\d+)[.)]\s+(.*)/.exec(line);
    if (heading) blocks.push({ kind: 'heading', parts: inline(heading[1]) });
    else if (bullet) blocks.push({ kind: 'bullet', parts: inline(bullet[1]) });
    else if (step) blocks.push({ kind: 'step', n: step[1], parts: inline(step[2]) });
    else blocks.push({ kind: 'text', parts: inline(line) });
  }
  return blocks;
}

/** Sections of the citizen site: the search index the guide reads covers both sites. */
const MAIN_SITE = /^\/(jobs|exams|scholarships|admissions|services|opportunities|updates|apply|search|eligibility)(?=[/?#]|$)/;

/** Where an answer's link goes. Null = not one of our pages, so show it as plain text. */
export function guideLink(url: string): { site: 'career' | 'main'; href: string } | null {
  if (!/^\/(?![/\\])/.test(url)) return null;
  if (MAIN_SITE.test(url)) return { site: 'main', href: url };
  return { site: 'career', href: url.replace(/^\/career(?=[/?#]|$)/, '') || '/' };
}
