import type { PrepBook, PrepChannel, PrepWeek, PrepareGuide } from '@applyfields/types';

/**
 * "How to prepare" lists, one per exam. Every book was found in a publisher or bookseller catalogue and
 * every channel was opened on `checked_on`. Add only what you have checked the same way: people pay to
 * see these. The first book and first channel are free; the rest and the plan are for Plus.
 * ponytail: edits need a deploy; move to a table + admin page if the team starts editing often.
 */
export interface PrepGuide {
  slug: string;
  exam: string;
  matches: (o: { title: string; org: string; text: string }) => boolean;
  topics: string[];
  books: PrepBook[];
  channels: PrepChannel[];
  plan: PrepWeek[];
  checked_on: string;
}

const CHECKED = '2026-12-29';

const book = (title: string, author: string, publisher: string, use_for: string): PrepBook => ({ title, author, publisher, use_for });
const channel = (name: string, handle: string, language: string, use_for: string): PrepChannel => ({
  name,
  url: `https://www.youtube.com/@${handle}`,
  language,
  use_for,
});
const week = (from: number, to: number, focus: string): PrepWeek => ({ from, to, focus });

// Books used by more than one exam.
const POLITY = book('Indian Polity', 'M. Laxmikanth', 'McGraw Hill', 'Constitution, Parliament, courts and governance');
const MODERN_HISTORY = book('A Brief History of Modern India', 'Rajiv Ahir', 'Spectrum Books', 'Modern history and the freedom movement');
const ECONOMY = book('Indian Economy', 'Ramesh Singh', 'McGraw Hill', 'Economy basics, budget and schemes');
const GEOGRAPHY = book('Certificate Physical and Human Geography', 'Goh Cheng Leong', 'Oxford', 'Physical geography basics');
const ENVIRONMENT = book('Environment', 'Shankar IAS Academy', 'Shankar IAS Academy', 'Environment, ecology and climate');
const QUANT = book('Quantitative Aptitude', 'R.S. Aggarwal', 'S. Chand', 'Maths from the basics, with solved examples');
const FAST_MATHS = book('Fast Track Arithmetic', 'Rajesh Verma', 'Arihant', 'Speed practice and short methods');
const REASONING = book('A Modern Approach to Verbal & Non-Verbal Reasoning', 'R.S. Aggarwal', 'S. Chand', 'Every reasoning question type');
const ENGLISH = book('Objective General English', 'S.P. Bakshi', 'Arihant', 'Grammar rules and practice questions');
const VOCAB = book('Word Power Made Easy', 'Norman Lewis', 'Goyal', 'Vocabulary, a little every day');
const GK = book('General Knowledge', 'Lucent', 'Lucent', 'Static GK and quick revision');
const SCIENCE = book('General Science', 'Lucent', 'Lucent', 'School-level physics, chemistry and biology');
const BANKING = book('Banking Awareness', 'Arihant Experts', 'Arihant', 'Banking terms, RBI and financial news');

// One book per subject paper, same series (titles from the publisher's shop).
const pwCuetPg = (subject: string, use_for: string): PrepBook =>
  book(`CUET PG ${subject}: Concept Theory and 6 Years PYQ (2026-2021)`, 'Physics Wallah', 'Physics Wallah', use_for);

