/**
 * Alerts — the notification centre. GET /notifications, POST /:id/read (one at a time; no "mark all").
 * The same engine that sends the push notification writes these rows, so the
 * list and the phone's tray always agree.
 */
import type { NotificationItem, NotificationList } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter, type Href } from 'expo-router';
import { notificationRoute } from '@/lib/deep-link';
import { useEffect } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { TabFlatList } from '@/components/tab-motion';
import { AppHeader } from '@/components/app-header';
import { Button, Empty, Loading, Muted } from '@/components/ui';
import { api } from '@/lib/api';
import { useAuth } from '@/lib/auth';
import { formatDate } from '@/lib/format';
import { setUnread } from '@/lib/unread';
import { useApi, useRefreshOnFocus } from '@/lib/use-api';
import { noteNotifications } from '@/services/mascot/IconManager';
import { C, S, card, column } from '@/theme';

const ICON: Record<string, keyof typeof Ionicons.glyphMap> = {
  closing_reminder: 'alarm-outline',
  result: 'trophy-outline',
  admit_card: 'card-outline',
  answer_key: 'key-outline',
  date_change: 'calendar-outline',
  correction_window: 'create-outline',
  saved_item_changed: 'bookmark-outline',
  profile_match: 'sparkles-outline',
  document_expiry: 'document-text-outline',
  account_security: 'shield-checkmark-outline',
  request_update: 'chatbubble-ellipses-outline',
};

export default function Alerts() {
  const { signedIn, loading: authLoading } = useAuth();
  const router = useRouter();
  const { data, loading, error, refreshing, refresh, setData } = useApi<NotificationList>(
    signedIn ? '/notifications' : null,
  );

  // Re-fetch when the tab regains focus, and keep the tab badge in sync.
  useRefreshOnFocus(refresh);
  useEffect(() => {
    if (!data) return;
    setUnread(data.unread);
    noteNotifications(data.items); // reading the deadline alert takes the bell off the icon
  }, [data?.unread]);

  // One notification at a time — no "mark all as read", so nothing important is cleared unseen.
  function markRead(item: NotificationItem) {
    if (item.read) return;
    setData((prev) =>
      prev
        ? {
            unread: Math.max(0, prev.unread - 1),
            items: prev.items.map((n) => (n.id === item.id ? { ...n, read: true } : n)),
          }
        : prev,
    );
    void api.post(`/notifications/${item.id}/read`);
  }

  function open(item: NotificationItem) {
    markRead(item);
    // Links are website URLs/paths; open the matching screen when the app has one.
    const route = notificationRoute(item.link);
    if (route) router.push(route as Href);
  }

  return (
    <View style={{ flex: 1, backgroundColor: C.canvas }}>
      <AppHeader subtitle={data?.unread ? `${data.unread} unread` : 'Reminders and results'} />

      {authLoading ? (
        <Loading />
      ) : !signedIn ? (
        <View style={s.gate}>
          <Empty
            icon="notifications-outline"
            title="Sign in for alerts"
            body="Get a reminder before every last date, and a push when a result or admit card is out."
          />
          <Button label="Sign in" onPress={() => router.push('/login')} style={s.gateButton} />
        </View>
      ) : loading && !refreshing ? (
        <Loading />
      ) : (
        <TabFlatList
          data={data?.items ?? []}
          keyExtractor={(n) => n.id}
          contentContainerStyle={[column, s.list]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />
          }
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => open(item)}
              style={({ pressed }) => [
                card,
                s.row,
                !item.read && s.unread,
                pressed && { opacity: 0.9 },
              ]}
            >
              <Ionicons
                name={ICON[item.type] ?? 'megaphone-outline'}
                size={20}
                color={item.read ? C.muted : C.blue}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[s.title, !item.read && { fontWeight: '800' }]}>{item.title}</Text>
                {item.body ? <Muted>{item.body}</Muted> : null}
                <View style={s.metaRow}>
                  <Muted style={{ fontSize: 11 }}>{formatDate(item.created_at)}</Muted>
                  {!item.read ? (
                    <Pressable
                      onPress={() => markRead(item)}
                      hitSlop={10}
                      accessibilityRole="button"
                      accessibilityLabel={`Mark "${item.title}" as read`}
                      style={s.markRead}
                    >
                      <Ionicons name="checkmark" size={13} color={C.blue} />
                      <Text style={s.markReadText}>Mark as read</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
              {!item.read ? <View style={s.dot} /> : null}
            </Pressable>
          )}
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty
                icon="notifications-outline"
                title="No alerts yet"
                body="Save a few opportunities and reminders will start arriving here."
              />
            )
          }
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  list: { padding: S.lg, gap: S.md, flexGrow: 1 },
  gate: { flex: 1, justifyContent: 'center' },
  gateButton: { marginHorizontal: S.xl, marginBottom: S.xxl },
  metaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.sm },
  markRead: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  markReadText: { color: C.blue, fontSize: 12, fontWeight: '700' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: S.md, padding: S.lg },
  unread: { borderColor: C.blue, backgroundColor: '#fbfdff' },
  title: { color: C.navy, fontSize: 14.5, fontWeight: '700', lineHeight: 20 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.blue, marginTop: 5 },
});
