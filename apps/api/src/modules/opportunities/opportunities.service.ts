import { Injectable, Logger } from '@nestjs/common';
import type {
  AgeRelaxation,
  Fee,
  OpportunityCard,
  OpportunityCategory,
  OpportunityDetail,
  OpportunityType,
  RelatedLink,
  RequiredDocument,
  UpdateItem,
} from '@applyfields/types';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import {
  AiTranslationService,
  type OpportunityTranslations,
} from './ai-translation.service.js';

const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 5.5 * 3_600_000;

/**
 * `opportunities.related_links` (jsonb written by the scraper) → safe list for the page:
 * only https links with a title; anything malformed is dropped rather than shown.
 */
export function relatedLinks(value: unknown): RelatedLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((v) => {
    const { title, url, category } = (v ?? {}) as Record<string, unknown>;
    if (typeof title !== 'string' || !title.trim() || typeof url !== 'string') return [];
    try {
      if (new URL(url).protocol !== 'https:') return [];
    } catch {
      return [];
    }
    return [{ title: title.trim(), url, category: typeof category === 'string' ? category : 'supporting_document' }];
  });
}

/** Today's date in India, as a UTC-midnight Date (matches Postgres DATE columns). */
export function todayIst(): Date {
  const ist = new Date(Date.now() + IST_OFFSET_MS);
  return new Date(
    Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate()),
  );
}

export const addDays = (d: Date, days: number) =>
  new Date(d.getTime() + days * DAY_MS);
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

const STATE_NAMES: Record<string, string> = {
  AP: 'Andhra Pradesh',
  TS: 'Telangana',
  KA: 'Karnataka',
  TN: 'Tamil Nadu',
  MH: 'Maharashtra',
  KL: 'Kerala',
  DL: 'Delhi',
  UP: 'Uttar Pradesh',
  WB: 'West Bengal',
  GJ: 'Gujarat',
  RJ: 'Rajasthan',
};

/** ['ALL'] → 'All India'; ['AP', 'TS'] → 'Andhra Pradesh, Telangana' */
export function locationLabel(stateCodes: string[]): string {
  const states = stateCodes.filter((s) => s !== 'ALL');
  return states.length === 0
    ? 'All India'
    : states.map((s) => STATE_NAMES[s] ?? s).join(', ');
}

const QUALIFICATION: Record<string, string> = {
  '10th': '10th pass',
  '12th': '12th pass',
  iti: 'ITI',
  diploma: 'Diploma',
  graduate: 'Graduate',
  post_graduate: 'Post-graduate',
  phd: 'PhD',
};

const CATEGORY: Record<string, string> = {
  central_govt: 'Central Govt',
  state_govt: 'State Govt',
  district: 'District',
  panchayat: 'Panchayat',
  municipal: 'Municipal',
  psu: 'PSU',
  railways: 'Railways',
  banking: 'Banking',
  defence: 'Defence',
  police: 'Police',
  entrance: 'Entrance',
  competitive: 'Competitive',
  recruitment: 'Recruitment',
  central: 'Central',
  state: 'State',
  college: 'College',
  university: 'University',
  course: 'Course',
  other: 'Other',
};

/** Only what a card needs — keeps queries small. */
export const CARD_SELECT = {
  slug: true,
  type: true,
  category: true,
  title: true,
  state_codes: true,
  vacancies_total: true,
  application_end: true,
  last_verified_at: true,
  field_status: true,
  organizations: { select: { name: true, short_name: true } },
  opportunity_eligibility: {
    where: { post_id: null },
    select: { qualification_level: true },
    take: 1,
  },
} satisfies Prisma.opportunitiesSelect;

type CardRow = Prisma.opportunitiesGetPayload<{ select: typeof CARD_SELECT }>;

/** Published and still open (no last date yet, or last date today or later). */
export function openWhere(today: Date): Prisma.opportunitiesWhereInput {
  return {
    status: 'published',
    OR: [{ application_end: null }, { application_end: { gte: today } }],
  };
}

