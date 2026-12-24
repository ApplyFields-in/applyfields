/**
 * Discover. Before the quiz: one big "Find my career" card. After it: the careers that fit,
 * then every field to browse. Colleges and courses live on the career website.
 */
import type { CareerCategory, CareerSummary } from '@applyfields/types';
import { useFocusEffect, useRouter } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Row, categoryIcon } from '@/components/row';
import { Button, ErrorNote, Muted, Page, SectionTitle } from '@/components/ui';
import { loadAnswers, type Answers } from '@/lib/answers';
import { becauseText, rankCareers } from '@/lib/quiz';
import { CAREER_WEB_URL } from '@/lib/urls';
import { useApi } from '@/lib/use-api';
import { C, R, S } from '@/theme';

export default function Discover() {
  const router = useRouter();
  const careers = useApi<CareerSummary[]>('/career');
  const fields = useApi<CareerCategory[]>('/career/categories');
  const [answers, setAnswers] = useState<Answers | null>(null);

  useFocusEffect(
    useCallback(() => {
      void loadAnswers().then(setAnswers);
    }, []),
  );

  const bySlug = new Map((careers.data ?? []).map((c) => [c.slug, c]));
  const matches = answers ? rankCareers(answers.interests, bySlug.keys()) : [];

  return (
    <Page
      refreshing={careers.refreshing}
      onRefresh={() => {
        void careers.refresh();
        void fields.refresh();
      }}
      bottomInset={false}
    >
      {answers ? null : (
        <View style={s.hero}>
          <Text style={s.heroTitle}>Not sure what to become?</Text>
          <Text style={s.heroBody}>Answer 2 quick questions. We will show careers that fit you.</Text>
          <Button label="Find my career" icon="sparkles-outline" onPress={() => router.push('/quiz')} style={s.heroButton} />
        </View>
      )}

      <ErrorNote text={careers.data ? null : careers.error} />

      {answers && careers.data ? (
        <View style={{ gap: S.sm }}>
          <SectionTitle>Careers for you</SectionTitle>
          {matches.length === 0 ? <Muted>No matches yet. Try picking a few more things you enjoy.</Muted> : null}
          {matches.map((m) => (
            <Row
              key={m.slug}
              icon={categoryIcon(bySlug.get(m.slug)?.category_icon)}
              title={bySlug.get(m.slug)!.title}
              subtitle={becauseText(m.because)}
              onPress={() => router.push(`/career/${m.slug}`)}
            />
          ))}
          <Pressable accessibilityRole="button" onPress={() => router.push('/quiz')} hitSlop={8}>
            <Text style={s.link}>Change my answers</Text>
          </Pressable>
        </View>
      ) : null}

      <View style={{ gap: S.sm, marginTop: S.sm }}>
        <SectionTitle>Explore by field</SectionTitle>
        {(fields.data ?? [])
          .filter((f) => (f.careers_count ?? 0) > 0)
          .map((f) => (
            <Row
              key={f.slug}
              icon={categoryIcon(f.icon)}
              title={f.name}
              subtitle={`${f.careers_count} ${f.careers_count === 1 ? 'career' : 'careers'}`}
              onPress={() => router.push({ pathname: '/field/[slug]', params: { slug: f.slug, name: f.name } })}
            />
          ))}
      </View>

      <Row
        icon="school-outline"
        title="Colleges and courses"
        subtitle="Opens the ApplyFields career website"
        onPress={() => void WebBrowser.openBrowserAsync(`${CAREER_WEB_URL}/colleges`)}
      />
    </Page>
  );
}

const s = StyleSheet.create({
  hero: { backgroundColor: C.ice, borderWidth: 1, borderColor: '#e5d0aa', borderRadius: R.lg, padding: S.xl, gap: S.sm },
  heroTitle: { color: C.navy, fontSize: 24, fontWeight: '800', lineHeight: 30 },
  heroBody: { color: C.mutedNavy, fontSize: 16, lineHeight: 23 },
  heroButton: { marginTop: S.sm, alignSelf: 'flex-start' },
  link: { color: C.blue, fontSize: 14, fontWeight: '700', paddingVertical: S.xs },
});
