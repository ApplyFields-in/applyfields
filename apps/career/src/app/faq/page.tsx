import type { Metadata } from 'next';
import { FaqPage, type FaqGroup } from '@applyfields/ui';
import { MAIN_WEB_URL } from '@/lib/urls';

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'How to use ApplyFields Career: choosing a career, roadmaps, colleges, courses and Ask AI.',
  alternates: { canonical: '/faq' },
};

const GROUPS: FaqGroup[] = [
  {
    title: 'Getting started',
    items: [
      {
        q: 'How does ApplyFields Career work?',
        a: 'It shows what a career is like and the steps to get there.',
        steps: [
          'Choose where you are now: in school, in college or working',
          'Explore careers and open one you like',
          'Follow its roadmap, one step at a time',
          'Look at the courses, colleges and skills it needs',
          'Open the linked exams, scholarships and jobs when you are ready',
        ],
      },
      {
        q: 'I don’t know which career to choose. Where do I start?',
        a: 'Start with Explore Careers and open two or three that sound interesting. Read what the work is like, then compare what you have to study. You don’t have to decide today.',
      },
      {
        q: 'Who is it for?',
        a: 'Students in Class 9 to 12, college students in any degree, and people who are working and want to change or grow.',
      },
      {
        q: 'Does it cost anything?',
        a: 'No. Careers, roadmaps, courses, colleges and skills are free to read.',
      },
      {
        q: 'Do I need an account?',
        a: 'Not to read. Sign in to save a roadmap and tick off the steps you finish. It is the same account as ApplyFields.',
      },
    ],
  },
  {
    title: 'Roadmaps, colleges and salaries',
    items: [
      {
        q: 'What is a roadmap?',
        a: 'A list of steps from where you are now to your first job: what to study, which exams to write and which skills to learn.',
      },
      {
        q: 'Are the salaries exact?',
        a: 'No. They are a general idea. Real pay depends on the employer, the city and your experience.',
      },
      {
        q: 'Should I trust the college details?',
        a: 'Use them to make a shortlist. Fees, seats and cut-offs change every year, so check the college’s own website before you decide. If we don’t have a detail, we leave it out.',
      },
      {
        q: 'Can I apply to a college here?',
        a: 'No. You apply on the college’s or the counselling authority’s own website.',
      },
    ],
  },
  {
    title: 'Ask AI',
    items: [
      {
        q: 'What can I ask?',
        a: 'Anything about careers, subjects, exams and courses. Tap the robot at the bottom right of any page.',
      },
      {
        q: 'Can it be wrong?',
        a: 'Yes. It is a helper, not a counsellor. Check important things, such as dates and eligibility, on the official website, and talk to a teacher or your family before a big decision.',
      },
    ],
  },
];

export default function Page() {
  return (
    <div className="px-4 pt-8 sm:px-6 sm:pt-20">
      <FaqPage
        intro="Short answers about choosing a career and using roadmaps, colleges and Ask AI."
        groups={GROUPS}
        about={{
          q: 'About ApplyFields Career',
          a: 'Many students pick a course first and find out about the career later. ApplyFields Career turns that around: see the work, the steps and the cost of getting there, and then choose.',
        }}
        contact={
          <>
            Didn’t find your answer? <a href="#ask">Ask AI</a>, or <a href={`${MAIN_WEB_URL}/help`}>write to us on the Help page</a>.
          </>
        }
      />
    </div>
  );
}
