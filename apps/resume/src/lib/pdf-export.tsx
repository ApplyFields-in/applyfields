import React from 'react';
import { Document, Page, StyleSheet, Text, View, pdf } from '@react-pdf/renderer';
import type { ResumeBuilderData } from '@applyfields/types';
import { EDUCATION_LEVEL_LABELS, formatLocationLine } from './resume-draft';

const NAVY = '#082046';
const AZURE = '#0e7bf4';
const SLATE = '#334155';
const MUTED = '#64748b';
const BORDER = '#cbd5e1';

function makeStyles(data: ResumeBuilderData) {
  const t = data.template;
  const isClassic = t === 'classic';
  const isCompact = t === 'compact';
  const isModern = t === 'modern';
  const isFresher = t === 'fresher';
  const isMinimal = t === 'minimal';

  const baseFont = isClassic ? 'Times-Roman' : 'Helvetica';
  const boldFont = isClassic ? 'Times-Bold' : 'Helvetica-Bold';
  const bodySize = isCompact ? 8.5 : 9.5;
  const pad = isCompact ? 24 : 34;

  return StyleSheet.create({
    page: {
      fontFamily: baseFont,
      fontSize: bodySize,
      color: SLATE,
      backgroundColor: '#ffffff',
      paddingTop: isModern ? 0 : pad,
      paddingBottom: pad,
      paddingHorizontal: isModern ? 0 : pad,
      lineHeight: isCompact ? 1.3 : 1.4,
    },
    bodyWrap: {
      paddingHorizontal: isModern ? pad : 0,
      paddingTop: isModern ? 14 : 0,
    },
    headerClassic: {
      textAlign: 'center',
      borderBottomWidth: 1.5,
      borderBottomColor: NAVY,
      paddingBottom: 8,
      marginBottom: 10,
    },
    headerModern: {
      backgroundColor: AZURE,
      color: '#ffffff',
      paddingHorizontal: pad,
      paddingVertical: 18,
    },
    headerFresher: {
      backgroundColor: '#f2f7fe',
      borderLeftWidth: 3.5,
      borderLeftColor: AZURE,
      borderRadius: 6,
      padding: 12,
      marginBottom: 12,
    },
    headerDefault: {
      borderBottomWidth: 1,
      borderBottomColor: isMinimal ? '#e2e8f0' : BORDER,
      paddingBottom: 8,
      marginBottom: isCompact ? 8 : 11,
    },
    name: {
      fontFamily: boldFont,
      fontSize: isCompact ? 17 : 20,
      color: isModern ? '#ffffff' : NAVY,
      marginBottom: 2,
    },
    headline: {
      fontFamily: boldFont,
      fontSize: isCompact ? 9.5 : 10.5,
      color: isModern ? '#e0edfb' : SLATE,
      marginBottom: 3,
    },
    contact: {
      fontSize: isCompact ? 8 : 8.5,
      color: isModern ? '#e0edfb' : MUTED,
    },
    section: {
      marginBottom: isCompact ? 7 : 10,
    },
    sectionHeading: {
      fontFamily: boldFont,
      fontSize: isCompact ? 9 : 10,
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: isModern || isFresher || t === 'two-column' ? AZURE : isMinimal ? MUTED : NAVY,
      borderBottomWidth: isMinimal ? 0 : 1,
      borderBottomColor: isClassic ? NAVY : isModern || isFresher || t === 'two-column' ? '#d5e6fb' : BORDER,
      paddingBottom: 2,
      marginBottom: isCompact ? 4 : 6,
    },
    entry: {
      marginBottom: isCompact ? 4 : 6,
    },
    rowBetween: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'baseline',
      gap: 8,
    },
    entryTitle: {
      fontFamily: boldFont,
      fontSize: isCompact ? 9 : 10,
      color: NAVY,
    },
    entrySub: {
      fontSize: isCompact ? 8.2 : 9,
      color: SLATE,
    },
    entryMeta: {
      fontSize: isCompact ? 7.8 : 8.5,
      color: MUTED,
    },
    bullet: {
      flexDirection: 'row',
      paddingLeft: 6,
      marginTop: 1.5,
    },
    bulletDot: {
      width: 10,
      fontSize: bodySize,
      color: MUTED,
    },
    bulletText: {
      flex: 1,
      fontSize: isCompact ? 8.2 : 9,
      color: SLATE,
    },
    chipRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 4,
    },
    chip: {
      backgroundColor: '#f4f8fe',
      borderWidth: 0.75,
      borderColor: '#c4d7ec',
      borderRadius: 8,
      paddingHorizontal: 6,
      paddingVertical: 2,
      fontSize: isCompact ? 8 : 8.5,
      color: NAVY,
    },
    twoColWrap: {
      flexDirection: 'row',
      gap: 16,
    },
    twoColSide: {
      width: '32%',
      backgroundColor: '#f4f7fb',
      borderRadius: 6,
      padding: 10,
    },
    twoColMain: {
      flex: 1,
    },
  });
}

