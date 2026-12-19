/**
 * Resume → one A4 HTML page for expo-print. Pure, so scripts/resume-html.test.mjs can run it.
 * One plain single-column layout: it reads well on a phone screen and in ATS scanners.
 */
import type { ResumeBuilderData } from '@applyfields/types';

const esc = (v: string | number | null | undefined) =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

const filled = (xs: (string | null | undefined)[]) => xs.map((x) => (x ?? '').trim()).filter(Boolean);

const bullets = (xs: string[]) => {
  const items = filled(xs);
  return items.length ? `<ul>${items.map((b) => `<li>${esc(b)}</li>`).join('')}</ul>` : '';
};

const section = (title: string, body: string) => (body ? `<h2>${title}</h2>${body}` : '');

/** `stateName` turns personal.state_code into a name (the screen passes INDIAN_STATES' lookup). */
export function resumeHtml(r: ResumeBuilderData, stateName: (code: string) => string = (c) => c): string {
  const p = r.personal;
  const state = p.state_code ? stateName(p.state_code) : '';
  const contact = filled([p.email, p.phone, filled([p.city, state]).join(', '), p.linkedin, p.github, p.portfolio]);

  const experience = r.experience
    .filter((e) => e.role.trim() || e.company.trim())
    .map(
      (e) => `<div class="item"><div class="row"><b>${esc(e.role)}</b><span>${esc(
        filled([e.start_date, e.current ? 'Present' : e.end_date]).join(' – '),
      )}</span></div><div class="sub">${esc(filled([e.company, e.location]).join(', '))}</div>${bullets(e.bullets)}</div>`,
    )
    .join('');

  const education = r.education
    .filter((e) => e.degree.trim() || e.institution_name.trim())
    .map((e) => {
      const score =
        e.score == null ? '' : e.score_type === 'cgpa' ? `CGPA ${e.score}` : e.score_type === 'percentage' ? `${e.score}%` : `Grade ${e.score}`;
      const when = e.status === 'pursuing' ? 'Pursuing' : (e.year_of_passing ?? '');
      return `<div class="item"><div class="row"><b>${esc(filled([e.degree, e.stream]).join(', '))}</b><span>${esc(
        when,
      )}</span></div><div class="sub">${esc(filled([e.institution_name, e.board_or_university, score]).join(' · '))}</div></div>`;
    })
    .join('');

  const projects = r.projects
    .filter((x) => x.name.trim())
    .map(
      (x) =>
        `<div class="item"><div class="row"><b>${esc(x.name)}</b><span>${esc(x.tech_stack)}</span></div>${
          x.link.trim() ? `<div class="sub">${esc(x.link)}</div>` : ''
        }${bullets(x.bullets)}</div>`,
    )
    .join('');

  const certs = r.certifications
    .filter((c) => c.title.trim())
    .map((c) => `<li>${esc(filled([c.title, c.issuer, c.year]).join(', '))}</li>`)
    .join('');

  const skills = filled(r.skills);
  const langs = filled(r.languages);

  return `<!doctype html><html><head><meta charset="utf-8"><style>
@page{size:A4;margin:16mm 15mm}
body{font-family:Helvetica,Arial,sans-serif;color:#1a2433;font-size:10.5pt;line-height:1.4;margin:0}
h1{font-size:20pt;margin:0;color:#082046}
.headline{font-size:11pt;color:#435775;margin-top:2px}
.contact{font-size:9.5pt;color:#435775;margin-top:6px}
h2{font-size:10.5pt;color:#082046;border-bottom:1.5px solid #082046;padding-bottom:2px;margin:14px 0 6px;letter-spacing:.3px}
.item{margin-bottom:7px;page-break-inside:avoid}
.row{display:flex;justify-content:space-between;gap:12px}
.row span{color:#435775;font-size:9.5pt;white-space:nowrap}
.sub{color:#435775;font-size:9.5pt}
ul{margin:3px 0 0 16px;padding:0}li{margin:1px 0}
p{margin:0}
</style></head><body>
<h1>${esc(p.full_name || 'Your Name')}</h1>
${p.headline.trim() ? `<div class="headline">${esc(p.headline)}</div>` : ''}
${contact.length ? `<div class="contact">${contact.map(esc).join(' &nbsp;|&nbsp; ')}</div>` : ''}
${section('Summary', r.summary.trim() ? `<p>${esc(r.summary)}</p>` : '')}
${section('Experience', experience)}
${section('Education', education)}
${section('Projects', projects)}
${section('Skills', skills.length ? `<p>${skills.map(esc).join(', ')}</p>` : '')}
${section('Certifications', certs ? `<ul>${certs}</ul>` : '')}
${section('Languages', langs.length ? `<p>${langs.map(esc).join(', ')}</p>` : '')}
</body></html>`;
}
