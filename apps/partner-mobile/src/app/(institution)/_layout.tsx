import type { InstitutionEnquiryListResponse } from '@applyfields/types';

import { CapsuleTabs } from '@/components/capsule-tabs';
import type { TabMenus } from '@/components/tab-motion';
import { useApi } from '@/lib/use-api';

/** Press and hold a tab: shortcuts to the screens that belong with it. */
const MENUS: TabMenus = {
  desk: {
    title: 'Desk',
    items: [
      { label: 'Programs & seats', icon: 'school-outline', href: '/programs' },
      { label: 'Alerts', icon: 'notifications-outline', href: '/alerts' },
      { label: 'Settings', icon: 'settings-outline', href: '/settings' },
      { label: 'Account', icon: 'person-circle-outline', href: '/account' },
    ],
  },
  enquiries: {
    title: 'Enquiries',
    items: [
      { label: 'Alerts', icon: 'notifications-outline', href: '/alerts' },
      { label: 'Settings', icon: 'settings-outline', href: '/settings' },
    ],
  },
  campus: {
    title: 'Campus',
    items: [
      { label: 'Programs & seats', icon: 'school-outline', href: '/programs' },
      { label: 'Account', icon: 'person-circle-outline', href: '/account' },
    ],
  },
};

/** Institution workspace: the web /institution sidebar, on live data only. */
export default function InstitutionTabs() {
  const { data } = useApi<InstitutionEnquiryListResponse>('/career/colleges/partner/enquiries?status=new');

  return (
    <CapsuleTabs
      menus={MENUS}
      tabs={[
        { name: 'desk', title: 'Desk', icon: 'grid-outline' },
        { name: 'enquiries', title: 'Enquiries', icon: 'mail-outline', badge: data?.total },
        { name: 'campus', title: 'Campus', icon: 'school-outline' },
      ]}
    />
  );
}
