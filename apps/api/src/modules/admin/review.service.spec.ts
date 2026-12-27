import { describe, expect, it } from 'vitest';
import { expiryBlockers, publishBlockers } from './review.service.js';

const ready = {
  title: 'SSC CGL 2026',
  notification_pdf_url: 'https://ssc.gov.in/cgl.pdf',
  official_page_url: null,
  source_url: 'https://ssc.gov.in/notices',
  application_end: new Date('2026-10-31'),
  field_status: {},
};

describe('publishBlockers (job-format §5)', () => {
  it('passes a complete draft', () => {
    expect(publishBlockers(ready)).toEqual([]);
  });

  it('accepts the official page instead of the PDF', () => {
    expect(
      publishBlockers({
        ...ready,
        notification_pdf_url: null,
        official_page_url: 'https://ssc.gov.in/cgl',
      }),
    ).toEqual([]);
  });

  it('needs an official link, a source URL and a title', () => {
    expect(
      publishBlockers({
        ...ready,
        title: '  ',
        notification_pdf_url: null,
        source_url: null,
      }),
    ).toEqual([
      'Title',
      'Official link (notification PDF or official page)',
      'Source URL',
    ]);
  });

  it('needs a last date unless dates are marked "not in source"', () => {
    expect(publishBlockers({ ...ready, application_end: null })).toEqual([
      'Last date (or mark dates "not in source")',
    ]);
    expect(
      publishBlockers({
        ...ready,
        application_end: null,
        field_status: { dates: 'not_in_source' },
      }),
    ).toEqual([]);
    expect(
      publishBlockers({
        ...ready,
        application_end: null,
        field_status: { dates: 'pending' },
      }),
    ).toHaveLength(1);
  });
});

describe('expiryBlockers', () => {
  const today = new Date('2026-11-21');
  it('blocks a draft whose last date has passed', () => {
    expect(expiryBlockers(new Date('2026-08-27'), [], today)).toHaveLength(1);
  });
  it('allows today, future, or no last date', () => {
    expect(expiryBlockers(today, [], today)).toEqual([]);
    expect(expiryBlockers(new Date('2026-12-01'), [], today)).toEqual([]);
    expect(expiryBlockers(null, [], today)).toEqual([]);
  });

  const walkIn = (date: string, end_date: string | null = null, is_tentative = false) => ({
    date: new Date(date),
    end_date: end_date ? new Date(end_date) : null,
    is_tentative,
  });
  it('blocks a walk-in with no last date once its last interview day has passed', () => {
    expect(expiryBlockers(null, [walkIn('2026-09-25', '2026-10-09')], today)).toEqual([
      'Interview dates passed (2026-10-09) — reject it instead',
    ]);
    expect(expiryBlockers(null, [walkIn('2026-10-01'), walkIn('2026-11-20')], today)[0]).toContain('2026-11-20');
  });
  it('allows a walk-in while an interview day is left, or a date is only tentative', () => {
    expect(expiryBlockers(null, [walkIn('2026-11-01', '2026-11-21')], today)).toEqual([]);
    expect(expiryBlockers(null, [walkIn('2026-10-01'), walkIn('2026-12-05')], today)).toEqual([]);
    expect(expiryBlockers(null, [walkIn('2026-10-01', null, true)], today)).toEqual([]);
  });
  it('goes by the last date when there is one', () => {
    expect(expiryBlockers(new Date('2026-12-01'), [walkIn('2026-10-01')], today)).toEqual([]);
    expect(expiryBlockers(new Date('2026-08-27'), [walkIn('2026-12-05')], today)[0]).toContain('Last date passed');
  });
});
