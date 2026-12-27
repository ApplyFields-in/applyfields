/**
 * Role-based tabs. Each tab exists only for roles the API would let through (TABS in lib/staff.ts mirrors
 * the @Roles on the endpoints it calls): admin → everything · reviewer/content_editor → Pulse, Review ·
 * support → Pulse, KYC. The API still checks every call; this only keeps 403 screens out of the bar.
 */
import type { Ionicons } from '@expo/vector-icons';

import { CapsuleTabs } from '@/components/capsule-tabs';
import type { TabMenuItem, TabMenus } from '@/components/tab-motion';
import { useSession } from '@/lib/session';
import { ESCALATION_ROLES, GUIDE_LIST_ROLES, TABS, USER_LIST_ROLES, canUse, tabsForRoles, type TabName } from '@/lib/staff';

const ICON: Record<TabName, keyof typeof Ionicons.glyphMap> = {
  pulse: 'pulse-outline',
  kyc: 'shield-checkmark-outline',
  queue: 'document-text-outline',
  broadcast: 'megaphone-outline',
  account: 'person-circle-outline',
};

export default function DeskTabs() {
  const { staff } = useSession();
  const roles = staff?.roles ?? [];
  const allowed = tabsForRoles(roles);
  // Press and hold a tab: the support desks, only for roles their screens let in.
  const desks: TabMenuItem[] = [
    ...(canUse(roles, ESCALATION_ROLES) ? [{ label: 'Escalations', icon: 'alert-circle-outline', href: '/escalations' } as const] : []),
    ...(canUse(roles, GUIDE_LIST_ROLES) ? [{ label: 'Service guides', icon: 'book-outline', href: '/guides' } as const] : []),
    ...(canUse(roles, USER_LIST_ROLES) ? [{ label: 'Users', icon: 'people-outline', href: '/users' } as const] : []),
  ];
  const menus: TabMenus = {
    pulse: { title: 'Pulse', items: desks },
    kyc: { title: 'KYC', items: desks },
    account: { title: 'Account', items: desks },
  };
  return (
    <CapsuleTabs
      menus={menus}
      tabs={TABS.filter((t) => allowed.includes(t.name)).map((t) => ({ name: t.name, title: t.title, icon: ICON[t.name] }))}
      hidden={TABS.filter((t) => !allowed.includes(t.name)).map((t) => t.name)}
    />
  );
}
