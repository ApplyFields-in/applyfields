/**
 * Admin Users directory (GET /admin/users): search by name/email/phone, filter by type/status,
 * tap a user to inspect activity, disable/enable account, or change staff roles.
 */
import type { AdminUserItem, AdminUserList } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';

import { Badge, Chips, Empty, ErrorNote, Loading, Muted, SearchBox } from '@/components/ui';
import { shortDate, typeLabel } from '@/lib/format';
import { useApi } from '@/lib/use-api';
import { C, S, card, column } from '@/theme';

type UserFilter = 'all' | 'citizens' | 'staff' | 'suspended';

const FILTERS: { value: UserFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'citizens', label: 'Citizens' },
  { value: 'staff', label: 'Staff' },
  { value: 'suspended', label: 'Suspended' },
];

const USER_STATUS_COLOR: Record<string, string> = {
  active: C.good,
  suspended: C.bad,
  deleted: C.muted,
};

export default function UsersScreen() {
  const [filter, setFilter] = useState<UserFilter>('all');
  const [text, setText] = useState('');
  const [q, setQ] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 400);
    return () => clearTimeout(t);
  }, [text]);

  const query = new URLSearchParams({ limit: '50' });
  if (filter === 'suspended') {
    query.set('status', 'suspended');
  } else {
    query.set('type', filter);
  }
  if (q) query.set('q', q);

  const { data, error, loading, refreshing, refresh } = useApi<AdminUserList>(
    `/admin/users?${query.toString()}`,
  );

  return (
    <View style={{ flex: 1 }}>
      <SearchBox value={text} onChange={setText} placeholder="Search name, email or phone" />
      <Chips options={FILTERS} value={filter} onChange={setFilter} />

      {loading && !data ? (
        <Loading label="Loading users…" />
      ) : (
        <FlatList
          data={data?.users ?? []}
          keyExtractor={(u) => u.id}
          contentContainerStyle={[column, { padding: S.lg, paddingTop: 0, gap: S.sm }]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={C.blue} />
          }
          ListHeaderComponent={
            <View style={{ gap: S.xs }}>
              <ErrorNote text={error} />
              {data ? (
                <Muted style={{ fontSize: 12 }}>
                  Showing {data.users.length} of {data.total.toLocaleString('en-IN')} accounts
                  {typeof data.staff_count === 'number' && typeof data.citizen_count === 'number'
                    ? ` · ${data.citizen_count.toLocaleString('en-IN')} citizens · ${data.staff_count} staff`
                    : ''}
                </Muted>
              ) : null}
            </View>
          }
          ListEmptyComponent={
            error ? undefined : <Empty icon="people-outline" title="No matching users" />
          }
          renderItem={({ item }) => <UserRow user={item} />}
        />
      )}
    </View>
  );
}

function UserRow({ user }: { user: AdminUserItem }) {
  const contact = [user.email, user.phone].filter(Boolean).join(' · ') || 'No contact on file';
  const statusColor = USER_STATUS_COLOR[user.status] ?? C.muted;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/user/${user.id}`)}
      style={({ pressed }) => [card, s.row, pressed && { opacity: 0.85 }]}
    >
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={s.name} numberOfLines={1}>
          {user.full_name || 'Unnamed account'}
        </Text>
        <Muted numberOfLines={1}>{contact}</Muted>
        <View style={s.meta}>
          <Badge label={typeLabel(user.status)} color={statusColor} />
          {(user.roles ?? []).map((r) => (
            <Badge key={r} label={typeLabel(r)} color={C.blue} />
          ))}
          <Muted>joined {shortDate(user.created_at)}</Muted>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={18} color={C.muted} />
    </Pressable>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: S.sm, padding: S.md },
  name: { color: C.navy, fontSize: 15, fontWeight: '700' },
  meta: { flexDirection: 'row', alignItems: 'center', gap: S.xs, flexWrap: 'wrap', marginTop: 2 },
});