function ResumePdfDocument({ data }: { data: ResumeBuilderData }) {
  const s = makeStyles(data);
  const t = data.template;
  const locationLine = formatLocationLine(data.personal);
  const contactParts = [
    data.personal.email.trim(),
    data.personal.phone.trim(),
    locationLine,
    data.personal.linkedin.trim(),
    data.personal.github.trim(),
    data.personal.portfolio.trim(),
  ].filter(Boolean);

  const personalExtra = [
    data.personal.date_of_birth.trim() ? `DOB: ${data.personal.date_of_birth.trim()}` : '',
    data.personal.gender ? `Gender: ${data.personal.gender.replace(/_/g, ' ')}` : '',
  ].filter(Boolean);

  const renderHeader = () => {
    const style =
      t === 'classic'
        ? s.headerClassic
        : t === 'modern'
          ? s.headerModern
          : t === 'fresher'
            ? s.headerFresher
            : s.headerDefault;
    return (
      <View style={style}>
        <Text style={s.name}>{data.personal.full_name.trim() || 'Resume'}</Text>
        {data.personal.headline.trim() ? <Text style={s.headline}>{data.personal.headline.trim()}</Text> : null}
        {contactParts.length > 0 ? <Text style={s.contact}>{contactParts.join('  ·  ')}</Text> : null}
        {personalExtra.length > 0 ? <Text style={s.contact}>{personalExtra.join('  ·  ')}</Text> : null}
      </View>
    );
  };

  const renderSummary = () =>
    data.summary.trim() ? (
      <View key="summary" style={s.section}>
        <Text style={s.sectionHeading}>{t === 'fresher' || t === 'classic' ? 'Career Objective' : 'Professional Summary'}</Text>
        <Text>{data.summary.trim()}</Text>
      </View>
    ) : null;

  const renderExperience = () =>
    data.experience.length > 0 ? (
      <View key="experience" style={s.section}>
        <Text style={s.sectionHeading}>Experience</Text>
        {data.experience.map((exp) => {
          const dates = [exp.start_date.trim(), exp.current ? 'Present' : exp.end_date.trim()]
            .filter(Boolean)
            .join(' – ');
          const sub = [exp.company.trim(), exp.location.trim()].filter(Boolean).join(' · ');
          const bullets = exp.bullets.map((b) => b.trim()).filter(Boolean);
          return (
            <View key={exp.id} style={s.entry}>
              <View style={s.rowBetween}>
                <Text style={s.entryTitle}>{exp.role.trim() || 'Role'}</Text>
                {dates ? <Text style={s.entryMeta}>{dates}</Text> : null}
              </View>
              {sub ? <Text style={s.entrySub}>{sub}</Text> : null}
              {bullets.map((b, i) => (
                <View key={i} style={s.bullet}>
                  <Text style={s.bulletDot}>•</Text>
                  <Text style={s.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          );
        })}
      </View>
    ) : null;

  const renderEducation = () =>
    data.education.length > 0 ? (
      <View key="education" style={s.section}>
        <Text style={s.sectionHeading}>Education</Text>
        {data.education.map((edu) => {
          const title =
            edu.degree.trim() && edu.stream.trim()
              ? `${edu.degree.trim()} in ${edu.stream.trim()}`
              : edu.degree.trim() || edu.stream.trim() || EDUCATION_LEVEL_LABELS[edu.level];
          const year =
            edu.status === 'pursuing'
              ? edu.year_of_passing
                ? `Pursuing (${edu.year_of_passing})`
                : 'Pursuing'
              : edu.year_of_passing
                ? String(edu.year_of_passing)
                : '';
          const inst = [edu.institution_name.trim(), edu.board_or_university.trim()].filter(Boolean).join(' · ');
          const scoreText =
            edu.score != null
              ? edu.score_type === 'cgpa'
                ? `${edu.score} CGPA`
                : edu.score_type === 'percentage'
                  ? `${edu.score}%`
                  : `${edu.score} Grade`
              : '';
          return (
            <View key={edu.id} style={s.entry}>
              <View style={s.rowBetween}>
                <Text style={s.entryTitle}>{title}</Text>
                {year ? <Text style={s.entryMeta}>{year}</Text> : null}
              </View>
              <View style={s.rowBetween}>
                <Text style={s.entrySub}>{inst}</Text>
                {scoreText ? <Text style={s.entryMeta}>{scoreText}</Text> : null}
              </View>
            </View>
          );
        })}
      </View>
    ) : null;

  const renderProjects = () =>
    data.projects.length > 0 ? (
      <View key="projects" style={s.section}>
        <Text style={s.sectionHeading}>Projects</Text>
        {data.projects.map((proj) => {
          const bullets = proj.bullets.map((b) => b.trim()).filter(Boolean);
          return (
            <View key={proj.id} style={s.entry}>
              <View style={s.rowBetween}>
                <Text style={s.entryTitle}>{proj.name.trim() || 'Project'}</Text>
                {proj.tech_stack.trim() ? <Text style={s.entryMeta}>{proj.tech_stack.trim()}</Text> : null}
              </View>
              {proj.link.trim() ? <Text style={s.entryMeta}>{proj.link.trim()}</Text> : null}
              {bullets.map((b, i) => (
                <View key={i} style={s.bullet}>
                  <Text style={s.bulletDot}>•</Text>
                  <Text style={s.bulletText}>{b}</Text>
                </View>
              ))}
            </View>
          );
        })}
      </View>
    ) : null;

  const renderCertifications = () =>
    data.certifications.length > 0 ? (
      <View key="certifications" style={s.section}>
        <Text style={s.sectionHeading}>Certifications</Text>
        {data.certifications.map((c) => {
          const details = [c.issuer.trim(), c.year.trim(), c.credential_id.trim() ? `ID: ${c.credential_id.trim()}` : '']
            .filter(Boolean)
            .join(' · ');
          return (
            <View key={c.id} style={{ marginBottom: 3 }}>
              <Text style={s.entryTitle}>{c.title.trim()}</Text>
              {details ? <Text style={s.entryMeta}>{details}</Text> : null}
            </View>
          );
        })}
      </View>
    ) : null;

  const renderSkills = () =>
    data.skills.length > 0 ? (
      <View key="skills" style={s.section}>
        <Text style={s.sectionHeading}>Skills</Text>
        <View style={s.chipRow}>
          {data.skills.map((skill, idx) => (
            <Text key={`${skill}-${idx}`} style={s.chip}>
              {skill}
            </Text>
          ))}
        </View>
      </View>
    ) : null;

  const renderLanguages = () =>
    data.languages.length > 0 ? (
      <View key="languages" style={s.section}>
        <Text style={s.sectionHeading}>Languages</Text>
        <Text style={s.entrySub}>{data.languages.join(' · ')}</Text>
      </View>
    ) : null;

  const orderedSections =
    t === 'fresher'
      ? [renderSummary(), renderEducation(), renderSkills(), renderProjects(), renderExperience(), renderCertifications(), renderLanguages()]
      : t === 'classic'
        ? [renderSummary(), renderEducation(), renderExperience(), renderProjects(), renderCertifications(), renderSkills(), renderLanguages()]
        : [renderSummary(), renderExperience(), renderEducation(), renderProjects(), renderCertifications(), renderSkills(), renderLanguages()];

  return (
    <Document title={data.personal.full_name ? `${data.personal.full_name} - Resume` : 'Resume'}>
      <Page size="A4" style={s.page}>
        {t === 'modern' ? renderHeader() : null}
        <View style={s.bodyWrap}>
          {t !== 'modern' ? renderHeader() : null}
          {t === 'two-column' ? (
            <View style={s.twoColWrap}>
              <View style={s.twoColSide}>
                {renderSkills()}
                {renderLanguages()}
                {renderCertifications()}
              </View>
              <View style={s.twoColMain}>
                {renderSummary()}
                {renderExperience()}
                {renderEducation()}
                {renderProjects()}
              </View>
            </View>
          ) : (
            orderedSections
          )}
        </View>
      </Page>
    </Document>
  );
}

export async function generateResumePdfBlob(data: ResumeBuilderData): Promise<Blob> {
  return await pdf(<ResumePdfDocument data={data} />).toBlob();
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const raw = result.includes(';base64,') ? result.split(';base64,')[1] : result;
      resolve(raw);
    };
    reader.onerror = () => reject(new Error('Failed to encode PDF'));
    reader.readAsDataURL(blob);
  });
}

export function triggerPdfDownload(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
