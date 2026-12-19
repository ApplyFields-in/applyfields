import { PDFDocument, PageSizes, StandardFonts, rgb, type PDFFont, type PDFPage } from 'pdf-lib';
import type { ResumeBuilderData } from '@applyfields/types';
import { EDUCATION_LEVEL_LABELS, formatLocationLine } from './resume-draft';

const NAVY = rgb(8 / 255, 32 / 255, 70 / 255);
const AZURE = rgb(14 / 255, 123 / 255, 244 / 255);
const SLATE = rgb(51 / 255, 65 / 255, 85 / 255);
const MUTED = rgb(100 / 255, 116 / 255, 139 / 255);
const BORDER = rgb(203 / 255, 213 / 255, 225 / 255);
const WHITE = rgb(1, 1, 1);
const LIGHT_AZURE = rgb(224 / 255, 237 / 255, 251 / 255);
const FRESHER_BG = rgb(242 / 255, 247 / 255, 254 / 255);

/** Strip non-WinAnsi characters safely so pdf-lib StandardFonts never throw on Unicode glyphs. */
function cleanWinAnsi(text: string): string {
  return (text || '')
    .replace(/[–—]/g, '-')
    .replace(/[•·]/g, '-')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ');
}

function wrapText(text: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const safe = cleanWinAnsi(text);
  const paragraphs = safe.split(/\r?\n/);
  const lines: string[] = [];

  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      lines.push('');
      continue;
    }
    let current = words[0];
    for (let i = 1; i < words.length; i++) {
      const candidate = `${current} ${words[i]}`;
      if (font.widthOfTextAtSize(candidate, size) <= maxWidth) {
        current = candidate;
      } else {
        lines.push(current);
        current = words[i];
      }
    }
    lines.push(current);
  }
  return lines;
}