/** Ended: the hourly auto-close sets these `closed`; a published one past its date counts too
 *  (the hour before auto-close runs). Shown with the red "Ended" light. */
export function endedWhere(today: Date): Prisma.opportunitiesWhereInput {
  return {
    OR: [{ status: 'closed' }, { status: 'published', application_end: { lt: today } }],
  };
}

/** Days an ended (red) job stays visible + editable before it auto-archives off the public lists.
 *  ponytail: env value, default 14; swap for a staff-editable app_settings row when the admin UI lands. */
export function endedWindowDays(): number {
  const n = Number(process.env.ENDED_WINDOW_DAYS);
  return Number.isInteger(n) && n > 0 ? n : 14;
}

/** Closed jobs whose red window has run out: the deadline (or, if dateless, the close time) was
 *  more than `windowDays` ago. These auto-archive. `lt today-window` matches closeExpired's `lt`,
 *  so the window is exactly `windowDays` days of red after the last open day. */
export function staleEndedWhere(today: Date, windowDays: number): Prisma.opportunitiesWhereInput {
  const cutoff = addDays(today, -windowDays);
  return {
    status: 'closed',
    OR: [
      { application_end: { lt: cutoff } },
      { application_end: null, closed_at: { lt: cutoff } },
    ],
  };
}

@Injectable()
export class OpportunitiesService {
  private readonly logger = new Logger(OpportunitiesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly aiTranslation: AiTranslationService,
  ) {}

  toCard(row: CardRow, today: Date, lang?: string): OpportunityCard {
    const level = row.opportunity_eligibility[0]?.qualification_level;
    const org = row.organizations;
    const fieldStatus = (row.field_status ?? {}) as Record<string, any>;
    const translations = fieldStatus.translations as
      | Record<string, { title?: string }>
      | undefined;

    const titleTe = translations?.te?.title;
    const titleHi = translations?.hi?.title;
    const localizedTitle =
      lang === 'te' && titleTe
        ? titleTe
        : lang === 'hi' && titleHi
          ? titleHi
          : row.title;

    return {
      slug: row.slug,
      type: row.type,
      title: localizedTitle,
      title_te: titleTe,
      title_hi: titleHi,
      organization:
        org.short_name && !org.name.includes(org.short_name)
          ? `${org.name} (${org.short_name})`
          : org.name,
      location: locationLabel(row.state_codes),
      qualification: (level && QUALIFICATION[level]) || 'See notification',
      vacancies: row.vacancies_total,
      last_date: row.application_end ? isoDate(row.application_end) : null,
      days_left: row.application_end
        ? Math.round((row.application_end.getTime() - today.getTime()) / DAY_MS)
        : null,
      tags: [org.short_name, CATEGORY[row.category]].filter((t): t is string =>
        Boolean(t),
      ),
      category: row.category,
      state_codes: row.state_codes,
      last_verified_at: row.last_verified_at?.toISOString() ?? null,
    };
  }

