import type { EducationLevel } from '@applyfields/types';
import type { ComboboxOption } from '@/components/ui/searchable-combobox';

export interface DegreeOption extends ComboboxOption {
  levels?: EducationLevel[];
}

export const DEGREE_OPTIONS: DegreeOption[] = [
  // 10th
  { value: '10th / SSC (Secondary School Certificate)', keywords: '10th ssc matriculation tenth class x', group: '10th', levels: ['10th'] },
  { value: 'CBSE Class 10', keywords: 'cbse 10th tenth', group: '10th', levels: ['10th'] },
  { value: 'ICSE Class 10', keywords: 'icse 10th tenth', group: '10th', levels: ['10th'] },
  { value: 'NIOS Secondary (10th)', keywords: 'nios 10th open school', group: '10th', levels: ['10th'] },

  // 12th
  { value: '12th / HSC (Higher Secondary)', keywords: '12th hsc intermediate plus two +2', group: '12th', levels: ['12th'] },
  { value: 'Intermediate (MPC)', keywords: '12th inter mpc maths physics chemistry', group: '12th', levels: ['12th'] },
  { value: 'Intermediate (BiPC)', keywords: '12th inter bipc biology physics chemistry', group: '12th', levels: ['12th'] },
  { value: 'Intermediate (MEC / CEC)', keywords: '12th inter mec cec commerce', group: '12th', levels: ['12th'] },
  { value: 'CBSE Class 12', keywords: 'cbse 12th senior secondary', group: '12th', levels: ['12th'] },
  { value: 'ISC Class 12', keywords: 'isc 12th', group: '12th', levels: ['12th'] },

  // ITI
  { value: 'ITI Certificate (NCVT)', keywords: 'iti ncvt vocational trade', group: 'ITI', levels: ['iti'] },
  { value: 'ITI Certificate (SCVT)', keywords: 'iti scvt vocational trade', group: 'ITI', levels: ['iti'] },
  { value: 'National Apprenticeship Certificate (NAC)', keywords: 'nac apprenticeship iti', group: 'ITI', levels: ['iti'] },

  // Diploma
  { value: 'Diploma in Engineering (Polytechnic)', keywords: 'polytechnic diploma engineering', group: 'Diploma', levels: ['diploma'] },
  { value: 'D.Pharm (Diploma in Pharmacy)', keywords: 'dpharm pharmacy diploma', group: 'Diploma', levels: ['diploma'] },
  { value: 'D.El.Ed / D.Ed (Elementary Education)', keywords: 'ded deled d.ed teaching diploma', group: 'Diploma', levels: ['diploma'] },
  { value: 'GNM (General Nursing & Midwifery)', keywords: 'gnm nursing diploma', group: 'Diploma', levels: ['diploma'] },
  { value: 'ANM (Auxiliary Nurse Midwife)', keywords: 'anm nursing', group: 'Diploma', levels: ['diploma'] },
  { value: 'DCA (Diploma in Computer Applications)', keywords: 'dca computer diploma', group: 'Diploma', levels: ['diploma'] },
  { value: 'PGDCA (Post Graduate Diploma in Computer Applications)', keywords: 'pgdca computer diploma', group: 'Diploma', levels: ['diploma', 'post_graduate'] },

  // Bachelor's (Graduation)
  { value: 'B.Tech', label: 'B.Tech (Bachelor of Technology)', keywords: 'btech b.tech bachelor technology engineering', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.E.', label: 'B.E. (Bachelor of Engineering)', keywords: 'be b.e engineering bachelor', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Sc', label: 'B.Sc (Bachelor of Science)', keywords: 'bsc b.sc science', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Com', label: 'B.Com (Bachelor of Commerce)', keywords: 'bcom b.com commerce', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.A.', label: 'B.A. (Bachelor of Arts)', keywords: 'ba b.a arts', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BBA', label: 'BBA (Bachelor of Business Administration)', keywords: 'bba business management', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BCA', label: 'BCA (Bachelor of Computer Applications)', keywords: 'bca computer applications', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Pharm', label: 'B.Pharm (Bachelor of Pharmacy)', keywords: 'bpharm pharmacy', group: "Bachelor's", levels: ['graduate'] },
  { value: 'MBBS', label: 'MBBS (Bachelor of Medicine & Surgery)', keywords: 'mbbs doctor medical', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BDS', label: 'BDS (Bachelor of Dental Surgery)', keywords: 'bds dental', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BAMS', label: 'BAMS (Ayurvedic Medicine & Surgery)', keywords: 'bams ayurveda', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BHMS', label: 'BHMS (Homeopathic Medicine & Surgery)', keywords: 'bhms homeopathy', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Sc Nursing', keywords: 'bsc nursing medical', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Sc Agriculture', keywords: 'bsc agriculture agri', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.V.Sc & A.H.', keywords: 'bvsc veterinary', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Arch', label: 'B.Arch (Bachelor of Architecture)', keywords: 'barch architecture', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Des', label: 'B.Des (Bachelor of Design)', keywords: 'bdes design', group: "Bachelor's", levels: ['graduate'] },
  { value: 'LL.B', label: 'LL.B (Bachelor of Laws)', keywords: 'llb law legal', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.A. LL.B (Integrated Law)', keywords: 'ballb integrated law', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BBA LL.B (Integrated Law)', keywords: 'bballb integrated law', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.Ed', label: 'B.Ed (Bachelor of Education)', keywords: 'bed b.ed teaching', group: "Bachelor's", levels: ['graduate'] },
  { value: 'B.P.Ed', label: 'B.P.Ed (Physical Education)', keywords: 'bped physical education', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BHM', label: 'BHM (Hotel Management)', keywords: 'bhm hotel hospitality', group: "Bachelor's", levels: ['graduate'] },
  { value: 'BPT', label: 'BPT (Bachelor of Physiotherapy)', keywords: 'bpt physiotherapy', group: "Bachelor's", levels: ['graduate'] },

  // Post-Graduation
  { value: 'M.Tech', label: 'M.Tech (Master of Technology)', keywords: 'mtech m.tech engineering masters', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.E.', label: 'M.E. (Master of Engineering)', keywords: 'me m.e engineering masters', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.Sc', label: 'M.Sc (Master of Science)', keywords: 'msc m.sc science', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.Com', label: 'M.Com (Master of Commerce)', keywords: 'mcom m.com commerce', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.A.', label: 'M.A. (Master of Arts)', keywords: 'ma m.a arts', group: "Master's", levels: ['post_graduate'] },
  { value: 'MBA', label: 'MBA (Master of Business Administration)', keywords: 'mba management business', group: "Master's", levels: ['post_graduate'] },
  { value: 'PGDM', label: 'PGDM (Post Graduate Diploma in Management)', keywords: 'pgdm mba management', group: "Master's", levels: ['post_graduate'] },
  { value: 'MCA', label: 'MCA (Master of Computer Applications)', keywords: 'mca computer applications', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.Pharm', label: 'M.Pharm (Master of Pharmacy)', keywords: 'mpharm pharmacy', group: "Master's", levels: ['post_graduate'] },
  { value: 'MD / MS', label: 'MD / MS (Medical Post-Graduate)', keywords: 'md ms medical pg', group: "Master's", levels: ['post_graduate'] },
  { value: 'MDS', label: 'MDS (Master of Dental Surgery)', keywords: 'mds dental', group: "Master's", levels: ['post_graduate'] },
  { value: 'LL.M', label: 'LL.M (Master of Laws)', keywords: 'llm law', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.Ed', label: 'M.Ed (Master of Education)', keywords: 'med m.ed education', group: "Master's", levels: ['post_graduate'] },
  { value: 'MSW', label: 'MSW (Master of Social Work)', keywords: 'msw social work', group: "Master's", levels: ['post_graduate'] },
  { value: 'M.Arch', label: 'M.Arch (Master of Architecture)', keywords: 'march architecture', group: "Master's", levels: ['post_graduate'] },
  { value: 'Integrated B.Tech + M.Tech', keywords: 'dual degree integrated btech mtech', group: "Master's", levels: ['graduate', 'post_graduate'] },

  // Doctorate
  { value: 'Ph.D', label: 'Ph.D (Doctor of Philosophy)', keywords: 'phd doctorate research', group: 'Doctorate', levels: ['phd'] },
  { value: 'M.Phil', label: 'M.Phil (Master of Philosophy)', keywords: 'mphil research', group: 'Doctorate', levels: ['phd'] },
  { value: 'Post-Doctoral Fellowship', keywords: 'postdoc pdf', group: 'Doctorate', levels: ['phd'] },
];

export const STREAM_OPTIONS: ComboboxOption[] = [
  // Engineering & Tech
  { value: 'Computer Science and Engineering (CSE)', keywords: 'cse cs computer science btech', group: 'Engineering' },
  { value: 'Computer Science and Information Technology', keywords: 'csit computer science it', group: 'Engineering' },
  { value: 'Information Technology (IT)', keywords: 'it information technology', group: 'Engineering' },
  { value: 'Artificial Intelligence & Machine Learning (AI & ML)', keywords: 'aiml ai ml artificial intelligence machine learning', group: 'Engineering' },
  { value: 'Data Science & Artificial Intelligence', keywords: 'ds data science ai', group: 'Engineering' },
  { value: 'Cybersecurity', keywords: 'cyber security infosec', group: 'Engineering' },
  { value: 'Electronics and Communication Engineering (ECE)', keywords: 'ece electronics communication', group: 'Engineering' },
  { value: 'Electrical and Electronics Engineering (EEE)', keywords: 'eee electrical electronics', group: 'Engineering' },
  { value: 'Electrical Engineering (EE)', keywords: 'ee electrical', group: 'Engineering' },
  { value: 'Mechanical Engineering (ME)', keywords: 'mech mechanical', group: 'Engineering' },
  { value: 'Civil Engineering (CE)', keywords: 'civil ce structural', group: 'Engineering' },
  { value: 'Chemical Engineering', keywords: 'chemical', group: 'Engineering' },
  { value: 'Aerospace Engineering', keywords: 'aerospace aeronautical', group: 'Engineering' },
  { value: 'Automobile Engineering', keywords: 'auto automobile automotive', group: 'Engineering' },
  { value: 'Biotechnology', keywords: 'biotech biotechnology', group: 'Engineering' },
  { value: 'Instrumentation and Control Engineering', keywords: 'ice eie instrumentation', group: 'Engineering' },
  { value: 'Metallurgical and Materials Engineering', keywords: 'metallurgy materials', group: 'Engineering' },
  { value: 'Production and Industrial Engineering', keywords: 'production industrial', group: 'Engineering' },
  { value: 'Mechatronics Engineering', keywords: 'mechatronics robotics', group: 'Engineering' },
  { value: 'Mining Engineering', keywords: 'mining', group: 'Engineering' },
  { value: 'Agricultural Engineering', keywords: 'agri agricultural', group: 'Engineering' },

  // Science & School
  { value: 'Mathematics, Physics, Chemistry (MPC)', keywords: 'mpc pcm 12th inter science', group: 'Science' },
  { value: 'Biology, Physics, Chemistry (BiPC)', keywords: 'bipc pcb 12th inter medical', group: 'Science' },
  { value: 'Mathematics', keywords: 'maths mathematics stats', group: 'Science' },
  { value: 'Physics', keywords: 'physics', group: 'Science' },
  { value: 'Chemistry', keywords: 'chemistry', group: 'Science' },
  { value: 'Statistics', keywords: 'statistics stats', group: 'Science' },
  { value: 'Computer Science', keywords: 'cs bsc computer science bca mca', group: 'Science' },
  { value: 'Computer Applications', keywords: 'bca mca computer applications', group: 'Science' },
  { value: 'Botany', keywords: 'botany biology', group: 'Science' },
  { value: 'Zoology', keywords: 'zoology biology', group: 'Science' },
  { value: 'Microbiology', keywords: 'microbiology biology', group: 'Science' },
  { value: 'Biochemistry', keywords: 'biochemistry', group: 'Science' },
  { value: 'Environmental Science', keywords: 'evs environmental', group: 'Science' },
  { value: 'Forensic Science', keywords: 'forensic', group: 'Science' },
  { value: 'Agriculture & Agronomy', keywords: 'agriculture agronomy bsc agri', group: 'Science' },

  // Commerce & Management
  { value: 'General Commerce', keywords: 'commerce bcom mcom', group: 'Commerce' },
  { value: 'Accounting & Finance', keywords: 'accounting finance accounts bcom', group: 'Commerce' },
  { value: 'Mathematics, Economics, Commerce (MEC)', keywords: 'mec 12th inter commerce', group: 'Commerce' },
  { value: 'Civics, Economics, Commerce (CEC)', keywords: 'cec 12th inter commerce', group: 'Commerce' },
  { value: 'Finance', keywords: 'finance mba bba', group: 'Management' },
  { value: 'Human Resource Management (HR)', keywords: 'hr human resources mba', group: 'Management' },
  { value: 'Marketing', keywords: 'marketing mba bba', group: 'Management' },
  { value: 'Operations & Supply Chain', keywords: 'operations supply chain logistics', group: 'Management' },
  { value: 'Business Analytics', keywords: 'analytics business intelligence', group: 'Management' },
  { value: 'Banking & Insurance', keywords: 'banking insurance finance', group: 'Commerce' },

  // Arts, Humanities & Law
  { value: 'History', keywords: 'history ba ma', group: 'Arts' },
  { value: 'Political Science', keywords: 'polity political science', group: 'Arts' },
  { value: 'Economics', keywords: 'economics ba ma', group: 'Arts' },
  { value: 'Public Administration', keywords: 'public administration pub ad upsc', group: 'Arts' },
  { value: 'Sociology', keywords: 'sociology', group: 'Arts' },
  { value: 'Psychology', keywords: 'psychology', group: 'Arts' },
  { value: 'Geography', keywords: 'geography', group: 'Arts' },
  { value: 'English Literature', keywords: 'english ba ma', group: 'Arts' },
  { value: 'Hindi', keywords: 'hindi ba ma', group: 'Arts' },
  { value: 'Telugu', keywords: 'telugu ba ma', group: 'Arts' },
  { value: 'Journalism & Mass Communication', keywords: 'journalism mass comm media', group: 'Arts' },
  { value: 'Social Work', keywords: 'social work bsw msw', group: 'Arts' },
  { value: 'Constitutional / Corporate Law', keywords: 'law llb llm legal', group: 'Law' },

  // Medical, Pharmacy & ITI Trades
  { value: 'General Medicine & Surgery', keywords: 'mbbs medical', group: 'Medical' },
  { value: 'Pharmacy / Pharmaceutical Sciences', keywords: 'pharmacy bpharm mpharm dpharm', group: 'Medical' },
  { value: 'Nursing', keywords: 'nursing gnm anm bsc nursing', group: 'Medical' },
  { value: 'Physiotherapy', keywords: 'bpt mpt physiotherapy', group: 'Medical' },
  { value: 'Medical Lab Technology (MLT)', keywords: 'mlt dmlt pathology', group: 'Medical' },
  { value: 'Education / Pedagogy', keywords: 'bed med ded teaching', group: 'Education' },
  { value: 'Electrician (ITI Trade)', keywords: 'electrician iti', group: 'ITI Trade' },
  { value: 'Fitter (ITI Trade)', keywords: 'fitter iti', group: 'ITI Trade' },
  { value: 'Welder (ITI Trade)', keywords: 'welder iti', group: 'ITI Trade' },
  { value: 'COPA (Computer Operator & Programming Assistant)', keywords: 'copa iti computer', group: 'ITI Trade' },
  { value: 'Mechanic Motor Vehicle (MMV)', keywords: 'mmv mechanic iti', group: 'ITI Trade' },
  { value: 'Draftsman (Civil / Mechanical)', keywords: 'draftsman iti civil', group: 'ITI Trade' },
  { value: 'General (All Subjects)', keywords: '10th ssc general all subjects', group: 'School' },
];

/** Splits a stored `"obtained / total"` score string into its parts. */
export function parseScoreFraction(raw?: string | null): { obtained: string; total: string } {
  if (!raw) return { obtained: '', total: '' };
  const parts = raw.split('/');
  if (parts.length >= 2) {
    return {
      obtained: parts[0].trim(),
      total: parts.slice(1).join('/').trim(),
    };
  }
  return { obtained: raw.trim(), total: '' };
}

/** Formats `"675 / 720"` as `"675 out of 720"` for card displays. */
export function formatExamScoreDisplay(raw?: string | null): string {
  const { obtained, total } = parseScoreFraction(raw);
  if (obtained && total) return `${obtained} out of ${total}`;
  return obtained || total;
}

const EDUCATION_RANK = ['10th', '12th', 'iti', 'diploma', 'graduate', 'post_graduate', 'phd'];

/** Highest level, then latest year. The saved list is in the order things were added. */
export function highestEducation<T extends { level: string; year_of_passing: number | null }>(list: T[]): T | undefined {
  return [...list].sort(
    (a, b) =>
      EDUCATION_RANK.indexOf(b.level) - EDUCATION_RANK.indexOf(a.level) ||
      (b.year_of_passing ?? 0) - (a.year_of_passing ?? 0),
  )[0];
}
