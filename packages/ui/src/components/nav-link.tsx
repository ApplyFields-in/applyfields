'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '../cn';

/** Sidebar link that highlights itself when its page (or a sub-page) is open. */
export function NavLink({
  href,
  label,
  icon,
  exact = false,
  badge,
}: {
  href: string;
  label: string;
  icon: ReactNode;
  exact?: boolean;
  badge?: ReactNode;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs transition-colors',
        active ? 'bg-[#E5E5E5] font-semibold text-zinc-900' : 'font-medium text-zinc-600 hover:bg-[#ECECEC] hover:text-zinc-900',
      )}
    >
      <span className={cn('grid size-4 place-items-center [&>svg]:size-4', active ? 'text-zinc-900' : 'text-zinc-500 group-hover:text-zinc-900')}>
        {icon}
      </span>
      <span className="flex-1 truncate">{label}</span>
      {badge}
    </Link>
  );
}
