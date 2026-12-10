import 'dotenv/config';
import { Test } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';

/**
 * Sends classic SQL injection payloads to every public endpoint that reads user text.
 * Payloads are READ-ONLY on purpose (no DROP/DELETE/UPDATE): apps/api/.env points at the
 * production database, so even a real hole could only make a query slow or return extra rows.
 * Passing = no 500s, no pg_sleep delay, and "OR 1=1" doesn't widen a search.
 * Static guard for the code itself: src/common/sql-safety.spec.ts.
 */
const SLEEP_S = 3;
const PAYLOADS = [
  `' OR '1'='1`,
  `' OR 1=1 --`,
  `") OR ("1"="1`,
  `1 UNION SELECT email, password_hash FROM users --`,
  `'; SELECT pg_sleep(${SLEEP_S}) --`,
  `1) AND (SELECT 1 FROM pg_sleep(${SLEEP_S}))::text = '1`,
  `%' AND 1=CAST((SELECT current_user) AS int) --`,
  `\\'; --`,
];

const enc = encodeURIComponent;
const ENDPOINTS: Array<(p: string) => string> = [
  (p) => `/opportunities?q=${enc(p)}`,
  (p) => `/opportunities?type=${enc(p)}&category=${enc(p)}&state=${enc(p)}&qualification=${enc(p)}`,
  (p) => `/opportunities?eligible=1&dob=${enc(p)}&social=${enc(p)}&gender=${enc(p)}&edu=${enc(p)}`,
  (p) => `/opportunities/${enc(p)}`,
  (p) => `/opportunities/${enc(p)}/similar`,
  (p) => `/search?q=${enc(p)}`,
  (p) => `/search/suggest?q=${enc(p)}`,
  (p) => `/career?q=${enc(p)}`,
  (p) => `/career?category=${enc(p)}`,
  (p) => `/career/${enc(p)}`,
  (p) => `/career/colleges?q=${enc(p)}`,
  (p) => `/career/colleges/compare?slugs=${enc(p)}`,
  (p) => `/career/courses?q=${enc(p)}`,
  (p) => `/updates?q=${enc(p)}`,
];

describe('SQL injection (e2e)', { timeout: 300_000 }, () => {
  let app: INestApplication<App>;
  const get = (url: string) => request(app.getHttpServer()).get(url);

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    await app.init();
    await get('/opportunities?q=warmup'); // open the DB connection
  }, 60_000);

  afterAll(async () => {
    await app.close();
  });

  for (const [i, endpoint] of ENDPOINTS.entries()) {
    it(`#${i + 1} ${endpoint('PAYLOAD')} survives every payload`, async () => {
      for (const payload of PAYLOADS) {
        const started = performance.now();
        const res = await get(endpoint(payload));
        const ms = performance.now() - started;
        expect(res.status, `${payload} → ${res.status} ${JSON.stringify(res.body)}`).toBeLessThan(500);
        expect(ms, `${payload} took ${Math.round(ms)} ms (pg_sleep ran?)`).toBeLessThan(SLEEP_S * 1000);
        expect(JSON.stringify(res.body)).not.toMatch(/password_hash|syntax error|PrismaClient|pg_sleep/i);
      }
    });
  }

  it('"OR 1=1" does not return every listing', async () => {
    const all = (await get('/opportunities').expect(200)).body.items.length as number;
    const injected = (await get(`/opportunities?q=${enc(`zqxv' OR '1'='1`)}`).expect(200)).body.items.length as number;
    if (all > 1) expect(injected).toBeLessThan(all);
  });
});