  /** Open, published opportunities with flexible filtering. Closing soonest first. */
  async list(filters?: {
    type?: OpportunityType;
    category?: string;
    state?: string;
    qualification?: string;
    deadline?: string;
    q?: string;
    take?: number;
    lang?: string;
  }): Promise<OpportunityCard[]> {
    const today = todayIst();
    const type = filters?.type;
    const q = filters?.q;
    const category = filters?.category?.trim();
    const state = filters?.state?.trim();
    const qualification = filters?.qualification?.trim();
    const deadline = filters?.deadline?.trim();
    const take = filters?.take ?? 100;

    const words = (q ?? '').trim().split(/\s+/).filter(Boolean);

    // Build category conditions
    const categoryConditions: Prisma.opportunitiesWhereInput[] = [];
    if (category && category !== 'all' && category !== 'All') {
      const catLower = category.toLowerCase();
      const validCategories: OpportunityCategory[] = [
        'central_govt',
        'state_govt',
        'district',
        'panchayat',
        'municipal',
        'psu',
        'railways',
        'banking',
        'defence',
        'police',
        'entrance',
        'competitive',
        'recruitment',
        'central',
        'state',
        'college',
        'university',
        'course',
        'other',
      ];

      if (validCategories.includes(catLower as OpportunityCategory)) {
        categoryConditions.push({ category: catLower as OpportunityCategory });
      } else if (catLower === 'central' || catLower.includes('central')) {
        categoryConditions.push({
          OR: [
            { category: 'central_govt' },
            { category: 'central' },
            { title: { contains: 'central', mode: 'insensitive' } },
          ],
        });
      } else if (catLower === 'state' || catLower.includes('state')) {
        categoryConditions.push({
          OR: [
            { category: 'state_govt' },
            { category: 'state' },
            { title: { contains: 'state', mode: 'insensitive' } },
          ],
        });
      } else {
        categoryConditions.push({
          OR: [
            { title: { contains: category, mode: 'insensitive' } },
            {
              organizations: {
                name: { contains: category, mode: 'insensitive' },
              },
            },
            {
              organizations: {
                short_name: { contains: category, mode: 'insensitive' },
              },
            },
          ],
        });
      }
    }

    // Build state condition
    const stateConditions: Prisma.opportunitiesWhereInput[] = [];
    if (state && state !== 'all' && state !== 'ALL' && state !== 'All India') {
      stateConditions.push({
        state_codes: { hasSome: [state.toUpperCase(), 'ALL'] },
      });
    }

    // Build qualification condition
    const qualConditions: Prisma.opportunitiesWhereInput[] = [];
    if (qualification && qualification !== 'all' && qualification !== 'All') {
      qualConditions.push({
        opportunity_eligibility: {
          some: {
            qualification_level: {
              contains: qualification.toLowerCase(),
              mode: 'insensitive',
            },
          },
        },
      });
    }

    // Build deadline condition
    const deadlineConditions: Prisma.opportunitiesWhereInput[] = [];
    if (deadline) {
      if (deadline === 'closing_soon' || deadline === '7_days') {
        deadlineConditions.push({
          application_end: {
            gte: today,
            lte: addDays(today, 7),
          },
        });
      } else if (deadline === 'today') {
        deadlineConditions.push({
          application_end: {
            equals: today,
          },
        });
      } else if (deadline === 'ended') {
        // handled below: swaps the open filter for "last date has passed"
      } else if (deadline === 'this_month' || deadline === '30_days') {
        deadlineConditions.push({
          application_end: {
            gte: today,
            lte: addDays(today, 30),
          },
        });
      }
    }

    const rows = await this.prisma.opportunities.findMany({
      where: {
        AND: [
          deadline === 'ended' ? endedWhere(today) : openWhere(today),
          ...(type ? [{ type }] : []),
          ...categoryConditions,
          ...stateConditions,
          ...qualConditions,
          ...deadlineConditions,
          ...words.map((w) => ({
            OR: [
              { title: { contains: w, mode: 'insensitive' as const } },
              {
                organizations: {
                  name: { contains: w, mode: 'insensitive' as const },
                },
              },
              {
                organizations: {
                  short_name: { contains: w, mode: 'insensitive' as const },
                },
              },
            ],
          })),
        ],
      },
      select: CARD_SELECT,
      orderBy: [
        // ended: most recently closed first; open: closing soonest first
        { application_end: { sort: deadline === 'ended' ? 'desc' : 'asc', nulls: 'last' } },
        { published_at: 'desc' },
      ],
      take,
    });
    return rows.map((r) => this.toCard(r, today, filters?.lang));

  }

