/**
 * Admin User inspector (/user/:id): view activity counts, grant/revoke staff roles (super_admin),
 * and disable/enable user accounts (admin & super_admin).
 */
import type { AdminUserItem } from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  Badge,
  Button,
  Card,
  Empty,
  ErrorNote,
  Loading,
  Muted,
  Page,
  SectionTitle,
  Title,
} from '@/components/ui';
import { api } from '@/lib/api';
import { shortDate, typeLabel } from '@/lib/format';
import { useSession } from '@/lib/session';
import {
  STAFF_ROLE_OPTIONS,
  canDisableUser,
  canManageUserRoles,
  type ManagedStaffRole,
} from '@/lib/staff';
import { useApi } from '@/lib/use-api';
import { C, R, S, TAP, card } from '@/theme';

const STATUS_COLOR: Record<string, string> = {
  active: C.good,
  suspended: C.bad,
  deleted: C.muted,
};

export default function UserInspector() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { staff } = useSession();
  const { data: user, error, loading, refreshing, refresh, setData } = useApi<AdminUserItem>(
    id ? `/admin/users/${id}` : null,
  );
  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  if (loading && !user) return <Loading label="Opening user profile…" />;
  if (!user) {
    return (
      <View style={{ flex: 1, backgroundColor: C.canvas, padding: S.lg }}>
        <Empty
          icon="person-outline"
          title="Could not open this user"
          body={error ?? undefined}
        />
        <Button label="Back" variant="secondary" onPress={() => router.back()} />
      </View>
    );
  }

  const actorRoles = staff?.roles ?? [];
  const targetRoles = user.roles ?? [];
  const isSelf = Boolean(staff?.id && staff.id === user.id);
  const allowDisable = canDisableUser(actorRoles, targetRoles, staff?.id, user.id);
  const allowRoleChanges = canManageUserRoles(actorRoles);
  const statusColor = STATUS_COLOR[user.status] ?? C.muted;

  function confirmStatusToggle() {
    if (!user) return;
    const suspending = user.status === 'active';
    Alert.alert(
      suspending ? 'Disable this account?' : 'Re-enable this account?',
      suspending
        ? 'The user will not be able to sign in until an admin re-enables the account.'
        : 'The user will be able to sign in again immediately.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: suspending ? 'Disable' : 'Re-enable',
          style: suspending ? 'destructive' : 'default',
          onPress: () => void runStatusToggle(suspending ? 'block' : 'unblock'),
        },
      ],
    );
  }

  async function runStatusToggle(endpoint: 'block' | 'unblock') {
    if (!user) return;
    setBusyKey(endpoint);
    setActionError(null);
    const res = await api.post<AdminUserItem>(`/admin/users/${user.id}/${endpoint}`);
    setBusyKey(null);
    if (!res.data) {
      setActionError(res.error ?? 'Could not update account status.');
      return;
    }
    setData(res.data);
  }

  function confirmRoleChange(role: ManagedStaffRole, hasRole: boolean) {
    if (!user) return;
    if (isSelf && role === 'super_admin' && hasRole) {
      setActionError('You cannot remove your own super_admin role from mobile.');
      return;
    }
    const label = STAFF_ROLE_OPTIONS.find((r) => r.role === role)?.label ?? role;
    Alert.alert(
      hasRole ? `Remove "${label}" role?` : `Grant "${label}" role?`,
      hasRole
        ? `This immediately revokes ${label} permissions for ${user.full_name || user.email || 'this user'}.`
        : `This grants ${label} staff permissions to ${user.full_name || user.email || 'this user'}.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: hasRole ? 'Remove' : 'Grant',
          style: hasRole ? 'destructive' : 'default',
          onPress: () => void runRoleChange(role, hasRole),
        },
      ],
    );
  }

  async function runRoleChange(role: ManagedStaffRole, hasRole: boolean) {
    if (!user) return;
    setBusyKey(`role:${role}`);
    setActionError(null);
    const res = hasRole
      ? await api.del<AdminUserItem>(
          `/admin/users/${user.id}/roles/${encodeURIComponent(role)}`,
        )
      : await api.post<AdminUserItem>(`/admin/users/${user.id}/roles`, { role });
    setBusyKey(null);
    if (!res.data) {
      setActionError(res.error ?? 'Could not update staff role.');
      return;
    }
    setData(res.data);
  }

  const profileBits = [
    user.state_code,
    user.category,
    user.gender ? typeLabel(user.gender) : null,
  ].filter(Boolean);

  return (
    <Page refreshing={refreshing} onRefresh={() => void refresh()}>
      <ErrorNote text={actionError ?? error} />

      <Card style={{ padding: S.lg, gap: S.sm }}>
        <View style={s.topRow}>
          <View style={{ flex: 1, gap: 4 }}>
            <Title>{user.full_name || 'Unnamed account'}</Title>
            {profileBits.length > 0 ? <Muted>{profileBits.join(' · ')}</Muted> : null}
          </View>
          <Badge label={typeLabel(user.status)} color={statusColor} />
        </View>

        <View style={s.contactRow}>
          <Ionicons name="mail-outline" size={15} color={C.muted} />
          <Muted style={{ flex: 1 }}>
            {user.email || 'No email'}
            {user.email ? (user.email_verified ? ' (Verified)' : ' (Unverified)') : ''}
          </Muted>
        </View>
        <View style={s.contactRow}>
          <Ionicons name="call-outline" size={15} color={C.muted} />
          <Muted style={{ flex: 1 }}>
            {user.phone || 'No phone'}
            {user.phone ? (user.phone_verified ? ' (Verified)' : ' (Unverified)') : ''}
          </Muted>
        </View>

        <View style={s.datesRow}>
          <Muted>Joined {shortDate(user.created_at)}</Muted>
          <Muted>
            Last login {user.last_login_at ? shortDate(user.last_login_at) : 'Never'}
          </Muted>
        </View>
      </Card>

      {user.activity ? (
        <>
          <SectionTitle>Activity summary</SectionTitle>
          <View style={s.statsGrid}>
            <StatCard label="Saved" value={user.activity.saved} />
            <StatCard label="Applications" value={user.activity.applications} />
            <StatCard label="Vault docs" value={user.activity.documents} />
            <StatCard label="Bookings" value={user.activity.bookings} />
          </View>
        </>
      ) : null}

      <SectionTitle>Staff roles</SectionTitle>
      {allowRoleChanges ? (
        <Card style={{ padding: S.md, gap: S.xs }}>
          <Muted style={{ marginBottom: S.xs }}>
            Tap a role to grant or revoke staff permissions.
          </Muted>
          {STAFF_ROLE_OPTIONS.map((opt) => {
            const active = targetRoles.includes(opt.role);
            const isBusy = busyKey === `role:${opt.role}`;
            return (
              <Pressable
                key={opt.role}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                disabled={busyKey !== null}
                onPress={() => confirmRoleChange(opt.role, active)}
                style={({ pressed }) => [
                  s.roleRow,
                  active && s.roleRowActive,
                  (pressed || isBusy) && { opacity: 0.75 },
                ]}
              >
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={s.roleTitle}>{opt.label}</Text>
                  <Muted style={{ fontSize: 12 }}>{opt.note}</Muted>
                </View>
                <Ionicons
                  name={active ? 'checkmark-circle' : 'add-circle-outline'}
                  size={22}
                  color={active ? C.blue : C.muted}
                />
              </Pressable>
            );
          })}
        </Card>
      ) : (
        <Card style={{ padding: S.md, gap: S.sm }}>
          {targetRoles.length > 0 ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: S.xs }}>
              {targetRoles.map((r) => (
                <Badge key={r} label={typeLabel(r)} color={C.blue} />
              ))}
            </View>
          ) : (
            <Muted>Citizen account (no staff roles assigned).</Muted>
          )}
          <Muted style={{ fontSize: 12 }}>Only super admins can change staff roles.</Muted>
        </Card>
      )}

      <SectionTitle>Account access</SectionTitle>
      {user.status === 'deleted' ? (
        <Card style={{ padding: S.md }}>
          <Muted>This account has been permanently erased.</Muted>
        </Card>
      ) : allowDisable ? (
        <Button
          label={
            busyKey === 'block'
              ? 'Disabling account…'
              : busyKey === 'unblock'
                ? 'Re-enabling account…'
                : user.status === 'active'
                  ? 'Disable account'
                  : 'Re-enable account'
          }
          variant={user.status === 'active' ? 'danger' : 'primary'}
          icon={user.status === 'active' ? 'ban-outline' : 'checkmark-circle-outline'}
          disabled={busyKey !== null}
          onPress={confirmStatusToggle}
        />
      ) : (
        <Card style={{ padding: S.md }}>
          <Muted>
            {isSelf
              ? 'You cannot disable your own signed-in account.'
              : targetRoles.includes('super_admin')
                ? 'Super admin accounts cannot be modified here.'
                : 'Only admins can disable or re-enable accounts.'}
          </Muted>
        </Card>
      )}
    </Page>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <View style={[card, s.statTile]}>
      <Text style={s.statVal}>{value}</Text>
      <Text style={s.statLabel}>{label}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: S.sm },
  contactRow: { flexDirection: 'row', alignItems: 'center', gap: S.xs },
  datesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md, paddingTop: S.xs },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  statTile: { flexGrow: 1, flexBasis: '44%', padding: S.md, gap: 2 },
  statVal: { color: C.navy, fontSize: 22, fontWeight: '800' },
  statLabel: { color: C.muted, fontSize: 12, fontWeight: '600' },
  roleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    minHeight: TAP,
    padding: S.sm,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
    backgroundColor: C.white,
  },
  roleRowActive: { borderColor: C.blue, backgroundColor: C.ice },
  roleTitle: { color: C.navy, fontSize: 14, fontWeight: '700' },
});
