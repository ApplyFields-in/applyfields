import { redirect } from 'next/navigation';

// The old scanner was a demo that always said "100% Passed". Hidden until a real one is built.
export default function ScannerPage() {
  redirect('/counter');
}