  /** Find complete published (or closed, shown as ended) opportunity details by slug. */
  async findBySlug(
    slug: string,
    lang?: string,
  ): Promise<OpportunityDetail | null> {
    const today = todayIst();
    const row = await this.prisma.opportunities.findFirst({
      where: {
        slug,
        status: { in: ['published', 'closed'] },
      },
      include: {
        organizations: {
          select: { id: true, name: true, short_name: true, level: true },
        },
        opportunity_posts: {
          orderBy: { sort_order: 'asc' },
        },
        opportunity_eligibility: {
          orderBy: { created_at: 'asc' },
        },
        opportunity_dates: {
          orderBy: { date: 'asc' },
        },
        updates: {
          where: { status: 'published' },
          orderBy: [{ date: 'desc' }, { published_at: 'desc' }],
          take: 10,
        },
      },
    });

    if (!row) return null;

    const daysLeft = row.application_end
      ? Math.round((row.application_end.getTime() - today.getTime()) / DAY_MS)
      : null;

    // AI Translation resolving and on-demand DB caching
    const fieldStatus = (row.field_status ?? {}) as Record<string, any>;
    let translations = (fieldStatus.translations ?? {}) as OpportunityTranslations;

    const needsTranslation =
      !translations.te?.summary ||
      !translations.hi?.summary ||
      !translations.te?.title ||
      !translations.hi?.title;

    if (needsTranslation) {
      try {
        const generated = await this.aiTranslation.translateOpportunity({
          title: row.title,
          summary: row.summary,
          fee_text: row.fee_text,
          benefits_text: row.benefits_text,
          selection_process: row.selection_process,
        });

        translations = {
          te: { ...(translations.te ?? {}), ...(generated.te ?? {}) },
          hi: { ...(translations.hi ?? {}), ...(generated.hi ?? {}) },
        };

        // Cache back to the DB asynchronously so subsequent queries are instantaneous
        this.prisma.opportunities
          .update({
            where: { id: row.id },
            data: {
              field_status: {
                ...fieldStatus,
                translations: translations as unknown as Prisma.InputJsonValue,
              } as Prisma.InputJsonValue,
            },
          })
          .catch((err) =>
            this.logger.warn(`Failed to persist translation cache for ${slug}: ${err}`),
          );
      } catch (err) {
        this.logger.warn(`AI translation failed for ${slug}: ${err}`);
      }
    }

    const titleTe = translations.te?.title;
    const titleHi = translations.hi?.title;
    const summaryTe = translations.te?.summary;
    const summaryHi = translations.hi?.summary;

    const displayTitle =
      lang === 'te' && titleTe
        ? titleTe
        : lang === 'hi' && titleHi
          ? titleHi
          : row.title;

    const displaySummary =
      lang === 'te' && summaryTe
        ? summaryTe
        : lang === 'hi' && summaryHi
          ? summaryHi
          : row.summary;

    const displayFeeText =
      lang === 'te' && translations.te?.fee_text
        ? translations.te.fee_text
        : lang === 'hi' && translations.hi?.fee_text
          ? translations.hi.fee_text
          : row.fee_text;

    const displayBenefits =
      lang === 'te' && translations.te?.benefits_text
        ? translations.te.benefits_text
        : lang === 'hi' && translations.hi?.benefits_text
          ? translations.hi.benefits_text
          : row.benefits_text;

    const displaySelection =
      lang === 'te' && translations.te?.selection_process
        ? translations.te.selection_process
        : lang === 'hi' && translations.hi?.selection_process
          ? translations.hi.selection_process
          : row.selection_process;

    return {
      id: row.id,
      slug: row.slug,
      type: row.type,
      category: row.category,
      title: displayTitle,
      title_te: titleTe,
      title_hi: titleHi,
      organization: row.organizations,
      notification_number: row.notification_number,
      summary: displaySummary,
      summary_te: summaryTe,
      summary_hi: summaryHi,
      state_codes: row.state_codes,
      districts: row.districts,
      vacancies_total: row.vacancies_total,
      fees: (row.fees ?? []) as unknown as Fee[],
      fee_text: displayFeeText,
      payment_modes: row.payment_modes,
      selection_process: displaySelection,
      required_documents: (row.required_documents ??
        []) as unknown as RequiredDocument[],
      syllabus: row.syllabus as {
        text: string | null;
        url: string | null;
      } | null,
      previous_papers: (row.previous_papers ?? []) as unknown as {
        title: string;
        url: string;
      }[],
      benefits_text: displayBenefits,
      translations: translations as Record<string, any>,
      application_start: row.application_start
        ? isoDate(row.application_start)
        : null,
      application_end: row.application_end
        ? isoDate(row.application_end)
        : null,
      days_left: daysLeft,
      related_links: relatedLinks(row.related_links),
      links: {
        notification_pdf_url: row.notification_pdf_url,
        official_page_url: row.official_page_url,
        apply_url: row.apply_url,
        official_website: row.official_website,
      },
      posts: row.opportunity_posts.map((p) => ({
        id: p.id,
        name: p.name,
        vacancies_total: p.vacancies_total,
        vacancies_by_category: p.vacancies_by_category as Record<
          string,
          number
        > | null,
        pay_level: p.pay_level,
        salary_min: p.salary_min,
        salary_max: p.salary_max,
        salary_text: p.salary_text,
      })),
      eligibility: row.opportunity_eligibility.map((e) => ({
        id: e.id,
        post_id: e.post_id,
        age_min: e.age_min,
        age_max: e.age_max,
        age_as_on_date: e.age_as_on_date ? isoDate(e.age_as_on_date) : null,
        age_relaxations: (e.age_relaxations ??
          []) as unknown as AgeRelaxation[],
        qualification_level: e.qualification_level,
        qualification_streams: e.qualification_streams,
        min_percentage: e.min_percentage ? Number(e.min_percentage) : null,
        final_year_allowed: e.final_year_allowed,
        gender: e.gender,
        domicile_states: e.domicile_states,
        categories_allowed: e.categories_allowed,
        income_max: e.income_max,
        other_conditions: e.other_conditions,
        official_text: e.official_text,
      })),
      dates: row.opportunity_dates.map((d) => ({
        id: d.id,
        kind: d.kind,
        date: isoDate(d.date),
        end_date: d.end_date ? isoDate(d.end_date) : null,
        is_tentative: d.is_tentative,
        note: d.note,
      })),
      updates: row.updates.map((u) => ({
        id: u.id,
        kind: u.kind,
        title: u.title,
        organization: row.organizations.short_name ?? row.organizations.name,
        date: isoDate(u.date ?? u.published_at ?? today),
        opportunity_slug: row.slug,
      })),
      last_verified_at: row.last_verified_at?.toISOString() ?? null,
      published_at: row.published_at?.toISOString() ?? null,
      created_at: row.created_at.toISOString(),
      status: row.status,
    };
  }