// Channels used by more than one exam.
const STUDY_IQ = channel('StudyIQ IAS', 'StudyIQEducationLtd', 'Hindi and English', 'Current affairs and general studies');
const DRISHTI_EN = channel('Drishti IAS : English', 'DrishtiIASEnglish', 'English', 'General studies and daily news analysis');
const MRUNAL = channel('Mrunal Patel', 'TheMrunalPatel', 'Hindi and English', 'Economy, budget and banking topics');
const GAGAN = channel('Gagan Pratap Maths', 'GaganPratapMaths', 'Hindi', 'Maths for SSC and railway exams');
const NEETU = channel('English by Neetu Mam', 'EnglishNeetuSingh', 'Hindi and English', 'Grammar and vocabulary');
const SSC_ADDA = channel('Adda247 SSC Exams', 'SSCAdda247', 'Hindi', 'All subjects and exam updates');
const RBE = channel('RBE Revolution By Education', 'RBERevolutionByEducation', 'Hindi', 'Maths and SSC strategy');
const BANK_ADDA = channel('Adda247 Bank Exams', 'Adda247', 'Hindi and English', 'All bank exam subjects');
const BANKING_WALLAH = channel('Banking Wallah', 'bankingwallah', 'Hindi', 'Live classes for prelims and mains');
const FEEL_FREE = channel('Feel Free to Learn', 'feelfreetolearn', 'Hindi and English', 'Quant and data interpretation');
const RAILWAY_WALLAH = channel('Railway Exams Wallah', 'railwayexamswallah', 'Hindi', 'All subjects for RRB exams');
const RBE_RAILWAY = channel('RBE Railway Exams', 'RBERailwayExams', 'Hindi', 'Railway maths, reasoning and science');
const KHAN_GS = channel('Khan GS Research Centre', 'khangsresearchcentre1685', 'Hindi', 'General studies and science');
const TELUGU_ADDA = channel('Adda247 Telugu', 'Adda247Telugu', 'Telugu', 'State exam subjects and updates');
const DEFENCE_WALLAH = channel('Defence Wallah', 'DefenceWallahPW', 'Hindi', 'Maths and general ability classes');
const SSB_CRACK = channel('SSBCrackExams', 'SSBCrackExamsYT', 'Hindi and English', 'Written exam and SSB interview');

const BANK_TOPICS = ['Quantitative aptitude and data interpretation', 'Reasoning and puzzles', 'English language', 'Banking and general awareness', 'Computer basics'];
const SSC_TOPICS = ['Quantitative aptitude', 'Reasoning', 'English', 'General awareness', 'Computer knowledge (Tier 2)'];

// Who runs the exam. State boards such as JSSC and BSSC also hold a "CGL": a different exam.
const isUpsc = (o: { text: string }) => /\bupsc\b|union public service commission/.test(o.text);
const isSsc = (o: { org: string; text: string }) =>
  (/\bssc\b/.test(o.text) || o.org.startsWith('staff selection commission')) &&
  !/jharkhand|bihar|odisha|haryana|himachal|uttar|assam|punjab|maharashtra|west bengal|rajasthan/.test(o.text);
const isRailwayBoard = (o: { text: string }) => /\brrbs?\b|railway recruitment/.test(o.text);
// IBPS also runs "RRB" (Regional Rural Bank) exams, which are different.
const isIbps = (o: { text: string }) =>
  /\bibps\b|institute of banking personnel/.test(o.text) && !/\brrbs?\b|regional rural/.test(o.text);
const isOfficer = (title: string) => /\bpos?\b|probationary officer|management trainee/.test(title);
const isTeluguPsc = (o: { text: string }) =>
  /\b(appsc|tspsc|tgpsc)\b|(andhra pradesh|telangana)( state)? public service commission/.test(o.text);