export async function generateResumePdfBlob(data: ResumeBuilderData): Promise<Blob> {
  const doc = await PDFDocument.create();
  const isClassic = data.template === 'classic';
  const isCompact = data.template === 'compact';
  const isModern = data.template === 'modern';
  const isFresher = data.template === 'fresher';
  const isMinimal = data.template === 'minimal';

  const regularFont = await doc.embedFont(isClassic ? StandardFonts.TimesRoman : StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(isClassic ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);

  const [pageW, pageH] = PageSizes.A4;
  const pad = isCompact ? 32 : 42;
  const contentW = pageW - pad * 2;
  const bodySize = isCompact ? 9 : 10;
  const lineH = isCompact ? 13 : 14.5;

  let page: PDFPage = doc.addPage(PageSizes.A4);
  let y = pageH - pad;

  const ensureSpace = (needed: number) => {
    if (y - needed < pad) {
      page = doc.addPage(PageSizes.A4);
      y = pageH - pad;
    }
  };

  const drawTextLines = (
    text: string,
    opts: {
      x?: number;
      maxWidth?: number;
      font?: PDFFont;
      size?: number;
      color?: ReturnType<typeof rgb>;
      lineHeight?: number;
      center?: boolean;
    } = {},
  ) => {
    const x = opts.x ?? pad;
    const maxWidth = opts.maxWidth ?? contentW;
    const font = opts.font ?? regularFont;
    const size = opts.size ?? bodySize;
    const color = opts.color ?? SLATE;
    const lh = opts.lineHeight ?? lineH;
    const lines = wrapText(text, font, size, maxWidth);
    for (const line of lines) {
      ensureSpace(lh);
      const drawX = opts.center
        ? Math.max(pad, (pageW - font.widthOfTextAtSize(line, size)) / 2)
        : x;
      page.drawText(line, { x: drawX, y, size, font, color });
      y -= lh;
    }
  };

  const drawSectionHeading = (title: string) => {
    ensureSpace(26);
    y -= isCompact ? 4 : 7;
    const headingColor = isModern || isFresher || data.template === 'two-column' ? AZURE : isMinimal ? MUTED : NAVY;
    const size = isCompact ? 9.5 : 10.5;
    page.drawText(cleanWinAnsi(title.toUpperCase()), {
      x: pad,
      y,
      size,
      font: boldFont,
      color: headingColor,
    });
    y -= 5;
    if (!isMinimal) {
      page.drawLine({
        start: { x: pad, y },
        end: { x: pageW - pad, y },
        thickness: 0.9,
        color: isClassic ? NAVY : isModern || isFresher ? LIGHT_AZURE : BORDER,
      });
    }
    y -= isCompact ? 9 : 12;
  };

  const p = data.personal;
  const fullName = cleanWinAnsi(p.full_name.trim() || 'Your Name');
  const locationLine = formatLocationLine(p);
  const contactParts = [p.email, p.phone, locationLine, p.linkedin, p.github, p.portfolio]
    .map((s) => s.trim())
    .filter(Boolean);
  const contactLine = contactParts.join('  |  ');
  const metaParts = [
    p.date_of_birth ? `DOB: ${p.date_of_birth}` : '',
    p.gender ? `Gender: ${p.gender.replace(/_/g, ' ')}` : '',
  ].filter(Boolean);

  // Header
  if (isModern) {
    const headerH = 82;
    page.drawRectangle({ x: 0, y: pageH - headerH, width: pageW, height: headerH, color: AZURE });
    y = pageH - 28;
    drawTextLines(fullName, { font: boldFont, size: 20, color: WHITE, lineHeight: 24 });
    if (p.headline.trim()) {
      drawTextLines(p.headline, { font: boldFont, size: 10.5, color: LIGHT_AZURE, lineHeight: 14 });
    }
    if (contactLine) {
      drawTextLines(contactLine, { font: regularFont, size: 8.5, color: LIGHT_AZURE, lineHeight: 12 });
    }
    y = pageH - headerH - 16;
  } else {
    if (isFresher) {
      page.drawRectangle({ x: pad - 6, y: y - 48, width: contentW + 12, height: 64, color: FRESHER_BG });
      page.drawRectangle({ x: pad - 6, y: y - 48, width: 3.5, height: 64, color: AZURE });
    }
    drawTextLines(fullName, {
      font: boldFont,
      size: isCompact ? 18 : 21,
      color: NAVY,
      lineHeight: 24,
      center: isClassic,
    });
    if (p.headline.trim()) {
      drawTextLines(p.headline, {
        font: boldFont,
        size: 10.5,
        color: SLATE,
        lineHeight: 14,
        center: isClassic,
      });
    }
    if (contactLine) {
      drawTextLines(contactLine, {
        font: regularFont,
        size: 8.5,
        color: MUTED,
        lineHeight: 12,
        center: isClassic,
      });
    }
    if (metaParts.length) {
      drawTextLines(metaParts.join('  |  '), {
        font: regularFont,
        size: 8.5,
        color: MUTED,
        lineHeight: 12,
        center: isClassic,
      });
    }
    y -= 4;
    if (isClassic) {
      page.drawLine({ start: { x: pad, y }, end: { x: pageW - pad, y }, thickness: 1.5, color: NAVY });
      y -= 10;
    } else if (!isFresher) {
      page.drawLine({ start: { x: pad, y }, end: { x: pageW - pad, y }, thickness: 0.75, color: BORDER });
      y -= 10;
    } else {
      y -= 10;
    }
  }

  // Summary
  if (data.summary.trim()) {
    drawSectionHeading(isFresher || isClassic ? 'Career Objective' : 'Professional Summary');
    drawTextLines(data.summary.trim());
  }

  const drawEducation = () => {
    if (!data.education.length) return;
    drawSectionHeading('Education');
    for (const edu of data.education) {
      const titleText =
        edu.degree && edu.stream
          ? `${edu.degree} in ${edu.stream}`
          : edu.degree || edu.stream || EDUCATION_LEVEL_LABELS[edu.level];
      const dateStr =
        edu.status === 'pursuing'
          ? edu.year_of_passing
            ? `Pursuing (${edu.year_of_passing})`
            : 'Pursuing'
          : edu.year_of_passing
            ? String(edu.year_of_passing)
            : '';
      const scoreStr =
        edu.score != null
          ? edu.score_type === 'cgpa'
            ? `${edu.score} CGPA`
            : edu.score_type === 'percentage'
              ? `${edu.score}%`
              : `${edu.score} Grade`
          : '';
      const subLine = [edu.institution_name, edu.board_or_university, scoreStr].filter(Boolean).join(' - ');

      ensureSpace(28);
      drawTextLines([titleText, dateStr].filter(Boolean).join('   '), { font: boldFont, color: NAVY });
      if (subLine) drawTextLines(subLine, { size: bodySize - 0.5, color: SLATE });
      y -= 3;
    }
  };

  const drawExperience = () => {
    if (!data.experience.length) return;
    drawSectionHeading('Experience');
    for (const exp of data.experience) {
      const dates = [exp.start_date, exp.current ? 'Present' : exp.end_date].filter(Boolean).join(' - ');
      const header = [exp.role || 'Role', dates].filter(Boolean).join('  |  ');
      const sub = [exp.company, exp.location].filter(Boolean).join(', ');

      ensureSpace(28);
      drawTextLines(header, { font: boldFont, color: NAVY });
      if (sub) drawTextLines(sub, { font: boldFont, size: bodySize - 0.5, color: MUTED });
      for (const b of exp.bullets.filter((x) => x.trim())) {
        drawTextLines(`- ${b.trim()}`, { x: pad + 10, maxWidth: contentW - 10 });
      }
      y -= 3;
    }
  };

  const drawProjects = () => {
    if (!data.projects.length) return;
    drawSectionHeading('Projects');
    for (const proj of data.projects) {
      const header = [proj.name || 'Project', proj.tech_stack].filter(Boolean).join('  |  ');
      ensureSpace(24);
      drawTextLines(header, { font: boldFont, color: NAVY });
      if (proj.link.trim()) drawTextLines(proj.link.trim(), { size: 8.5, color: AZURE });
      for (const b of proj.bullets.filter((x) => x.trim())) {
        drawTextLines(`- ${b.trim()}`, { x: pad + 10, maxWidth: contentW - 10 });
      }
      y -= 3;
    }
  };

  const drawCerts = () => {
    if (!data.certifications.length) return;
    drawSectionHeading('Certifications');
    for (const cert of data.certifications) {
      const line = [cert.title, cert.issuer, cert.year, cert.credential_id ? `ID: ${cert.credential_id}` : '']
        .filter(Boolean)
        .join(' - ');
      if (line) drawTextLines(`- ${line}`);
    }
  };

  const drawSkills = () => {
    if (!data.skills.length) return;
    drawSectionHeading('Skills');
    drawTextLines(data.skills.join('  |  '));
  };

  const drawLanguages = () => {
    if (!data.languages.length) return;
    drawSectionHeading('Languages');
    drawTextLines(data.languages.join('  |  '));
  };

  if (isFresher) {
    drawEducation();
    drawSkills();
    drawProjects();
    drawExperience();
    drawCerts();
    drawLanguages();
  } else if (isClassic) {
    drawEducation();
    drawExperience();
    drawProjects();
    drawCerts();
    drawSkills();
    drawLanguages();
  } else {
    drawExperience();
    drawEducation();
    drawProjects();
    drawCerts();
    drawSkills();
    drawLanguages();
  }

  const bytes = await doc.save();
  const ab = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  return new Blob([ab], { type: 'application/pdf' });
}

export function triggerPdfDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to encode PDF'));
    reader.readAsDataURL(blob);
  });
}
