/**
 * "Find my career": the student picks what they enjoy, in plain words, and we rank the careers
 * that fit. Pure logic (no React, no network) so quiz.check.ts can run it under plain node.
 *
 * ponytail: heuristic, a hand-made map from interest to career slug. Careers added later only show up
 * once someone adds their slug here; move the map into the careers table (an `interests` column) when
 * the list outgrows this file.
 */

export type Stage = 'class_9_10' | 'class_11_12';

export const STAGES: { value: Stage; label: string; hint: string }[] = [
  { value: 'class_9_10', label: 'Class 9 or 10', hint: 'You will pick a stream soon' },
  { value: 'class_11_12', label: 'Class 11 or 12', hint: 'You already have a stream' },
];

export interface Interest {
  id: string;
  label: string;
  /** Ionicons glyph name */
  icon: string;
  careers: string[];
}

/** Ordered: within each list the most typical career comes first (used to break ties). */
export const INTERESTS: Interest[] = [
  {
    id: 'computers',
    label: 'Computers and apps',
    icon: 'laptop-outline',
    careers: ['software-engineer', 'mobile-app-developer', 'full-stack-developer', 'frontend-developer', 'backend-developer', 'cybersecurity-analyst', 'cloud-engineer', 'devops-engineer', 'blockchain-developer'],
  },
  {
    id: 'ai',
    label: 'AI and robots',
    icon: 'hardware-chip-outline',
    careers: ['ai-ml-engineer', 'generative-ai-engineer', 'robotics-engineer', 'data-scientist'],
  },
  {
    id: 'maths',
    label: 'Maths and puzzles',
    icon: 'calculator-outline',
    careers: ['data-scientist', 'data-analyst', 'ai-ml-engineer', 'chartered-accountant-ca', 'financial-analyst', 'cost-management-accountant-cma'],
  },
  {
    id: 'machines',
    label: 'Building and fixing things',
    icon: 'construct-outline',
    careers: ['mechanical-engineer', 'civil-engineer', 'electrical-engineer', 'robotics-engineer', 'electronics-communication-engineer', 'embedded-systems-engineer'],
  },
  {
    id: 'helping',
    label: 'Helping people get better',
    icon: 'medkit-outline',
    careers: ['medical-doctor-mbbs', 'nursing-officer', 'dentist-bds', 'physiotherapist', 'pharmacist-bpharm-dpharm', 'public-health-professional'],
  },
  {
    id: 'biology',
    label: 'Biology and science labs',
    icon: 'flask-outline',
    careers: ['medical-laboratory-technologist', 'biomedical-engineer', 'pharmacist-bpharm-dpharm', 'medical-doctor-mbbs', 'veterinary-doctor'],
  },
  {
    id: 'animals',
    label: 'Animals',
    icon: 'paw-outline',
    careers: ['veterinary-doctor'],
  },
  {
    id: 'design',
    label: 'Drawing and design',
    icon: 'color-palette-outline',
    careers: ['ui-ux-designer', 'frontend-developer', 'civil-engineer'],
  },
  {
    id: 'money',
    label: 'Money and business',
    icon: 'cash-outline',
    careers: ['chartered-accountant-ca', 'financial-analyst', 'investment-banker', 'business-analyst', 'company-secretary-cs', 'cost-management-accountant-cma'],
  },
  {
    id: 'people',
    label: 'Talking and solving people problems',
    icon: 'chatbubbles-outline',
    careers: ['business-analyst', 'civil-services-officer', 'public-health-professional', 'company-secretary-cs'],
  },
  {
    id: 'country',
    label: 'Serving the country',
    icon: 'flag-outline',
    careers: ['civil-services-officer', 'public-health-professional'],
  },
  {
    id: 'flying',
    label: 'Flying and travel',
    icon: 'airplane-outline',
    careers: ['commercial-pilot'],
  },
];

/** Which Class 11 stream a field usually needs. "Usually": some careers in a field take any stream. */
export const STREAM_HINT: Record<string, string> = {
  'tech-software': 'Usually Science with Maths (MPC)',
  'medicine-healthcare': 'Usually Science with Biology (BiPC)',
  'commerce-finance-business': 'Commerce is common, but any stream can work',
  'civil-services': 'Any stream, then a degree',
  'aviation-aerospace': 'Science with Physics and Maths',
};

export interface Match {
  slug: string;
  /** labels of the picked interests that point to this career, for "Because you like …" */
  because: string[];
}

/**
 * Rank careers for the picked interests. More matching interests = higher; ties keep the order the
 * careers first appear in the picked lists. Only slugs in `available` (the live career list) are
 * returned, so a career that was unpublished never shows up.
 */
export function rankCareers(picked: string[], available: Iterable<string>, limit = 6): Match[] {
  const live = new Set(available);
  const found = new Map<string, Match>();
  for (const interest of INTERESTS) {
    if (!picked.includes(interest.id)) continue;
    for (const slug of interest.careers) {
      if (!live.has(slug)) continue;
      const m = found.get(slug) ?? { slug, because: [] };
      m.because.push(interest.label);
      found.set(slug, m);
    }
  }
  // Array.prototype.sort is stable, so equal scores keep first-seen order.
  return [...found.values()].sort((a, b) => b.because.length - a.because.length).slice(0, limit);
}

/** "Because you like Maths and puzzles and Money and business" */
export function becauseText(because: string[]): string {
  const words = because.map((b) => b.toLowerCase());
  const list = words.length <= 1 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words.at(-1)}`;
  return `Because you like ${list}`;
}