/** First match wins, so Indian Forest Service sits before Civil Services (UPSC notices can name both). */
export const PREP_GUIDES: PrepGuide[] = [
  {
    slug: 'indian-forest-service',
    exam: 'Indian Forest Service',
    matches: (o) => /indian forest service|\bifos\b/.test(o.title),
    topics: ['Prelims general studies and CSAT', 'General English and general knowledge papers', 'Two optional subjects', 'Environment and ecology', 'Interview'],
    books: [
      ENVIRONMENT,
      book('Indian Forestry: A Breakthrough Approach', 'K. Manikandan, S. Prabhu', 'Jain Brothers', 'Forestry optional, both papers'),
      POLITY,
      GEOGRAPHY,
      MODERN_HISTORY,
    ],
    channels: [
      DRISHTI_EN,
      channel('Hornbill classes for Forestry', 'hornbillforestry', 'English and Hindi', 'Forestry and botany'),
      channel('EGF Academy : UPSC and IFoS', 'EGF_Academy_UPSC_IFoS', 'English and Hindi', 'IFoS guidance and optionals'),
      MRUNAL,
    ],
    plan: [
      week(1, 4, 'Read the syllabus, choose both optionals, start polity and geography'),
      week(5, 10, 'Environment, history and economy; one CSAT practice set a week'),
      week(11, 18, 'First optional: finish the syllabus and make short notes'),
      week(19, 26, 'Second optional, with previous-year questions for both'),
      week(27, 30, 'Full prelims mocks, then revise only your mistakes'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'upsc-civil-services',
    exam: 'UPSC Civil Services',
    matches: (o) => isUpsc(o) && /civil services?\b/.test(o.title),
    topics: ['Polity, history, geography and economy', 'Environment and science', 'Current affairs', 'CSAT', 'Essay, ethics and answer writing', 'Optional subject'],
    books: [
      POLITY,
      MODERN_HISTORY,
      GEOGRAPHY,
      ECONOMY,
      ENVIRONMENT,
      book('Lexicon for Ethics, Integrity & Aptitude', 'Chronicle', 'Chronicle', 'Ethics paper (GS 4)'),
    ],
    channels: [
      DRISHTI_EN,
      MRUNAL,
      STUDY_IQ,
      channel('Sleepy Classes IAS', 'SleepyClassesIAS', 'English', 'Subject-wise classes and essays'),
      channel('Vajiram and Ravi Official', 'VajiramandRaviOfficial', 'English', 'Current affairs and strategy'),
    ],
    plan: [
      week(1, 6, 'NCERT books and polity; read one newspaper every day'),
      week(7, 14, 'Modern history, geography and economy; short notes for each chapter'),
      week(15, 20, 'Environment, science and ethics; start one written answer a day'),
      week(21, 30, 'Optional subject, plus weekly CSAT practice'),
      week(31, 36, 'Prelims mocks twice a week and revision from your notes'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ssc-cgl',
    exam: 'SSC CGL',
    matches: (o) => isSsc(o) && /\bcgle?\b|combined graduate level/.test(o.title),
    topics: SSC_TOPICS,
    books: [QUANT, REASONING, ENGLISH, GK, FAST_MATHS, VOCAB],
    channels: [GAGAN, NEETU, SSC_ADDA, RBE],
    plan: [
      week(1, 4, 'Arithmetic basics and grammar rules; 30 minutes of GK a day'),
      week(5, 8, 'Algebra, geometry and trigonometry; all reasoning types'),
      week(9, 12, 'Data interpretation, vocabulary and computer basics'),
      week(13, 16, 'Three Tier 1 mocks a week; go over every wrong answer'),
      week(17, 20, 'Tier 2 level questions and a timed mock every other day'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ssc-chsl',
    exam: 'SSC CHSL',
    matches: (o) => isSsc(o) && /\bchsle?\b|combined higher secondary/.test(o.title),
    topics: [...SSC_TOPICS, 'Typing or data entry skill test'],
    books: [
      QUANT,
      book('SSC CHSL (Tier I & II) Complete Study Guide', 'Arihant Experts', 'Arihant', 'Full syllabus with previous questions'),
      REASONING,
      ENGLISH,
      GK,
    ],
    channels: [SSC_ADDA, GAGAN, NEETU, RBE],
    plan: [
      week(1, 3, 'Arithmetic basics, grammar rules and daily GK'),
      week(4, 7, 'Advanced maths topics and all reasoning types'),
      week(8, 10, 'Previous-year questions by topic; 15 minutes of typing a day'),
      week(11, 14, 'Three timed mocks a week and revision of mistakes'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'rrb-ntpc',
    exam: 'RRB NTPC',
    matches: (o) => /\bntpc\b|non[\s-]*technical popular/.test(o.title) && isRailwayBoard(o),
    topics: ['Mathematics', 'Reasoning', 'General awareness', 'General science', 'Typing or aptitude test for some posts'],
    books: [
      QUANT,
      book('RRBs NTPC Stage 1 Study Package', 'Arihant Experts', 'Arihant', 'Full syllabus with practice sets'),
      SCIENCE,
      GK,
      REASONING,
    ],
    channels: [RAILWAY_WALLAH, RBE_RAILWAY, GAGAN, KHAN_GS],
    plan: [
      week(1, 3, 'Arithmetic basics and one science chapter a day'),
      week(4, 7, 'Reasoning types, history, geography and polity'),
      week(8, 10, 'Previous RRB papers by topic; daily current affairs'),
      week(11, 14, 'Three timed mocks a week; revise science and GK notes'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'rrb-je',
    exam: 'RRB JE',
    matches: (o) => /\bje\b|junior engineers?\b/.test(o.title) && isRailwayBoard(o),
    topics: ['Mathematics and reasoning', 'General science and awareness', 'Your engineering branch', 'Basics of computers', 'Environment and pollution control'],
    books: [
      book('RRBs Junior Engineer Stage I Study Package', 'Arihant Experts', 'Arihant', 'Full first-stage syllabus'),
      book('Civil Engineering: Conventional and Objective Type', 'R.S. Khurmi, J.K. Gupta', 'S. Chand', 'Civil branch'),
      book('Mechanical Engineering: Conventional and Objective Type', 'R.S. Khurmi, J.K. Gupta', 'S. Chand', 'Mechanical branch'),
      SCIENCE,
      QUANT,
    ],
    channels: [
      channel('Adda247 Engineers - AE JE Exams', 'EngineerAdda247', 'Hindi and English', 'All branches'),
      channel('SSC JE & RRB JE by Unacademy', 'UnacademySSCJE_RRBJE', 'Hindi and English', 'JE classes by branch'),
      channel('Ever Exam', 'EverExam', 'Hindi and English', 'Civil engineering'),
      channel('EAD Online Classes', 'eadonlineclasses', 'Hindi', 'Electrical engineering'),
    ],
    plan: [
      week(1, 4, 'Maths, reasoning and science basics for the first stage'),
      week(5, 10, 'Your branch: finish the core subjects one by one'),
      week(11, 13, 'Previous JE papers for your branch; computers and environment'),
      week(14, 16, 'Timed mocks for both stages and revision of formulas'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ibps-clerk',
    exam: 'IBPS Clerk',
    matches: (o) => isIbps(o) && /\bclerks?\b|customer service associate|\bcsa\b/.test(o.title),
    topics: BANK_TOPICS,
    books: [
      QUANT,
      book('IBPS Clerk Prelims & Mains Complete Study Guide', 'Arihant Experts', 'Arihant', 'Full syllabus with practice questions'),
      REASONING,
      ENGLISH,
      BANKING,
    ],
    channels: [BANK_ADDA, BANKING_WALLAH, FEEL_FREE],
    plan: [
      week(1, 3, 'Fast calculation, number series and grammar rules'),
      week(4, 6, 'Puzzles, seating arrangement and data interpretation'),
      week(7, 9, 'Prelims mocks every other day; daily banking news'),
      week(10, 12, 'Mains level sets, computer basics and full revision'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ibps-po',
    exam: 'IBPS PO',
    matches: (o) => isIbps(o) && isOfficer(o.title),
    topics: [...BANK_TOPICS, 'Essay and letter writing', 'Interview'],
    books: [
      QUANT,
      book('IBPS PO/MT Complete Guide for Prelims & Mains', 'Arihant Experts', 'Arihant', 'Full syllabus with solved papers'),
      REASONING,
      BANKING,
      ENGLISH,
      VOCAB,
    ],
    channels: [BANK_ADDA, BANKING_WALLAH, FEEL_FREE, MRUNAL],
    plan: [
      week(1, 4, 'Arithmetic, simplification and grammar; read one editorial a day'),
      week(5, 8, 'Puzzles and data interpretation, 5 sets of each a day'),
      week(9, 11, 'Prelims mocks every other day; fix your slowest section'),
      week(12, 16, 'Mains level sets, banking awareness and descriptive writing'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'sbi-po',
    exam: 'SBI PO',
    matches: (o) => /\bsbi\b|state bank of india/.test(o.text) && /\bpos?\b|probationary officer/.test(o.title),
    topics: [...BANK_TOPICS, 'Descriptive English', 'Group exercise and interview'],
    books: [
      QUANT,
      book('SBI PO Phase I Study Package', 'Arihant Experts', 'Arihant', 'Prelims syllabus with practice questions'),
      book('SBI PO Prelims & Mains Solved Papers', 'Arihant Experts', 'Arihant', 'Previous-year papers'),
      REASONING,
      BANKING,
      ENGLISH,
    ],
    channels: [BANK_ADDA, BANKING_WALLAH, FEEL_FREE, MRUNAL],
    plan: [
      week(1, 4, 'Arithmetic, simplification and grammar; read one editorial a day'),
      week(5, 8, 'Harder puzzles and data interpretation every day'),
      week(9, 11, 'Prelims mocks every other day; work through solved papers'),
      week(12, 16, 'Mains level sets, banking awareness and descriptive English'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'rbi-grade-b',
    exam: 'RBI Grade B',
    matches: (o) => /\brbi\b|reserve bank of india/.test(o.text) && /grade\W*b\b/.test(o.title),
    topics: ['Phase 1: general awareness, English, quant and reasoning', 'Economic and social issues', 'Finance and management', 'Descriptive English', 'Interview'],
    books: [
      ECONOMY,
      book('Indian Economy: Performance and Policies', 'Uma Kapila', 'Academic Foundation', 'Economic and social issues'),
      book('Management', 'Stephen P. Robbins, Mary Coulter', 'Pearson', 'Management part of phase 2'),
      book('Introductory Macroeconomics (Class 12)', 'NCERT', 'NCERT', 'Economics basics'),
      BANKING,
      QUANT,
    ],
    channels: [
      channel('EduTap', 'edutap', 'English and Hindi', 'Phase 2 subjects'),
      channel('Anuj Jindal', 'AnujJindal', 'English and Hindi', 'Strategy, economy and finance'),
      channel('Target RBI by ixamBee', 'targetrbi', 'English and Hindi', 'Regulatory body exams'),
      MRUNAL,
    ],
    plan: [
      week(1, 4, 'Economics basics and phase 1 quant and reasoning'),
      week(5, 10, 'Economic and social issues; note key data from RBI and budget reports'),
      week(11, 16, 'Finance and management, one topic a day'),
      week(17, 20, 'Phase 1 mocks and six months of current affairs'),
      week(21, 24, 'Typed answers for phase 2 and descriptive English'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'state-psc-groups',
    exam: 'APPSC / TGPSC Groups',
    matches: (o) => isTeluguPsc(o) && /\bgroup\W*(iv|i{1,3}|[1-4])\b/.test(o.title),
    topics: ['Indian and state history', 'Polity and governance', 'Economy of India and your state', 'Geography', 'Mental ability', 'Current affairs'],
    books: [
      POLITY,
      book('Know Your State Telangana', 'Arihant Experts', 'Arihant', 'Telangana GK (for TGPSC)'),
      ECONOMY,
      MODERN_HISTORY,
      GK,
      REASONING,
    ],
    channels: [
      channel('Praveen Sir Classes', 'praveensir', 'Telugu', 'General studies for state exams'),
      TELUGU_ADDA,
      channel('Vishnu IAS Academy', 'TgpscAppscUpscVISHNUIAS', 'Telugu', 'TGPSC and APPSC Groups'),
      channel('Raghu Ram Sir', 'RaghuRamSir', 'Telugu', 'Competitive exam subjects'),
    ],
    plan: [
      week(1, 5, 'Polity and Indian history; read state news daily'),
      week(6, 10, 'State history, culture and geography'),
      week(11, 14, 'Economy of India and your state; mental ability practice'),
      week(15, 18, 'Previous Group papers by subject'),
      week(19, 22, 'Two full mocks a week and revision'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'nda',
    exam: 'NDA',
    matches: (o) => isUpsc(o) && /\bnda\b|national defence academy/.test(o.title),
    topics: ['Mathematics (class 11 and 12)', 'English', 'Physics, chemistry and general science', 'History, geography and current events', 'SSB interview'],
    books: [
      book('Pathfinder NDA/NA Entrance Exam', 'Arihant Experts', 'Arihant', 'Full syllabus for both papers'),
      book('Mathematics for NDA/NA', 'R.S. Aggarwal', 'S. Chand', 'Maths paper'),
      ENGLISH,
      SCIENCE,
      GK,
    ],
    channels: [
      DEFENCE_WALLAH,
      channel('Major Kalshi Classes', 'major_kalshi_classes', 'Hindi', 'NDA and other defence exams'),
      channel('Centurion Defence Academy', 'CenturionDefenceAcademy', 'Hindi and English', 'NDA classes and SSB'),
      SSB_CRACK,
    ],
    plan: [
      week(1, 5, 'Algebra, trigonometry and grammar; start daily running'),
      week(6, 10, 'Calculus, vectors, physics and chemistry basics'),
      week(11, 14, 'History, geography, statistics and probability'),
      week(15, 18, 'Previous papers, full mocks and SSB basics'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'cds',
    exam: 'CDS',
    matches: (o) => isUpsc(o) && /\bcds\b|combined defence services/.test(o.title),
    topics: ['English', 'General knowledge', 'Elementary mathematics (not for OTA)', 'SSB interview'],
    books: [
      book('Pathfinder CDS Entrance Examination', 'Arihant Experts', 'Arihant', 'Full syllabus for all papers'),
      book('Mathematics for CDS Entrance Examination', 'R.S. Aggarwal', 'S. Chand', 'Maths paper'),
      ENGLISH,
      GK,
      POLITY,
    ],
    channels: [
      SSB_CRACK,
      channel('MKC CDS, CAPF, AFCAT Classes', 'MKCCDSCAPFAFCATClasses', 'Hindi', 'CDS and AFCAT subjects'),
      channel('Centurion Defence Academy', 'CenturionDefenceAcademy', 'Hindi and English', 'CDS classes and SSB'),
      DEFENCE_WALLAH,
    ],
    plan: [
      week(1, 4, 'Grammar, arithmetic and polity; start daily running'),
      week(5, 8, 'History, geography, geometry and trigonometry'),
      week(9, 12, 'Science, defence news and previous papers'),
      week(13, 16, 'Two full mocks a week and SSB basics'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'army-agniveer',
    exam: 'Indian Army Agniveer',
    matches: (o) => /agniveer/.test(o.title) && /\barmy\b/.test(o.text),
    topics: ['General knowledge', 'General science', 'Mathematics', 'Reasoning', 'Physical fitness test'],
    books: [
      book('Indian Army Agniveer GD & Tradesman', 'Maj. R.D. Ahluwalia', 'Arihant', 'Full syllabus with practice'),
      SCIENCE,
      GK,
      FAST_MATHS,
    ],
    channels: [
      channel('MKC Army GD Classes', 'mkcarmygdclasses', 'Hindi', 'Army written exam subjects'),
      channel('Rojgar with Ankit Defence', 'RojgarwithAnkitDefence', 'Hindi', 'Defence recruitment exams'),
      KHAN_GS,
    ],
    plan: [
      week(1, 3, 'Arithmetic basics and science; run every morning'),
      week(4, 6, 'GK, reasoning and more maths; build up to 1.6 km timed runs'),
      week(7, 9, 'Practice sets every other day; pull-ups and balance work'),
      week(10, 12, 'Full mocks, revision and document check'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'police-sub-inspector',
    exam: 'Police Sub-Inspector',
    // Technical and support SI posts (motor mechanic, overseer, steno...) have their own syllabus.
    // State selection boards may not say "police"; a joint SI + Platoon Commander notice is a police one.
    matches: (o) =>
      /\bsub[\s-]*inspectors?\b|\bsis?\b/.test(o.title) &&
      /\bpolice\b|\bplatoon commanders?\b/.test(o.text) &&
      !/assistant sub|border police|overseer|motor|mechanic|engineer|steno|nurs|pharmac|radiograph|translator|finger|technical|communication/.test(o.text),
    topics: ['Arithmetic and reasoning', 'General studies', 'English and regional language', 'Current affairs', 'Physical measurement and fitness tests'],
    books: [QUANT, REASONING, GK, POLITY, ENGLISH],
    channels: [
      channel('Shine India Police Academy', 'SHINEINDIAPOLICEACADEMY', 'Telugu', 'AP and Telangana police exams'),
      TELUGU_ADDA,
      GAGAN,
      KHAN_GS,
    ],
    plan: [
      week(1, 4, 'Arithmetic basics and reasoning; run three times a week'),
      week(5, 8, 'Polity, history and geography; language papers'),
      week(9, 12, 'Previous papers, daily current affairs and event practice'),
      week(13, 16, 'Two full mocks a week and revision'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ctet',
    exam: 'CTET',
    matches: (o) => /\bctet\b|central teacher eligibility/.test(o.title),
    topics: ['Child development and pedagogy', 'Language 1 and language 2', 'Mathematics and EVS (Paper 1)', 'Maths and science, or social studies (Paper 2)'],
    books: [
      book('CTET & TETs Child Development & Pedagogy', 'Arihant Experts', 'Arihant', 'Pedagogy for both papers'),
      book('CTET Child Development & Pedagogy', 'Himanshi Singh', 'Kiran', 'Pedagogy theory and practice'),
      book('CTET & TETs Environmental Studies & Pedagogy (Class 1–5)', 'Arihant Experts', 'Arihant', 'EVS in Paper 1'),
    ],
    channels: [
      channel("Let's LEARN", 'LetsLEARN2016', 'Hindi and English', 'Child development and pedagogy'),
      channel('Adda247 Teaching Exams', 'TeachersAdda247', 'Hindi', 'All CTET subjects'),
    ],
    plan: [
      week(1, 3, 'Child development theories and learning'),
      week(4, 6, 'Your content subjects from NCERT books, with their pedagogy'),
      week(7, 8, 'Both languages: comprehension and pedagogy'),
      week(9, 10, 'Previous papers under time and revision'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'ugc-net',
    exam: 'UGC NET',
    // CSIR-UGC NET is the separate science exam.
    matches: (o) => /\bugc\W*net\b/.test(o.title) && !/\bcsir\b/.test(o.text),
    topics: ['Teaching and research aptitude', 'Reasoning and data interpretation', 'ICT, environment and higher education', 'Your subject (Paper 2)'],
    books: [
      book('Teaching and Research Aptitude (Paper 1)', 'K.V.S. Madaan', 'Pearson', 'Full Paper 1 syllabus'),
      book("NTA UGC NET Previous Years' Solved Papers (Paper 1)", 'K.V.S. Madaan', 'Pearson', 'Previous-year practice'),
      book('NTA UGC NET/JRF/SET Paper 1', 'Arihant Experts', 'Arihant', 'Unit-wise practice questions'),
    ],
    channels: [
      channel('Nav classes', 'Navclasses', 'Hindi and English', 'Paper 1 by unit'),
      channel('Kumar Bharat - UGC-NET', 'KumarBharat', 'Hindi and English', 'Paper 1 concepts'),
    ],
    plan: [
      week(1, 3, 'Teaching aptitude, research aptitude and communication'),
      week(4, 6, 'Reasoning, data interpretation, ICT and environment'),
      week(7, 12, 'Paper 2: your subject, unit by unit'),
      week(13, 15, 'Previous papers for both papers, then revision'),
    ],
    checked_on: CHECKED,
  },
  {
    slug: 'cuet-pg',
    exam: 'CUET (PG)',
    matches: (o) =>
      /\bcuet\b|common university entrance test/.test(o.title) &&
      /\bpg\b|post\W*graduate/.test(o.title) &&
      !/\bug\b|under\W*graduate/.test(o.title),
    // One paper per subject, so most books and channels here are for one subject each: `use_for` says which.
    topics: [
      'Your own subject: each paper has 75 questions in 90 minutes',
      'MBA and LL.B. papers: maths, reasoning and language',
      'LL.B. and B.Ed. papers: general knowledge',
      'Accuracy: 4 marks for a right answer, 1 mark cut for a wrong one',
    ],
    books: [
      pwCuetPg('General MBA', 'MBA paper: theory and previous papers'),
      QUANT,
      REASONING,
      pwCuetPg('Commerce', 'M.Com paper: theory and previous papers'),
      pwCuetPg('Economics', 'Economics paper: theory and previous papers'),
      pwCuetPg('Political Science', 'Political science paper: theory and previous papers'),
      pwCuetPg('History', 'History paper: theory and previous papers'),
      pwCuetPg('Computer Science', 'MCA and computer science paper: theory and previous papers'),
    ],
    channels: [
      channel('CUET PG Wallah', 'cuetpgwallah', 'Hindi and English', 'Economics, history, geography, English, B.Ed. and MCA'),
      channel('CUET PG Study Capital', 'StudyCapital', 'Hindi', 'MBA, LL.B., B.Ed., MCA, psychology and M.Sc. papers'),
      channel('PW IIT JAM & CUET PG', 'pwiit-jam', 'Hindi and English', 'Physics, chemistry, maths and biotechnology'),
      channel('Gate Smashers', 'GateSmashers', 'Hindi and English', 'Computer science topics for MCA'),
    ],
    // Nine weeks: forms open in late December and the 2027 exam starts on 2 March.
    plan: [
      week(1, 1, 'Download the NTA syllabus for each paper you chose; solve one previous paper to find weak topics'),
      week(2, 4, 'First half of your subject, with previous questions after every chapter'),
      week(5, 6, 'Second half of your subject; MBA and LL.B. students practise maths and reasoning daily'),
      week(7, 8, 'A full 90-minute paper every other day; note and redo every mistake'),
      week(9, 9, 'Revise short notes and mistakes; practise skipping questions you are unsure of'),
    ],
    checked_on: CHECKED,
  },
];

/** The checked guide for this job or exam, or null. Better to show nothing than the wrong exam's books. */
export function prepGuideFor(o: { type: string; title: string; organization: string }): PrepGuide | null {
  if (o.type !== 'govt_job' && o.type !== 'exam') return null;
  const title = o.title.toLowerCase();
  const org = o.organization.toLowerCase();
  const input = { title, org, text: `${title} ${org}` };
  return PREP_GUIDES.find((g) => g.matches(input)) ?? null;
}

/** What one person may see. Locked items are left out here, not hidden in the page. */
export function toPrepareGuide(g: PrepGuide, plus: boolean): PrepareGuide {
  const [freeBook, ...books] = g.books;
  const [freeChannel, ...channels] = g.channels;
  return {
    exam: g.exam,
    topics: g.topics,
    book: freeBook ?? null,
    channel: freeChannel ?? null,
    checked_on: g.checked_on,
    plus,
    locked: { books: books.length, channels: channels.length, plan_weeks: g.plan.at(-1)?.to ?? 0 },
    more: plus ? { books, channels, plan: g.plan } : null,
  };
}
