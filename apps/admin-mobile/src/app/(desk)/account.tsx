/** Account: who is signed in, their roles and departments, sign out. */
import { useState } from 'react';
import { router } from 'expo-router';

import { Badge, Button, Card, Muted, Page, SectionTitle, Title } from '@/components/ui';
import { useSession } from '@/lib/session';
import { DEPARTMENT_LABEL, USER_LIST_ROLES, canUse, departmentsForRoles } from '@/lib/staff';
import { C } from '@/theme';

export default function Account() {
  const { staff, reload, logout } = useSession();
  const [refreshing, setRefreshing] = useState(false);
  const roles = staff?.roles ?? [];
  const departments = departmentsForRoles(roles);
  const canOpenUsers = canUse(roles, USER_LIST_ROLES);

  return (
    <Page
      refreshing={refreshing}
      onRefresh={async () => {
        setRefreshing(true);
        await reload();
        setRefreshing(false);
      }}
    >
      <Card style={{ padding: 16, gap: 8 }}>
        <Title>{staff?.name || staff?.email || 'Staff member'}</Title>
        {staff?.email ? <Muted>{staff.email}</Muted> : null}
        {(staff?.roles ?? []).map((r) => (
          <Badge key={r} label={r.replace('_', ' ')} color={C.blue} />
        ))}
      </Card>

      <SectionTitle>Your departments</SectionTitle>
      <Card style={{ padding: 16, gap: 8 }}>
        {departments.length ? (
          departments.map((d) => <Title key={d}>{DEPARTMENT_LABEL[d]}</Title>)
        ) : (
          <Muted>Your roles don’t open any department yet.</Muted>
        )}
      </Card>

      {canOpenUsers ? (
        <Button
          label="Users directory"
          variant="secondary"
          icon="people-outline"
          onPress={() => router.push('/users')}
        />
      ) : null}

      <Button label="Sign out" variant="secondary" icon="log-out-outline" onPress={() => void logout()} />
    </Page>
  );
}
