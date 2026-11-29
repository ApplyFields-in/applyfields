// Loads India PIN codes + places into postal_places (run database/changes/2026-11-29_likhith_locations_and_addresses.sql first).
// Data: GeoNames postal codes, CC BY 4.0 — https://download.geonames.org/export/zip/IN.zip (unzip it; use IN.txt).
// Usage (from apps/api, uses DIRECT_URL/DATABASE_URL from .env):  node scripts/import-postal-places.mjs path/to/IN.txt
// Replaces the whole table in one transaction, so it is safe to re-run with a newer file.
import 'dotenv/config';
import { readFileSync } from 'node:fs';
import pg from 'pg';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/import-postal-places.mjs path/to/IN.txt');
  process.exit(1);
}

// Columns: country, postal code, place, state, state code, district, district code, sub-district, code, lat, lng, accuracy
const seen = new Set();
const rows = [];
for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
  const c = line.split('\t');
  if (c[0] !== 'IN' || !/^\d{6}$/.test(c[1])) continue;
  const lat = Number(c[9]);
  const lng = Number(c[10]);
  const place = c[2].trim();
  if (!place || !Number.isFinite(lat) || !Number.isFinite(lng)) continue;
  const key = `${c[1]}|${place.toLowerCase()}`;
  if (seen.has(key)) continue;
  seen.add(key);
  rows.push([c[1], place, c[5].trim() || null, c[3].trim() || null, lat, lng]);
}
if (rows.length < 10000) {
  console.error(`Only ${rows.length} rows parsed; is this the GeoNames IN.txt? Nothing written.`);
  process.exit(1);
}

const client = new pg.Client({
  connectionString: process.env.DIRECT_URL || process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});
await client.connect();
try {
  await client.query('begin');
  await client.query('truncate postal_places restart identity');
  const BATCH = 1000;
  for (let i = 0; i < rows.length; i += BATCH) {
    const chunk = rows.slice(i, i + BATCH);
    const values = chunk.map((_, j) => `($${j * 6 + 1},$${j * 6 + 2},$${j * 6 + 3},$${j * 6 + 4},$${j * 6 + 5},$${j * 6 + 6})`);
    await client.query(
      `insert into postal_places (pincode, place, district, state, latitude, longitude) values ${values.join(',')}`,
      chunk.flat(),
    );
  }
  await client.query('commit');
  console.log(`Imported ${rows.length} places.`);
} catch (err) {
  await client.query('rollback');
  console.error('Import failed, nothing changed:', err.message);
  process.exitCode = 1;
} finally {
  await client.end();
}
