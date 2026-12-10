import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

/**
 * SQL injection guard. Prisma's query builder and tagged `$queryRaw\`…${x}\`` send values as
 * parameters, so they are safe. What is NOT safe is building SQL text from values:
 *   - `$queryRawUnsafe` / `$executeRawUnsafe` with `${…}` inside the SQL string
 *   - `Prisma.raw(…)` (inserts text verbatim)
 * This test fails the build if either appears. Values go in as `$1, $2…` arguments instead.
 * The only interpolation allowed in Unsafe SQL is a helper called with a literal column name,
 * e.g. `${ist('created_at')}` in analytics (no user input can reach it).
 */
const SRC = join(__dirname, '..');
const ALLOWED_INTERPOLATION = /^\w+\('\w+'\)$/;

function tsFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = join(dir, e.name);
    if (e.isDirectory()) return e.name === 'generated' ? [] : tsFiles(p);
    return p.endsWith('.ts') && !p.endsWith('.spec.ts') ? [p] : [];
  });
}

/** The first argument of every `$queryRawUnsafe(` / `$executeRawUnsafe(` call, with its location. */
function unsafeSqlStrings(code: string): string[] {
  const out: string[] = [];
  const call = /\$(?:query|execute)RawUnsafe\s*(?:<[^(]*>)?\(\s*(`(?:\\.|[^`\\])*`|'[^']*'|"[^"]*"|[\w.]+)/g;
  for (const m of code.matchAll(call)) out.push(m[1]);
  return out;
}

function problems(code: string): string[] {
  const found: string[] = [];
  if (/\bPrisma\.raw\s*\(/.test(code)) found.push('Prisma.raw( inserts text verbatim');
  for (const sql of unsafeSqlStrings(code)) {
    if (!/^[`'"]/.test(sql)) {
      found.push(`Unsafe SQL passed as a variable (${sql}); write the SQL inline so it can be checked`);
      continue;
    }
    for (const [, expr] of sql.matchAll(/\$\{([^}]*)\}/g)) {
      if (!ALLOWED_INTERPOLATION.test(expr.trim())) found.push(`\${${expr}} spliced into Unsafe SQL`);
    }
  }
  return found;
}

describe('SQL injection guard', () => {
  it('no source file builds SQL text from values', () => {
    const offenders = tsFiles(SRC).flatMap((f) =>
      problems(readFileSync(f, 'utf8')).map((p) => `${f.slice(SRC.length + 1)}: ${p}`),
    );
    expect(offenders).toEqual([]);
  });

  it('catches the dangerous shapes', () => {
    expect(problems('prisma.$queryRawUnsafe(`select * from users where email = \'${email}\'`)')).toHaveLength(1);
    expect(problems('prisma.$executeRawUnsafe<number>(`delete from t where id = ${id}`, x)')).toHaveLength(1);
    expect(problems('prisma.$queryRawUnsafe(sql, a)')).toHaveLength(1);
    expect(problems('Prisma.raw(input)')).toHaveLength(1);
  });

  it('allows parameters and literal column helpers', () => {
    expect(problems('prisma.$queryRawUnsafe(`select 1 from users where id = $1::uuid`, id)')).toEqual([]);
    expect(problems("prisma.$queryRawUnsafe(`select ${ist('created_at')} as day from users where x >= $1`, d)")).toEqual([]);
    expect(problems('prisma.$queryRaw`select * from users where id = ${id}`')).toEqual([]);
  });
});
