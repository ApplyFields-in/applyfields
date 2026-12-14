/**
 * Career — explore careers by category (GET /career/categories + GET /career), courses
 * (GET /career/courses), step-by-step roadmaps (GET /career/roadmaps) or colleges
 * (GET /career/colleges), same data as the website.
 */
import type {
  CareerCategory,
  CareerSummary,
  CourseSummary,
  InstitutionListResponse,
  InstitutionSummary,
  RoadmapSummary,
} from '@applyfields/types';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Badge, Chips, Empty, Loading, Muted } from '@/components/ui';
import { courseDuration } from '@/lib/format';
import { useApi, useDebounced } from '@/lib/use-api';
import { recordMascotEvent } from '@/services/mascot/IconManager';
import { C, CHROME_FONT_SCALE, R, S, TAP, card, column } from '@/theme';

// The website's /career/colleges stream tabs; the API filters on the same keys.
const STREAMS = [
  { value: '', label: 'All colleges' },
  { value: 'top-50-engg', label: 'Top 50 Engineering' },
  { value: 'medical', label: 'Top 50 Medical' },
  { value: 'management', label: 'Management' },
  { value: 'polytechnic', label: 'Polytechnic' },
  { value: 'architecture', label: 'Architecture' },
  { value: 'pharmacy', label: 'Pharmacy' },
];

const VIEWS = [
  { value: 'careers', label: 'Careers', icon: 'compass-outline' },
  { value: 'courses', label: 'Courses', icon: 'book-outline' },
  { value: 'roadmaps', label: 'Roadmaps', icon: 'git-commit-outline' },
  { value: 'colleges', label: 'Colleges', icon: 'school-outline' },
] as const;
type View_ = (typeof VIEWS)[number]['value'];

const COURSE_LEVELS = [
  { value: '', label: 'All levels' },
  { value: 'ug', label: 'UG' },
  { value: 'pg', label: 'PG' },
  { value: 'diploma', label: 'Diploma' },
  { value: 'iti', label: 'ITI' },
  { value: 'certificate', label: 'Certificate' },
  { value: 'phd', label: 'PhD' },
];

export default function CareerTab() {
  const [view, setView] = useState<View_>('careers');
  return (
    <View style={{ flex: 1 }}>
      <View style={s.switchOuter}>
        <View style={s.switch} accessibilityRole="tablist">
          {VIEWS.map((v) => (
            <Pressable
              key={v.value}
              accessibilityRole="tab"
              accessibilityLabel={v.label}
              accessibilityState={{ selected: view === v.value }}
              onPress={() => setView(v.value)}
              style={[s.switchItem, view === v.value && s.switchItemActive]}
            >
              <Ionicons name={v.icon} size={15} color={view === v.value ? C.blue : C.muted} />
              <Text
                style={[s.switchText, view === v.value && s.switchTextActive]}
                maxFontSizeMultiplier={CHROME_FONT_SCALE}
                numberOfLines={1}
              >
                {v.label}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
      {view === 'careers' ? (
        <CareerExplore />
      ) : view === 'courses' ? (
        <Courses />
      ) : view === 'roadmaps' ? (
        <Roadmaps />
      ) : (
        <Colleges />
      )}
    </View>
  );
}

function CareerExplore() {
  const [category, setCategory] = useState('all');

  const { data: categories } = useApi<CareerCategory[]>('/career/categories');
  const path = useMemo(
    () => (category === 'all' ? '/career' : `/career?category=${encodeURIComponent(category)}`),
    [category],
  );
  const { data, loading, error, refreshing, refresh } = useApi<CareerSummary[]>(path);

  const options = useMemo(
    () => [
      { value: 'all', label: 'All careers' },
      ...(categories ?? []).map((c) => ({ value: c.slug, label: c.name })),
    ],
    [categories],
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Chips stay put while a new category loads — only the list below swaps. */}
      <Chips options={options} value={category} onChange={setCategory} />
      {loading && !refreshing ? (
        <Loading label="Loading careers…" />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(c) => c.slug}
          renderItem={({ item }) => <CareerRow item={item} />}
          contentContainerStyle={[column, s.list]}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />
          }
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty icon="compass-outline" title="No careers in this category yet" />
            )
          }
        />
      )}
    </View>
  );
}

