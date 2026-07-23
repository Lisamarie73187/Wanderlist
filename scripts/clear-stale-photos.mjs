#!/usr/bin/env node
/**
 * One-time cleanup for expired Google Places photo URLs.
 *
 * Places used to store the resolved Google `/media` URL in photo_url. Those
 * URLs expire and start returning 400, which is why images vanish on older
 * trips. The app now re-resolves photos from google_place_id at render time, so
 * this script simply clears the stale stored URLs for any row that has a
 * google_place_id — the app fills them back in live.
 *
 * Non-Google photo_urls (e.g. a venue's own website image) are left untouched.
 *
 * Usage:  node scripts/clear-stale-photos.mjs [--dry-run]
 * Requires SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment.
 */
import { createClient } from '@supabase/supabase-js';
import { readFileSync } from 'node:fs';

// Load .env.local so the script works without a separate export step.
try {
  for (const line of readFileSync(new URL('../.env.local', import.meta.url), 'utf8').split('\n')) {
    const m = /^([A-Z_]+)=(.*)$/.exec(line.trim());
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
} catch { /* env may be provided externally */ }

const url = process.env.SUPABASE_URL ?? process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const dryRun = process.argv.includes('--dry-run');
const supabase = createClient(url, key);

// Rows with a Google-hosted stored photo AND a place id we can re-resolve from.
const { data, error } = await supabase
  .from('places')
  .select('id, name, photo_url, google_place_id')
  .not('google_place_id', 'is', null)
  .not('photo_url', 'is', null);

if (error) {
  console.error('Query failed:', error.message);
  process.exit(1);
}

const stale = (data ?? []).filter(
  (p) => typeof p.photo_url === 'string' &&
    (p.photo_url.includes('places.googleapis.com') || p.photo_url.includes('googleusercontent.com')),
);

console.log(`Found ${stale.length} place(s) with a re-resolvable Google photo_url.`);

if (dryRun) {
  for (const p of stale) console.log(`  would clear: ${p.name}`);
  console.log('\nDry run — nothing changed. Re-run without --dry-run to apply.');
  process.exit(0);
}

let cleared = 0;
for (const p of stale) {
  const { error: updErr } = await supabase.from('places').update({ photo_url: null }).eq('id', p.id);
  if (updErr) console.error(`  failed: ${p.name} — ${updErr.message}`);
  else { cleared++; }
}

console.log(`Cleared ${cleared}/${stale.length}. The app will re-resolve these from google_place_id on next view.`);
