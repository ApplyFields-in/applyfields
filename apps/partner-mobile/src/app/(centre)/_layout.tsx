import type { ConversationListResponse } from '@applyfields/types';

import { CapsuleTabs } from '@/components/capsule-tabs';
import type { TabMenus } from '@/components/tab-motion';
import { useApi, usePoll } from '@/lib/use-api';

/** Press and hold a tab: shortcuts to the screens that belong with it. */
const MENUS: TabMenus = {
  home: {
    title: 'Home',
    items: [
      { label: 'Scan a booking QR', icon: 'qr-code-outline', href: '/scan' },
      { label: 'Hours & slots', icon: 'time-outline', href: '/schedule' },
      { label: 'Earnings', icon: 'wallet-outline', href: '/earnings' },
      { label: 'Alerts', icon: 'notifications-outline', href: '/alerts' },
      { label: 'Settings', icon: 'settings-outline', href: '/settings' },
      { label: 'Account', icon: 'person-circle-outline', href: '/account' },
    ],
  },
  bookings: {
    title: 'Bookings',
    items: [
      { label: 'Scan a booking QR', icon: 'qr-code-outline', href: '/scan' },
      { label: 'Hours & slots', icon: 'time-outline', href: '/schedule' },
      { label: 'Earnings', icon: 'wallet-outline', href: '/earnings' },
    ],
  },
  messages: {
    title: 'Chat',
    items: [
      { label: 'Alerts', icon: 'notifications-outline', href: '/alerts' },
      { label: 'Settings', icon: 'settings-outline', href: '/settings' },
    ],
  },
  services: {
    title: 'Services',
    items: [
      { label: 'Add a service', icon: 'add-circle-outline', href: '/service-form' },
      { label: 'Centre profile', icon: 'storefront-outline', href: '/centre-profile' },
      { label: 'Hours & slots', icon: 'time-outline', href: '/schedule' },
    ],
  },
};

/** Centre workspace: the web partner portal's sidebar, cut to what runs on live data. */
export default function CentreTabs() {
  const { data, refresh } = useApi<ConversationListResponse>('/partners/me/conversations');
  usePoll(() => void refresh(), 30000); // keeps the Chat badge honest while on other tabs
  const unread = data?.threads.reduce((n, t) => n + t.unread_count, 0) ?? 0;

  return (
    <CapsuleTabs
      menus={MENUS}
      tabs={[
        { name: 'home', title: 'Home', icon: 'grid-outline' },
        { name: 'bookings', title: 'Bookings', icon: 'calendar-outline' },
        { name: 'messages', title: 'Chat', icon: 'chatbubbles-outline', badge: unread },
        { name: 'services', title: 'Services', icon: 'pricetags-outline' },
      ]}
    />
  );
}
