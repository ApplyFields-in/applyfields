import { canonicalUrl } from '@/lib/urls';
import type { InstitutionDetail, InstitutionSummary } from '@applyfields/types';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Building,
  CheckCircle2,
  Columns,
  ExternalLink,
  GraduationCap,
  MapPin,
  Phone,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { apiGet, apiGetWithStatus, ApiNoAnswerError } from '@/lib/api';
import { fitDescription, fitTitle, hasOwnDetails } from '@applyfields/types/src/seo';
import { SaveButton } from '@/components/save-button';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { PrintExportButton } from '@/components/print-export-button';
import { ShareModal } from '@/components/share/share-modal';
import { QuickSummaryModal } from '@/components/summary/quick-summary-modal';
import { StickyMobileActionBar } from '@/components/layout/sticky-mobile-action-bar';
import { parseAdmissions } from '@/lib/parse-admissions';
import type { TopCollegeRaw } from '@/lib/top-50-colleges-data';

/** Scraped admissions text, shown structured: program cards with eligibility, exams and a dates table. */
function AdmissionsDetails({ text }: { text: string }) {
  const parsed = parseAdmissions(text);

  if (!parsed) {
    // Not the program-block format: an intro sentence + news-style updates, or one paragraph
    const [intro, ...updates] = text.split('\n').map((l) => l.trim()).filter(Boolean);
    return (
      <div className="space-y-3 text-xs sm:text-sm text-[#435775] leading-relaxed">
        <p className="font-medium text-[#082046]">{intro}</p>
        {updates.length > 0 && (
          <ul className="space-y-2">
            {updates.map((u, i) => (
              <li key={i} className="flex gap-2 rounded-lg border border-[#dec9a5]/70 bg-[#f8f5ef] p-3">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#76562d]" />
                <span>{u}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {parsed.intro && <p className="text-xs sm:text-sm font-medium text-[#435775]">{parsed.intro}</p>}
      {parsed.programs.map((p, i) => (
        <div key={i} className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef]/60 p-4 space-y-3">
          {/* Program header */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#082046]">{p.title}</h3>
            <div className="flex flex-wrap gap-1.5">
              {p.courses && (
                <span className="rounded border border-[#dec9a5] bg-[#ffffff] px-2 py-0.5 text-[11px] font-semibold text-[#76562d]">
                  {p.courses}
                </span>
              )}
              {p.duration && (
                <span className="rounded border border-[#dec9a5] bg-[#ffffff] px-2 py-0.5 text-[11px] font-semibold text-[#536780]">
                  {p.duration}
                </span>
              )}
            </div>
          </div>

          {/* Eligibility + exams */}
          <dl className="grid gap-3 text-xs sm:grid-cols-2">
            {p.eligibility.length > 0 && (
              <div>
                <dt className="font-bold uppercase tracking-wider text-[10px] text-[#76562d]">Eligibility</dt>
                {p.eligibility.map((e, j) => (
                  <dd key={j} className="mt-1 text-[#082046]">{e}</dd>
                ))}
              </div>
            )}
            {p.exams.length > 0 && (
              <div>
                <dt className="font-bold uppercase tracking-wider text-[10px] text-[#76562d]">Accepting exams</dt>
                <dd className="mt-1 flex flex-wrap gap-1.5">
                  {p.exams.map((ex) => (
                    <span key={ex} className="rounded bg-[#082046] px-2 py-0.5 text-[11px] font-semibold text-white">
                      {ex}
                    </span>
                  ))}
                </dd>
              </div>
            )}
          </dl>

          {/* Important dates */}
          {p.dates.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-[#f0e3cb] bg-white">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F4E8D1] text-[10px] font-bold uppercase tracking-wider text-[#76562d]">
                  <tr>
                    <th className="px-3 py-2">Dates</th>
                    <th className="px-3 py-2">Event</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dec9a5]/50">
                  {p.dates.map((d, j) => (
                    <tr key={j}>
                      <td className="whitespace-nowrap px-3 py-2 font-semibold text-[#082046]">{d.when}</td>
                      <td className="px-3 py-2 text-[#435775]">
                        {d.event}
                        {d.status && (
                          <span
                            className={`ml-2 inline-block rounded px-1.5 py-0.5 text-[10px] font-bold ${
                              /ongoing/i.test(d.status) ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {d.status}
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}

interface CollegeDetailPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: CollegeDetailPageProps) {
  const { slug } = await params;
  const res = await apiGet<InstitutionDetail>(`/career/colleges/${slug}`);
  const college = res ?? (await import('@/lib/top-50-colleges-data')).getTop50CollegeBySlug(slug);
  // API asleep or busy: this is the "Try again" screen, not a page for Google.
  if (!college) return { title: 'College Details', robots: { index: false, follow: true } };
  const { name, city } = college;
  // Only what this page really has: most colleges have no fees or placements yet.
  const has = [
    college.courses?.length ? 'Courses' : null,
    college.fees_text ? 'Fees' : null,
    college.placement_stats?.avg_package || college.placement_stats?.highest_package ? 'Placements' : null,
  ].filter((x): x is string => x !== null);
  const place = city && !name.toLowerCase().includes(city.toLowerCase()) ? `${name}, ${city}` : name;
  const topics = [...has.map((h) => h.toLowerCase()), college.ranking_text ? 'approvals and ranking' : null, college.address ? 'address' : null].filter(Boolean);
  return {
    title: has.length ? fitTitle(place, has.join(', '), 'ApplyFields Career') : place,
    alternates: { canonical: canonicalUrl(`/colleges/${slug}`) },
    ...(hasOwnDetails(college) ? {} : { robots: { index: false, follow: true } }),
    description: fitDescription(`${place}${topics.length ? `: ${topics.join(', ')}` : ''}. Compare it with similar colleges on ApplyFields.`),
  };
}

function getShortDescription(desc?: string | null): string {
  if (!desc) return 'Premier technical education and higher research institute in India.';
  const clean = desc
    .replace(/^(IIT|NIT|BITS|VIT|DTU|[A-Z\s]+)\s+Highlights\s+\d{4}/i, '')
    .replace(
      /^IIT Madras is known as an 'Institute of Eminence'\./i,
      'Renowned Institute of Eminence.',
    )
    .trim();
  if (clean.length <= 135) return clean;
  return clean.slice(0, 130).replace(/[\s,\.\-]+$/, '') + '...';
}

export default async function CollegeDetailPage({ params }: CollegeDetailPageProps) {
  const { slug } = await params;

  const path = `/career/colleges/${slug}`;
  const res = await apiGetWithStatus<InstitutionDetail>(path);
  let college = res.data;

  // Static fallback if API is not available or college not found in DB
  if (!college) {
    const { getTop50CollegeBySlug } = await import('@/lib/top-50-colleges-data');
    college = getTop50CollegeBySlug(slug) || null;
  }

  if (!college) {
    if (res.status !== 404) throw new ApiNoAnswerError(path, res.status);
    notFound();
  }

  // Retrieve 3 similar colleges for the bottom section
  const { getSimilarColleges } = await import('@/lib/top-50-colleges-data');
  const similarColleges: InstitutionSummary[] = getSimilarColleges(slug, 3);

  const accreditation = (college.accreditation || {}) as Partial<TopCollegeRaw['accreditation']>;
  const placementStats = (college.placement_stats || {}) as Partial<TopCollegeRaw['placement_stats']>;

  const rankDisplay =
    accreditation.nirf_rank_text ||
    college.ranking_text ||
    (accreditation.nirf_rank ? `NIRF Rank #${accreditation.nirf_rank}` : null);

  // Only real data is shown: a missing figure hides its tile instead of showing a made-up default.
  const instituteType =
    accreditation.institute_type_raw ||
    (college.type
      ? college.type.charAt(0).toUpperCase() + college.type.slice(1).replace('_', ' ')
      : 'College');

  const establishedDisplay =
    accreditation.established_text ||
    (college.established_year ? `Estd. ${college.established_year}` : null);

  const locationDisplay =
    accreditation.location_shown ||
    [college.city, college.state_code].filter(Boolean).join(', ') ||
    'India';

  const acceptedExams: string[] = accreditation.accepted_exams ?? [];

  const specificBranches: string[] =
    accreditation.specific_branches && accreditation.specific_branches.length > 0
      ? accreditation.specific_branches
      : [];

  const topRecruiters: string[] = placementStats.top_recruiters ?? [];

  const metrics = [
    { label: 'Average Package', value: placementStats.avg_package },
    { label: 'Highest Package', value: placementStats.highest_package },
    { label: 'Annual Tuition Fees', value: college.fees_text },
    { label: 'Accepted Entrance Exams', value: acceptedExams.slice(0, 3).join(', ') },
  ].filter((m): m is { label: string; value: string } => Boolean(m.value));

  const hasPlacements = Boolean(
    placementStats.highest_package || placementStats.avg_package || placementStats.details,
  );
  const mapsHref =
    college.latitude != null && college.longitude != null
      ? `https://www.google.com/maps/search/?api=1&query=${college.latitude},${college.longitude}`
      : null;

  return (
    <div>
      {/* Yellowish Header Section matching Career Mode in Screenshot */}
      <section className="border-b border-[#f0e3cb] bg-[#F9EFDC]">
        <div className="mx-auto max-w-[1360px] space-y-4 px-4 pt-6 pb-6 sm:pt-8 sm:pb-7 sm:px-6 lg:px-8">
          {/* Contextual Breadcrumbs Navigation & Export Action */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Breadcrumbs
              items={[
                { label: 'Career', href: '/' },
                { label: 'Colleges', href: '/colleges' },
                {
                  label:
                    accreditation.nirf_category === 'Medical'
                      ? 'Top 50 Medical'
                      : 'Top 50 Engineering',
                  href: `/colleges?stream=${accreditation.nirf_category === 'Medical' ? 'medical' : 'top-50-engg'}`,
                },
                { label: college.short_name || college.name },
              ]}
            />

            <div className="flex items-center gap-2">
              <PrintExportButton
                label="Download Report / Print"
                documentTitle={`${college.name} - Official College Profile & Cutoffs - ApplyFields`}
              />
              <Link
                href="/colleges"
                className="print:hidden inline-flex items-center gap-1.5 text-xs font-semibold text-[#76562d] hover:text-[#082046] transition-colors"
              >
                <ArrowLeft className="size-3.5" /> Back
              </Link>
            </div>
          </div>

          {/* Top Metadata Badges - Rectangular rounded, NO dark blue pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {rankDisplay && (
                <span className="inline-flex items-center gap-1 rounded border border-[#dec9a5] bg-[#F4E8D1] px-2.5 py-1 text-xs font-bold text-[#76562d]">
                  <Award className="size-3.5 text-[#76562d]" /> {rankDisplay}
                </span>
              )}
              <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2.5 py-1 text-xs font-medium text-[#243b5b]">
                {instituteType}
              </span>
              {establishedDisplay && (
                <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2.5 py-1 text-xs font-medium text-[#536780]">
                  {establishedDisplay}
                </span>
              )}
              <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2.5 py-1 text-xs font-medium text-[#536780]">
                {college.ownership === 'government' ? 'Public / Government' : 'Private'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <QuickSummaryModal
                type="college"
                collegeData={college}
                buttonLabel="Executive Summary"
              />

              <ShareModal
                title={college.name}
                subtitle={`${rankDisplay ? rankDisplay + ' · ' : ''}${locationDisplay}`}
                category={instituteType || 'College'}
              />

              <SaveButton itemType="institution" slug={college.slug} title={college.name} />

              <Link
                href={`/colleges/compare?slugs=${college.slug}`}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] hover:bg-[#ffffff] transition-colors shadow-sm"
                title="Compare side-by-side with another college"
              >
                <Columns className="size-3.5 text-[#0e7bf4]" /> Compare College
              </Link>

              {college.website && (
                <a
                  href={college.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dec9a5] bg-[#F4E8D1] px-3.5 text-xs font-bold text-[#082046] hover:bg-[#ebdcc0] transition-colors shadow-sm"
                >
                  Official Portal <ExternalLink className="size-3" />
                </a>
              )}

              {college.contact_phone && (
                <a
                  href={`tel:${college.contact_phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] hover:bg-[#ffffff] transition-colors shadow-sm"
                >
                  <Phone className="size-3.5 text-[#0e7bf4]" /> {college.contact_phone}
                </a>
              )}

              {mapsHref && (
                <a
                  href={mapsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-3.5 text-xs font-semibold text-[#082046] hover:bg-[#ffffff] transition-colors shadow-sm"
                >
                  <MapPin className="size-3.5 text-[#0e7bf4]" /> Directions
                </a>
              )}
            </div>
          </div>

          {/* College Title - Clean Typography, NO Badge beside title */}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-[#082046] sm:text-[40px] sm:leading-tight">
              {college.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-medium text-[#536780]">
              <span className="flex items-center gap-1.5">
                <MapPin className="size-3.5 text-[#76562d] shrink-0" />
                <span>{locationDisplay}</span>
                {college.address && <span className="text-[#536780]/70">· {college.address}</span>}
              </span>
            </div>
          </div>

          {/* Key Metrics Bar - Rectangular rounded-lg */}
          {metrics.length > 0 && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pt-2">
              {metrics.map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg bg-[#ffffff] p-4 border border-[#dec9a5] shadow-sm"
                >
                  <span className="text-[11px] font-semibold text-[#76562d]">{m.label}</span>
                  <p
                    className="mt-1 font-bold text-[#082046] text-sm sm:text-base truncate"
                    title={m.value}
                  >
                    {m.value}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Content Body - Soft Neutral Parchment Background */}
      <div className="bg-[#FBF8F2] min-h-screen">
        <div className="mx-auto max-w-[1360px] space-y-8 px-4 py-6 pb-16 sm:px-6 lg:px-8">
          {/* Main 2-Column Content Layout */}
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Left 2 Cols: About, Branches, Admissions, Cutoffs, Courses */}
            <div className="space-y-6 lg:col-span-2">
              {/* About & Highlights - Rectangular rounded-lg */}
              {college.description && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-3 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <Building className="size-4 text-[#76562d]" /> About &amp; Highlights
                  </h2>
                  <div className="text-xs sm:text-sm text-[#435775] leading-relaxed space-y-3 whitespace-pre-line">
                    {college.description}
                  </div>
                </div>
              )}

              {/* Specific Engineering Branches - Rectangular rounded-lg */}
              {specificBranches.length > 0 && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                      <GraduationCap className="size-4 text-[#76562d]" /> Academic Branches &amp;
                      Specializations
                    </h2>
                    <span className="text-xs font-semibold text-[#76562d]">
                      {specificBranches.length} Programs
                    </span>
                  </div>

                  <div className="grid gap-2 sm:grid-cols-2">
                    {specificBranches.map((branch, idx) => (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-lg border border-[#dec9a5]/70 bg-[#f8f5ef] p-3 text-xs font-medium text-[#082046]"
                      >
                        <CheckCircle2 className="size-4 text-[#76562d] shrink-0" />
                        <span className="leading-snug">{branch}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Admissions & Dates - Rectangular rounded-lg */}
              {accreditation.admissions_details && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-3 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <BookOpen className="size-4 text-[#76562d]" /> Admissions &amp; Application
                    Dates
                  </h2>
                  <AdmissionsDetails text={accreditation.admissions_details} />
                </div>
              )}

              {/* Cutoff Details & JoSAA Trends - Rectangular rounded-lg */}
              {accreditation.cutoff_details && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-3 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <Award className="size-4 text-[#76562d]" /> JoSAA Cutoff Rounds &amp; Closing
                    Ranks
                  </h2>
                  <div className="text-xs sm:text-sm text-[#435775] leading-relaxed whitespace-pre-line space-y-2">
                    {accreditation.cutoff_details}
                  </div>
                </div>
              )}

              {/* Course Catalog & Fee Structures - Rectangular rounded-lg */}
              <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <BookOpen className="size-4 text-[#76562d]" /> Degrees, Courses &amp; Fee
                    Details
                  </h2>
                  <span className="text-xs font-semibold text-[#76562d]">
                    {college.courses?.length || specificBranches.length || 0} Offerings
                  </span>
                </div>

                {accreditation.courses_details && (
                  <p className="text-xs sm:text-sm text-[#435775] leading-relaxed whitespace-pre-line">
                    {accreditation.courses_details}
                  </p>
                )}

                {college.courses && college.courses.length > 0 && (
                  <div className="divide-y divide-[#dec9a5]/40 rounded-lg border border-[#dec9a5]/70 bg-[#f8f5ef]">
                    {college.courses.map((course) => (
                      <div
                        key={course.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4"
                      >
                        <div className="space-y-1">
                          <p className="text-xs sm:text-sm font-bold text-[#082046]">
                            {course.name}
                          </p>
                          <div className="flex items-center gap-2 text-[11px] text-[#536780]">
                            <span className="uppercase font-semibold tracking-wider text-[#76562d]">
                              {course.level}
                            </span>
                            {course.seats && <span>· {course.seats} Seats</span>}
                          </div>
                        </div>

                        {(course.fee_per_year || course.fees_text) && (
                          <div className="shrink-0 text-left sm:text-right">
                            <p className="text-xs sm:text-sm font-bold text-[#082046]">
                              {course.fee_per_year
                                ? `INR ${(course.fee_per_year / 100000).toFixed(2)} Lakh / yr`
                                : course.fees_text}
                            </p>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: Placements, Recruiters & Campus. Sticks beside the long left column while
                scrolling (same as the job page); capped to the screen so a tall column still scrolls fully. */}
            <div className="space-y-6 lg:sticky lg:top-28 lg:self-start lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:-m-1 lg:p-1 scrollbar-thin">
              {/* Placements & Package Records (only when the college published them) */}
              {hasPlacements && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-4 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046]">
                    Placements &amp; Highest CTC
                  </h2>

                  {placementStats.highest_package && (
                    <div className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef] p-4 text-center space-y-1">
                      <span className="text-[11px] font-semibold text-[#76562d] uppercase tracking-wide">
                        Highest CTC Offered
                      </span>
                      <p className="text-xl sm:text-2xl font-black text-[#082046]">
                        {placementStats.highest_package}
                      </p>
                    </div>
                  )}

                  {placementStats.avg_package && (
                    <div className="rounded-lg border border-[#dec9a5] bg-[#f8f5ef] p-4 text-center space-y-1">
                      <span className="text-[11px] font-semibold text-[#76562d] uppercase tracking-wide">
                        Average Package
                      </span>
                      <p className="text-xl sm:text-2xl font-black text-[#082046]">
                        {placementStats.avg_package}
                      </p>
                    </div>
                  )}

                  {placementStats.details && (
                    <p className="text-xs text-[#435775] leading-relaxed pt-2 border-t border-[#dec9a5]/40 whitespace-pre-line">
                      {placementStats.details}
                    </p>
                  )}
                </div>
              )}

              {/* Top Corporate Recruiters */}
              {topRecruiters.length > 0 && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-3 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <Users className="size-4 text-[#76562d]" /> Top Hiring Partners
                  </h2>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {topRecruiters.map((recruiter, idx) => (
                      <span
                        key={idx}
                        className="rounded border border-[#dec9a5] bg-[#f8f5ef] px-2.5 py-1 text-xs font-semibold text-[#082046]"
                      >
                        {recruiter}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Campus Life & Scholarships */}
              {accreditation.campus_scholarships_details && (
                <div className="rounded-2xl border border-[#f0e3cb] bg-white p-6 space-y-3 shadow-sm">
                  <h2 className="text-lg font-extrabold text-[#082046] flex items-center gap-2">
                    <Building className="size-4 text-[#76562d]" /> Campus &amp; Financial Aid
                  </h2>
                  <div className="text-xs text-[#435775] leading-relaxed whitespace-pre-line">
                    {accreditation.campus_scholarships_details}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Similar Colleges Cards Section at the Bottom - Rectangular rounded-lg */}
          <div className="mt-8 pt-6 border-t border-[#dec9a5]/70 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#082046] sm:text-xl">
                  Similar Premier Colleges
                </h2>
                <p className="text-xs text-[#536780] mt-0.5">
                  Explore peer engineering institutions with comparable rankings, degree programs,
                  and placement outcomes.
                </p>
              </div>
              <Link
                href="/colleges"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#082046] hover:text-[#0e7bf4] hover:underline"
              >
                Browse all colleges <ArrowRight className="size-3.5" />
              </Link>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              {similarColleges.map((sim) => {
                const simRank =
                  sim.accreditation?.nirf_rank_text ||
                  sim.ranking_text ||
                  (sim.accreditation?.nirf_rank
                    ? `NIRF Rank #${sim.accreditation.nirf_rank}`
                    : null);
                const simType = sim.accreditation?.institute_type_raw || sim.type;
                const simEstd =
                  sim.accreditation?.established_text ||
                  (sim.established_year ? `Estd. ${sim.established_year}` : null);
                const simLocation =
                  sim.accreditation?.location_shown ||
                  [sim.city, sim.state_code].filter(Boolean).join(', ');
                const simDesc = getShortDescription(sim.description);

                return (
                  <div
                    key={sim.id}
                    className="group flex flex-col justify-between p-5 rounded-2xl border border-[#f0e3cb] bg-white transition-all hover:border-[#082046]/50 shadow-sm"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {simRank && (
                          <span className="inline-flex items-center gap-1 rounded border border-[#dec9a5] bg-[#F4E8D1] px-2 py-0.5 text-[11px] font-bold text-[#76562d]">
                            <Award className="size-3 text-[#76562d]" /> {simRank}
                          </span>
                        )}
                        <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2 py-0.5 text-[11px] font-medium text-[#243b5b]">
                          {simType}
                        </span>
                        {simEstd && (
                          <span className="inline-flex items-center rounded border border-[#dec9a5] bg-[#f8f5ef] px-2 py-0.5 text-[11px] font-medium text-[#536780]">
                            {simEstd}
                          </span>
                        )}
                      </div>

                      <Link href={`/colleges/${sim.slug}`}>
                        <h3 className="mt-3 text-base font-bold text-[#082046] group-hover:text-[#0e7bf4] group-hover:underline line-clamp-2 transition-colors">
                          {sim.name}
                        </h3>
                      </Link>

                      <div className="mt-1 flex items-center gap-1.5 text-xs font-medium text-[#536780]">
                        <MapPin className="size-3.5 text-[#76562d] shrink-0" />
                        <span>{simLocation}</span>
                      </div>

                      <p className="mt-2.5 text-xs text-[#536780] leading-relaxed line-clamp-2">
                        {simDesc}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-[#dec9a5]/40 pt-4">
                      <Link
                        href={`/colleges/compare?slugs=${college.slug},${sim.slug}`}
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#dec9a5] bg-[#f8f5ef] px-3 text-xs font-semibold text-[#082046] hover:bg-[#ffffff] transition-colors"
                        title={`Compare ${college.short_name || 'this college'} with ${sim.short_name || sim.name}`}
                      >
                        <Columns className="size-3.5 text-[#0e7bf4]" /> Compare
                      </Link>

                      <Link
                        href={`/colleges/${sim.slug}`}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-[#dec9a5] bg-[#F4E8D1] px-3.5 text-xs font-bold text-[#082046] hover:bg-[#ebdcc0] transition-colors shadow-sm"
                      >
                        View Details <ArrowRight className="size-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Sticky Bottom Action Bar for Mobile Viewports */}
      <StickyMobileActionBar
        title={college.name}
        badgeText={rankDisplay || locationDisplay}
        primaryCtaLabel={college.website ? 'Portal' : 'Compare'}
        primaryCtaHref={college.website || `/colleges/compare?slugs=${college.slug}`}
        isExternal={Boolean(college.website)}
        slug={college.slug}
        itemType="institution"
        category="College"
      />
    </div>
  );
}
