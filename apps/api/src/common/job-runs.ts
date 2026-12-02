import { getRedisClient } from './redis.js';

/** The API's real background jobs and their recent runs, for the admin "Scheduled tasks" page. */

export interface JobRun {
  at: string;
  ok: boolean;
  message: string;
}

export const JOBS = [
  { id: 'auto-close', name: 'Close expired listings', schedule: 'Every hour', offFlag: 'AUTO_CLOSE' },
  { id: 'auto-archive', name: 'Archive ended listings past the red window', schedule: 'Every hour', offFlag: 'AUTO_CLOSE' },
  { id: 'notifications', name: 'Reminders & notification digests', schedule: 'Every 15 minutes (reminders 8 am–9 pm IST)', offFlag: 'NOTIFICATIONS' },
  { id: 'ingestion', name: 'Run due scrapers', schedule: 'Every hour (each source on its own interval)', offFlag: 'INGESTION_SCHEDULER' },
  { id: 'link-health', name: 'Check official links', schedule: 'Every day', offFlag: 'LINK_HEALTH' },
] as const;

export type JobId = (typeof JOBS)[number]['id'];

const MAX_RUNS_PER_JOB = 20;
const REDIS_RUNS_PREFIX = 'af:jobruns:';
const runs = new Map<JobId, JobRun[]>();

export function recordJobRun(job: JobId, ok: boolean, message: string): void {
  const entry: JobRun = { at: new Date().toISOString(), ok, message };
  const list = runs.get(job) ?? [];
  list.unshift(entry);
  runs.set(job, list.slice(0, MAX_RUNS_PER_JOB));

  const redis = getRedisClient();
  if (redis && redis.status === 'ready') {
    const key = `${REDIS_RUNS_PREFIX}${job}`;
    void redis
      .pipeline()
      .lpush(key, JSON.stringify(entry))
      .ltrim(key, 0, MAX_RUNS_PER_JOB - 1)
      .expire(key, 14 * 86_400)
      .exec()
      .catch(() => {});
  }
}

export function listJobs() {
  const disabled = process.env.NODE_ENV === 'test';
  return JOBS.map((j) => ({
    id: j.id,
    name: j.name,
    schedule: j.schedule,
    enabled: !disabled && process.env[j.offFlag] !== 'off',
    off_flag: j.offFlag,
    runs: runs.get(j.id) ?? [],
  }));
}

/** Shared run history across API and worker instances when REDIS_URL is configured. */
export async function listJobsShared() {
  const local = listJobs();
  const redis = getRedisClient();
  if (!redis || redis.status !== 'ready') return local;

  try {
    const pipeline = redis.pipeline();
    for (const j of JOBS) {
      pipeline.lrange(`${REDIS_RUNS_PREFIX}${j.id}`, 0, MAX_RUNS_PER_JOB - 1);
    }
    const results = await pipeline.exec();
    if (!results) return local;

    return local.map((job, idx) => {
      const row = results[idx];
      const rawItems = (row && !row[0] && Array.isArray(row[1]) ? row[1] : []) as string[];
      if (!rawItems.length) return job;
      const parsed: JobRun[] = [];
      for (const raw of rawItems) {
        try {
          parsed.push(JSON.parse(raw) as JobRun);
        } catch {}
      }
      return parsed.length ? { ...job, runs: parsed } : job;
    });
  } catch {
    return local;
  }
}