/** Search box shared by the courses, roadmaps and colleges lists. */
function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <View style={s.searchOuter}>
      <View style={s.searchWrap}>
        <Ionicons name="search" size={18} color={C.muted} />
        <TextInput
          value={value}
          onChangeText={onChange}
          placeholder={placeholder}
          placeholderTextColor={C.muted}
          style={s.search}
          returnKeyType="search"
          autoCorrect={false}
        />
        {value ? (
          <Pressable accessibilityLabel="Clear search" onPress={() => onChange('')} hitSlop={13}>
            <Ionicons name="close-circle" size={18} color={C.muted} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function Courses() {
  const [search, setSearch] = useState('');
  const [level, setLevel] = useState('');
  const q = useDebounced(search.trim(), 300);
  const path = useMemo(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (level) p.set('level', level);
    return `/career/courses${p.size ? `?${p}` : ''}`;
  }, [q, level]);
  const { data, loading, error, refreshing, refresh } = useApi<CourseSummary[]>(path);
  const router = useRouter();

  return (
    <View style={{ flex: 1 }}>
      <SearchBox value={search} onChange={setSearch} placeholder="Search courses: B.Tech, MBBS, MBA…" />
      <Chips options={COURSE_LEVELS} value={level} onChange={setLevel} />
      {loading && !refreshing ? (
        <Loading label="Loading courses…" />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(c) => c.slug}
          contentContainerStyle={[column, s.list]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/course/${item.slug}`)}
              style={({ pressed }) => [card, s.card, pressed && { opacity: 0.9 }]}
            >
              <View style={s.badges}>
                <Badge label={item.level.toUpperCase()} color={C.blue} />
                {item.stream ? <Badge label={item.stream} color={C.navy} /> : null}
              </View>
              <Text style={s.title}>{item.name}</Text>
              <View style={s.metaRow}>
                {item.duration_months ? (
                  <Meta icon="time-outline" text={courseDuration(item.duration_months)} />
                ) : null}
                {item.min_qualification ? <Meta icon="school-outline" text={`After ${item.min_qualification}`} /> : null}
                {item.colleges_count ? <Meta icon="business-outline" text={`${item.colleges_count} colleges`} /> : null}
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty icon="book-outline" title="No courses match" body="Try another level or search." />
            )
          }
        />
      )}
    </View>
  );
}

function Roadmaps() {
  const [search, setSearch] = useState('');
  const q = useDebounced(search.trim(), 300);
  const path = q ? `/career/roadmaps?q=${encodeURIComponent(q)}` : '/career/roadmaps';
  const { data, loading, error, refreshing, refresh } = useApi<RoadmapSummary[]>(path);
  const router = useRouter();

  return (
    <View style={{ flex: 1 }}>
      <SearchBox value={search} onChange={setSearch} placeholder="Search roadmaps: IAS, doctor, AI…" />
      {loading && !refreshing ? (
        <Loading label="Loading roadmaps…" />
      ) : (
        <FlatList
          data={data ?? []}
          keyExtractor={(r) => r.slug}
          contentContainerStyle={[column, s.list, { paddingTop: S.md }]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />}
          renderItem={({ item }) => (
            <Pressable
              accessibilityRole="button"
              onPress={() => router.push(`/roadmap/${item.slug}`)}
              style={({ pressed }) => [card, s.card, pressed && { opacity: 0.9 }]}
            >
              {item.category_name ? <Badge label={item.category_name} color={C.blue} /> : null}
              <Text style={s.title}>{item.title}</Text>
              {item.description ? <Muted numberOfLines={2}>{item.description}</Muted> : null}
              <View style={s.metaRow}>
                <Meta icon="list-outline" text={`${item.steps_count} steps`} />
                {item.estimated_duration_text ? <Meta icon="time-outline" text={item.estimated_duration_text} /> : null}
                {item.for_stage ? <Meta icon="person-outline" text={`For ${item.for_stage}`} /> : null}
              </View>
            </Pressable>
          )}
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty icon="git-commit-outline" title="No roadmaps match" body="Try another search." />
            )
          }
        />
      )}
    </View>
  );
}

function Colleges() {
  const [search, setSearch] = useState('');
  const [stream, setStream] = useState('');
  const q = useDebounced(search.trim(), 300);
  useEffect(() => {
    if (q || stream) recordMascotEvent({ type: 'research' });
  }, [q, stream]);
  const path = useMemo(() => {
    // ponytail: first 50 only; add onEndReached paging when a stream outgrows it.
    const p = new URLSearchParams({ limit: '50' });
    if (q) p.set('q', q);
    if (stream) p.set('stream', stream);
    return `/career/colleges?${p.toString()}`;
  }, [q, stream]);
  const { data, loading, error, refreshing, refresh } = useApi<InstitutionListResponse>(path);

  return (
    <View style={{ flex: 1 }}>
      <SearchBox value={search} onChange={setSearch} placeholder="Search colleges, cities, rankings…" />
      <Chips options={STREAMS} value={stream} onChange={setStream} />
      {loading && !refreshing ? (
        <Loading label="Loading colleges…" />
      ) : (
        <FlatList
          data={data?.items ?? []}
          keyExtractor={(c) => c.slug}
          renderItem={({ item }) => <CollegeRow item={item} />}
          contentContainerStyle={[column, s.list]}
          keyboardShouldPersistTaps="handled"
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor={C.blue} />
          }
          ListHeaderComponent={
            data?.total ? (
              <Muted>
                {data.total.toLocaleString('en-IN')} {data.total === 1 ? 'college' : 'colleges'}
              </Muted>
            ) : undefined
          }
          ListEmptyComponent={
            error ? (
              <Empty icon="cloud-offline-outline" title="Could not load" body={error} />
            ) : (
              <Empty
                icon="school-outline"
                title="No colleges match"
                body="Try another stream or search."
              />
            )
          }
        />
      )}
    </View>
  );
}

function CollegeRow({ item }: { item: InstitutionSummary }) {
  const router = useRouter();
  const place = [item.city, item.state_code].filter(Boolean).join(', ');
  const highest = item.placement_stats?.highest_package;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/college/${item.slug}`)}
      style={({ pressed }) => [card, s.card, pressed && { opacity: 0.9 }]}
    >
      <View style={s.badges}>
        {item.ranking_text ? <Badge label={item.ranking_text} color={C.blue} /> : null}
        {item.ownership ? <Badge label={cap(item.ownership)} color={C.navy} /> : null}
      </View>
      <Text style={s.title}>{item.name}</Text>

      <View style={s.metaRow}>
        {place ? <Meta icon="location-outline" text={place} /> : null}
        {item.fees_text ? <Meta icon="cash-outline" text={`Fees ${item.fees_text}`} /> : null}
        {highest ? <Meta icon="trending-up-outline" text={`Highest ${highest}`} /> : null}
        {item.courses_count ? (
          <Meta icon="book-outline" text={`${item.courses_count} courses`} />
        ) : null}
      </View>
    </Pressable>
  );
}

function Meta({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={s.meta}>
      <Ionicons name={icon} size={13} color={C.muted} />
      <Text style={s.metaText} numberOfLines={1}>
        {text}
      </Text>
    </View>
  );
}

const cap =(v: string) => v.charAt(0).toUpperCase() + v.slice(1);

function CareerRow({ item }: { item: CareerSummary }) {
  const router = useRouter();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push(`/career/${item.slug}`)}
      style={({ pressed }) => [card, s.card, pressed && { opacity: 0.9 }]}
    >
      <Badge label={item.category_name} color={C.blue} />
      <Text style={s.title}>{item.title}</Text>
      <Muted numberOfLines={3}>{item.summary}</Muted>

      <View style={s.metaRow}>
        <View style={s.meta}>
          <Ionicons name="school-outline" size={13} color={C.muted} />
          <Text style={s.metaText} numberOfLines={1}>
            {item.education_required}
          </Text>
        </View>
        {item.salary_text ? (
          <View style={s.meta}>
            <Ionicons name="cash-outline" size={13} color={C.muted} />
            <Text style={s.metaText} numberOfLines={1}>
              {item.salary_text}
            </Text>
          </View>
        ) : null}
      </View>

      {item.skills.length ? (
        <View style={s.skills}>
          {item.skills.slice(0, 4).map((skill) => (
            <Text key={skill} style={s.skill}>
              {skill}
            </Text>
          ))}
        </View>
      ) : null}
    </Pressable>
  );
}

