import type { SkillGuide } from './skill-guides-types';
import { CORE_SKILL_GUIDES } from './skill-guides-core';
import { DEV_SKILL_GUIDES } from './skill-guides-dev';
import { INFRA_SKILL_GUIDES } from './skill-guides-infra';
import { AI_AND_DEV_SKILL_GUIDES } from './skill-guides-ai';
import { EXAM_AND_CAREER_GUIDES } from './skill-guides-exams';

export * from './skill-guides-types';

/** All 43 interactive W3Schools/GeeksforGeeks-style study & career prep guides. */
export const SKILL_GUIDES: SkillGuide[] = [
  ...CORE_SKILL_GUIDES,
  ...DEV_SKILL_GUIDES,
  ...INFRA_SKILL_GUIDES,
  ...AI_AND_DEV_SKILL_GUIDES,
  ...EXAM_AND_CAREER_GUIDES,
];

const GUIDE_BY_SLUG = new Map(SKILL_GUIDES.map((g) => [g.slug.toLowerCase(), g]));

const SKILL_ALIAS_TO_SLUG: Record<string, string> = {
  dsa: 'dsa',
  'data structures': 'dsa',
  'data structures & algorithms': 'dsa',
  'data structures and algorithms': 'dsa',
  sql: 'sql',
  'sql & relational databases': 'sql',
  'relational databases': 'sql',
  python: 'python',
  'python programming': 'python',
  oops: 'oops',
  oop: 'oops',
  'object-oriented programming': 'oops',
  'object oriented programming': 'oops',
  'object-oriented programming (oop)': 'oops',
  java: 'java',
  'java programming': 'java',
  os: 'os',
  'operating systems': 'os',
  'operating system': 'os',
  cn: 'cn',
  'computer networks': 'cn',
  'computer networking': 'cn',
  dbms: 'dbms',
  'database management systems': 'dbms',
  'database management system': 'dbms',
  c: 'c',
  'c programming': 'c',
  cpp: 'cpp',
  'c++': 'cpp',
  'c++ programming': 'cpp',
  'web development': 'web-development',
  'web-development': 'web-development',
  'full stack': 'web-development',
  'software engineering': 'software-engineering',
  'software-engineering': 'software-engineering',
  'computer architecture': 'computer-architecture',
  'computer-architecture': 'computer-architecture',
  'computer organization': 'computer-architecture',
  'cloud computing': 'cloud-computing',
  'cloud-computing': 'cloud-computing',
  cybersecurity: 'cybersecurity',
  'cyber security': 'cybersecurity',
  'artificial intelligence': 'artificial-intelligence',
  'artificial-intelligence': 'artificial-intelligence',
  ai: 'artificial-intelligence',
  'machine learning': 'machine-learning',
  'machine-learning': 'machine-learning',
  'deep learning': 'deep-learning',
  'deep-learning': 'deep-learning',
  'neural networks': 'deep-learning',
  'data science': 'data-science',
  'data-science': 'data-science',
  'generative ai': 'generative-ai-llms',
  'generative-ai-llms': 'generative-ai-llms',
  llm: 'generative-ai-llms',
  llms: 'generative-ai-llms',
  'large language models': 'generative-ai-llms',
  'ai agents': 'ai-agents-automation',
  'ai-agents-automation': 'ai-agents-automation',
  rag: 'rag-ai-infrastructure',
  'retrieval augmented generation': 'rag-ai-infrastructure',
  'rag-ai-infrastructure': 'rag-ai-infrastructure',
  'computer vision': 'computer-vision',
  'computer-vision': 'computer-vision',
  'mobile development': 'mobile-development',
  'mobile-development': 'mobile-development',
  'desktop development': 'desktop-development',
  'desktop-development': 'desktop-development',
  '3d web': '3d-interactive-web-development',
  '3d & interactive web development': '3d-interactive-web-development',
  '3d-interactive-web-development': '3d-interactive-web-development',
  'three.js': '3d-interactive-web-development',
  webgl: '3d-interactive-web-development',
  devops: 'devops-infrastructure',
  'devops & infrastructure': 'devops-infrastructure',
  'devops-infrastructure': 'devops-infrastructure',
  docker: 'devops-infrastructure',
  kubernetes: 'devops-infrastructure',
  'tools & technologies': 'tools-technologies',
  'tools-technologies': 'tools-technologies',
  git: 'tools-technologies',
  'html/css': 'web-development',
  'html & css': 'web-development',
  'networking foundations': 'cn',
  'aws / azure / gcp': 'cloud-computing',
  upsc: 'upsc-civil-services',
  'upsc civil services': 'upsc-civil-services',
  ifos: 'indian-forest-service',
  'indian forest service': 'indian-forest-service',
  'ssc cgl': 'ssc-cgl',
  'ssc chsl': 'ssc-chsl',
  'rrb ntpc': 'rrb-ntpc',
  'rrb je': 'rrb-je',
  'ibps po': 'ibps-po',
  'sbi po': 'sbi-po',
  'ibps clerk': 'ibps-clerk',
  'rbi grade b': 'rbi-grade-b',
  appsc: 'state-psc-officer',
  tspsc: 'state-psc-officer',
  'state psc': 'state-psc-officer',
  nda: 'defence-officer-nda-cds',
  cds: 'defence-officer-nda-cds',
  agniveer: 'army-agniveer',
  'sub-inspector': 'police-sub-inspector',
  ctet: 'teaching-lecturer',
  'ugc net': 'teaching-lecturer',
};

export function getSkillGuide(slug: string): SkillGuide | undefined {
  return GUIDE_BY_SLUG.get(slug.toLowerCase());
}

/** Matches a roadmap step title or skill badge text to its `/career/skills/<slug>` route. */
export function findSkillGuideSlug(text: string): string | null {
  const lower = text.trim().toLowerCase();
  if (!lower) return null;
  if (GUIDE_BY_SLUG.has(lower)) return lower;
  if (SKILL_ALIAS_TO_SLUG[lower]) return SKILL_ALIAS_TO_SLUG[lower];

  // Match longer alias substrings first so "c++" matches before "c", "sql" before partial words
  const aliases = Object.keys(SKILL_ALIAS_TO_SLUG).sort((a, b) => b.length - a.length);
  for (const alias of aliases) {
    if (alias.length <= 4) {
      // Short tokens like "c", "ai", "os", "cn", "git", "rag", "llm" require word boundaries
      const escaped = alias.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`(^|\\b)${escaped}(\\b|$)`, 'i').test(lower)) {
        return SKILL_ALIAS_TO_SLUG[alias];
      }
    } else if (lower.includes(alias)) {
      return SKILL_ALIAS_TO_SLUG[alias];
    }
  }
  return null;
}