  /** Cards for these ids, in the same order (live or closed only). */
  async cardsByIds(ids: string[]): Promise<OpportunityCard[]> {
    const byId = await this.cardMap(ids);
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  /** id → card, live or closed only. */
  async cardMap(ids: string[]): Promise<Map<string, OpportunityCard>> {
    if (ids.length === 0) return new Map();
    const today = todayIst();
    const rows = await this.prisma.opportunities.findMany({
      where: { id: { in: ids }, status: { in: ['published', 'closed'] } },
      select: { ...CARD_SELECT, id: true },
    });
    return new Map(rows.map((r) => [r.id, this.toCard(r, today)]));
  }

  /** Slugs of the jobs/exams/scholarships/admissions this user saved. */
  async savedSlugs(userId: string): Promise<Set<string>> {
    const saved = await this.prisma.saved_items.findMany({
      where: { user_id: userId, item_type: 'opportunity' },
      select: { item_id: true },
    });
    if (saved.length === 0) return new Set();
    const rows = await this.prisma.opportunities.findMany({
      where: { id: { in: saved.map((s) => s.item_id) } },
      select: { slug: true },
    });
    return new Set(rows.map((r) => r.slug));
  }

  /** Every page the detail route serves (published + closed), for the sitemap. No listing data. */
  async slugs(): Promise<{ slug: string; type: OpportunityType; updated_at: Date }[]> {
    return this.prisma.opportunities.findMany({
      where: { status: { in: ['published', 'closed'] } },
      select: { slug: true, type: true, updated_at: true },
      orderBy: { updated_at: 'desc' },
    });
  }

  markSaved(cards: OpportunityCard[], slugs: Set<string>): OpportunityCard[] {
    return cards.map((c) => ({ ...c, saved: slugs.has(c.slug) }));
  }

  /** Latest published updates: admit cards, results, answer keys, date changes… */
  async updates(take = 20): Promise<UpdateItem[]> {
    const rows = await this.prisma.updates.findMany({
      where: { status: 'published' },
      select: {
        id: true,
        kind: true,
        title: true,
        date: true,
        url: true,
        published_at: true,
        opportunities: { select: { slug: true, title: true, status: true } },
        gov_services: { select: { name: true } },
      },
      orderBy: [
        { date: { sort: 'desc', nulls: 'last' } },
        { published_at: 'desc' },
      ],
      take,
    });
    return rows.map((u) => {
      // A scraped result/amendment is stored on its own archived row (DB: every update belongs to
      // an item); only a live opportunity is worth naming and linking.
      const opp = u.opportunities?.status === 'published' ? u.opportunities : null;
      return {
        id: u.id,
        kind: u.kind,
        title: u.title,
        organization: opp?.title ?? u.gov_services?.name ?? '',
        date: isoDate(u.date ?? u.published_at ?? todayIst()),
        opportunity_slug: opp?.slug ?? null,
        url: u.url,
      };
    });
  }

  /**
   * Trending opportunities: the most-saved published opportunities in the
   * last 48 hours. Falls back to the most recently published if there are
   * fewer than `take` saves in that window.
   */
  async trending(take = 10): Promise<OpportunityCard[]> {
    const today = todayIst();
    const cutoff = new Date(today.getTime() - 48 * 60 * 60 * 1000);

    // Count saves per opportunity_id in the last 48 h
    const rows = await this.prisma.$queryRaw<{ id: string; save_count: bigint }[]>`
      select si.item_id as id, count(*) as save_count
      from saved_items si
      join opportunities o on o.id = si.item_id
      where si.item_type = 'opportunity'
        and si.created_at >= ${cutoff}
        and o.status = 'published'
        and (o.application_end is null or o.application_end >= ${today}::date)
      group by si.item_id
      order by save_count desc
      limit ${take}
    `;

    if (rows.length === 0) {
      // No saves in window — fall back to freshest published opps
      return this.list({ take });
    }

    const ids = rows.map((r) => r.id);
    const byId = await this.cardMap(ids);
    // Preserve save-count order
    return ids.flatMap((id) => byId.get(id) ?? []);
  }

  /**
   * Similar opportunities: up to 5 published, open opportunities that share
   * the same type and category as the given slug, excluding that slug itself.
   */
  async similar(
    slug: string,
    take = 5,
    lang?: string,
  ): Promise<OpportunityCard[]> {
    const today = todayIst();
    const source = await this.prisma.opportunities.findFirst({
      where: { slug, status: 'published' },
      select: { type: true, category: true },
    });
    if (!source) return [];

    const rows = await this.prisma.opportunities.findMany({
      where: {
        ...openWhere(today),
        type: source.type,
        category: source.category,
        slug: { not: slug },
      },
      select: CARD_SELECT,
      orderBy: [
        { application_end: { sort: 'asc', nulls: 'last' } },
        { published_at: 'desc' },
      ],
      take,
    });
    return rows.map((r) => this.toCard(r, today, lang));
  }
}

