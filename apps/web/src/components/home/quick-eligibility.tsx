import { ArrowRight, BadgeCheck } from 'lucide-react';
import { CATEGORIES, EDUCATION_LEVELS, STATES } from '@/lib/eligibility-options';

/**
 * Signed-out home: the eligibility check up front, in four fields. A plain GET form to
 * /eligibility (which reads ?dob=&edu=&social=&domicile= and runs the check), so it works
 * before any JavaScript loads and the result page is a shareable link. Nothing is saved.
 */
export function QuickEligibility() {
  const field =
    'mt-1.5 w-full rounded-xl border border-[#c4d2e3] bg-white px-3 py-2.5 text-sm text-[#082046] outline-none focus:border-[#0e7bf4]';
  const label = 'block text-xs font-bold text-[#082046]';
  return (
    <section aria-labelledby="quick-eligibility" className="soft-blue-card rounded-2xl border border-[#d5e1ef] bg-[#F4F8FD] p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-white text-[#0e7bf4] shadow-xs">
          <BadgeCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="quick-eligibility" className="text-lg font-extrabold text-[#082046] sm:text-xl">
            What do you qualify for?
          </h2>
          <p className="mt-0.5 text-sm text-[#536780]">
            Four answers. We check every open job, exam and scholarship against its own age, qualification and reservation rules.
          </p>
        </div>
      </div>

      <form action="/eligibility" method="get" className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1.2fr_1fr_1fr_auto] lg:items-end">
        <div>
          <label htmlFor="qe-dob" className={label}>Date of birth</label>
          <input id="qe-dob" name="dob" type="date" required max={new Date().toISOString().slice(0, 10)} className={field} />
        </div>
        <div>
          <label htmlFor="qe-edu" className={label}>Highest qualification</label>
          <select id="qe-edu" name="edu" required defaultValue="" className={field}>
            <option value="" disabled>Choose…</option>
            {EDUCATION_LEVELS.map((l) => (
              <option key={l.id} value={l.id}>{l.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qe-social" className={label}>Category</label>
          <select id="qe-social" name="social" defaultValue="GEN" className={field}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="qe-domicile" className={label}>State</label>
          <select id="qe-domicile" name="domicile" defaultValue="ALL" className={field}>
            {STATES.map((st) => (
              <option key={st.code} value={st.code}>{st.name}</option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-linear-135 from-[#082046] to-[#0b4fae] px-5 text-sm font-bold text-white hover:from-[#0b4fae] hover:to-[#0e7bf4] sm:col-span-2 lg:col-span-1"
        >
          Check now <ArrowRight className="size-4" aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
