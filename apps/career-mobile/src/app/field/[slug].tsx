/** Every career in one field (GET /career?category=). */
import type { CareerSummary } from '@applyfields/types';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';

import { Row, categoryIcon } from '@/components/row';
import { Empty, ErrorNote, Loading, Muted, Page } from '@/components/ui';
import { STREAM_HINT } from '@/lib/quiz';
import { useApi } from '@/lib/use-api';

export default function FieldScreen() {
  const { slug, name } = useLocalSearchParams<{ slug: string; name?: string }>();
  const router = useRouter();
  const { data, loading, error, refresh, refreshing } = useApi<CareerSummary[]>(
    `/career?category=${encodeURIComponent(slug)}`,
  );

  if (loading && !data) return <Loading />;
  return (
    <Page refreshing={refreshing} onRefresh={refresh}>
      <Stack.Screen options={{ title: name ?? data?.[0]?.category_name ?? 'Careers' }} />
      {STREAM_HINT[slug] ? <Muted>Stream after Class 10: {STREAM_HINT[slug]}</Muted> : null}
      <ErrorNote text={data ? null : error} />
      {data && data.length === 0 ? <Empty title="No careers here yet" /> : null}
      {(data ?? []).map((c) => (
        <Row
          key={c.slug}
          icon={categoryIcon(c.category_icon)}
          title={c.title}
          subtitle={c.summary}
          onPress={() => router.push(`/career/${c.slug}`)}
        />
      ))}
    </Page>
  );
}
