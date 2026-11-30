import type { Metadata } from 'next';

// The page is a client component, so its title and description live here.
export const metadata: Metadata = {
  title: 'Create Your Account',
  description: 'Create a free ApplyFields account to save jobs, exams and scholarships and get deadline reminders.',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