const s = StyleSheet.create({
  switchOuter: { ...column, paddingHorizontal: S.lg, paddingTop: S.md },
  // Same sunken track + raised pill as the login screen's mode switcher.
  switch: {
    flexDirection: 'row',
    gap: 4,
    padding: 4,
    borderRadius: R.pill,
    backgroundColor: C.ice,
  },
  switchItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    minHeight: 40,
    paddingHorizontal: 2,
    borderRadius: R.pill,
  },
  switchItemActive: {
    backgroundColor: C.white,
    shadowColor: C.navy,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  switchText: { color: C.muted, fontSize: 12.5, fontWeight: '700', flexShrink: 1 },
  switchTextActive: { color: C.navy, fontWeight: '800' },
  searchOuter: { ...column, paddingHorizontal: S.lg, paddingTop: S.md },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: S.sm,
    paddingHorizontal: S.md,
    backgroundColor: C.white,
    borderRadius: R.md,
    borderWidth: 1,
    borderColor: C.line,
  },
  search: { flex: 1, minHeight: TAP, paddingVertical: S.sm, color: C.navy, fontSize: 14 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: S.sm },
  list: { padding: S.lg, paddingTop: 0, gap: S.md, flexGrow: 1 },
  card: { padding: S.lg, gap: 6 },
  title: { color: C.navy, fontSize: 16, fontWeight: '700', marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md, marginTop: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { color: C.muted, fontSize: 12 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: S.sm },
  skill: {
    color: C.navy,
    fontSize: 11,
    fontWeight: '600',
    backgroundColor: C.canvas,
    paddingHorizontal: S.sm,
    paddingVertical: 3,
    borderRadius: R.pill,
  },
});
