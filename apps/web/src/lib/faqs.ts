import type { FaqGroup } from '@applyfields/ui';

/** Shown on /faq and, searchable, on /help. Only what the site really does today. */
export const FAQS: FaqGroup[] = [
  {
    title: 'Using ApplyFields',
    items: [
      {
        q: 'How does ApplyFields work?',
        a: 'We collect government jobs, exams, scholarships and admissions in one place and link each one to its official notice.',
        steps: [
          'Search, or open Apply to browse by type',
          'Check the last date, fees and who can apply',
          'Run the eligibility check to see what fits you',
          'Save it, so we can remind you before it closes',
          'Apply on the official website using the link on the page',
        ],
      },
      {
        q: 'Is ApplyFields a government website?',
        a: 'No. ApplyFields is an independent guide. We do not run exams, issue admit cards or select candidates. You always apply on the official website.',
      },
      {
        q: 'Do I have to pay to use it?',
        a: 'No. Searching, checking eligibility, saving and reminders are free. Application fees are paid on the official website, not to us.',
      },
      {
        q: 'Do I need an account?',
        a: 'Not to search or read. Sign in to save listings, get reminders, keep documents and track your applications.',
      },
      {
        q: 'Can I use it on my phone?',
        a: 'Yes. Open the website in your phone’s browser, sign in, and allow notifications if you want reminders.',
      },
    ],
  },
  {
    title: 'Jobs, exams and eligibility',
    items: [
      {
        q: 'Where do your listings come from?',
        a: 'From notices on official websites. Each listing is reviewed before it is published, and its page links to the official source. Please read the official notice before you apply, because dates and rules can change.',
      },
      {
        q: 'How does the eligibility check work?',
        a: 'It compares your age, qualification, category and state with the rules in the notice, including age relaxation. Treat it as a guide: the official notice has the final word.',
      },
      {
        q: 'Can you apply for me?',
        a: 'We do not submit forms for you. If you want help, book a slot at a centre near you on ApplyFields Services.',
      },
      {
        q: 'Something on a page is wrong. What should I do?',
        a: 'Use “Report incorrect info” on the Help page and tell us which listing it is. We check it against the official notice.',
      },
    ],
  },
  {
    title: 'Reminders and applications',
    items: [
      {
        q: 'When will you remind me?',
        a: 'For a saved listing: 7 days, 3 days and 1 day before the last date, unless you change this in Settings. Reminders go out between 8 am and 9 pm.',
      },
      {
        q: 'Why am I not getting notifications?',
        a: 'Allow notifications for ApplyFields in your browser or phone settings, then check that alerts are on in Settings → Notifications. Each browser or phone has to be allowed once.',
      },
      {
        q: 'Does “My applications” update by itself?',
        a: 'No. You move each application to its next stage yourself. Official websites do not share your application status with us.',
      },
    ],
  },
  {
    title: 'Documents and safety',
    items: [
      {
        q: 'Which files can I upload?',
        a: 'PDF, JPG and PNG, up to 10 MB each.',
      },
      {
        q: 'Are my documents stored safely?',
        a: 'Yes. Files are encrypted before they are stored. Only you can open them, unless you share one with a centre for a booking. That access ends 7 days after your slot, and you can stop it sooner.',
      },
      {
        q: 'When are my documents deleted?',
        a: 'When you delete them. They stay in My documents until then, so you can use them again.',
      },
      {
        q: 'Someone asked me for money to get a job. Is it real?',
        a: 'No. ApplyFields never charges for a job, exam or selection, and never asks for your password, OTP or UPI PIN by phone or message. Do not pay. Call the cyber-crime helpline 1930 and tell us.',
      },
    ],
  },
];
