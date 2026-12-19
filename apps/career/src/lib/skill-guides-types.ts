export type SkillDemand = 'Crucial' | 'High Growth' | 'Foundational';
export type SkillKind = 'technical' | 'soft' | 'domain' | 'language' | 'career';
export type TopicDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';

export interface SkillGuideTypeGroup {
  name: string;
  description: string;
  items: string[];
}

export interface SkillGuideCodeExample {
  title: string;
  language: string;
  code: string;
  output: string;
}

export interface SkillGuidePracticeQuestion {
  q: string;
  a: string;
}

export interface SkillGuideTopic {
  slug: string;
  title: string;
  difficulty: TopicDifficulty;
  estimated_hours: number;
  explanation: string;
  key_points: string[];
  code_example: SkillGuideCodeExample;
  complexity_or_syntax: string;
  practice_questions: SkillGuidePracticeQuestion[];
}

export interface SkillGuideResource {
  type: string;
  title: string;
  url: string;
  is_free: boolean;
}

export interface SkillGuide {
  slug: string;
  name: string;
  kind: SkillKind;
  domain: string;
  demand: SkillDemand;
  short_description: string;
  importance: {
    summary: string;
    where_used: string[];
  };
  types: SkillGuideTypeGroup[];
  topics: SkillGuideTopic[];
  linked_career_slugs: string[];
  resources: SkillGuideResource[];
}
