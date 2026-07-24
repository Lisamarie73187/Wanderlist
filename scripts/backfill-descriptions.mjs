#!/usr/bin/env node
/**
 * One-time backfill for place descriptions.
 *
 * The `description` field (Google's editorial summary) was never written by
 * placeToRow, so it got nulled on every save. That write path is now fixed, but
 * previously-saved places still have a blank description. This script re-fetches
 * the editorial summary from the Google Places Details API for any place that
 * has a google_place_id but no description, and writes it back.
 *
 * Places without a google_place_id, or whose Google entry has no editorial
 * summary, are left untouched. Existing non-empty descriptions are never
 * overwritten.
 *
 * Usage:  node scripts/backfill-descriptions.mjs [--dry-run]
 * Requires SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY and a Google Places key
 * (GOOGLE_PLACES_API_KEY or VITE_GOOGLE_PLACES_API_KEY) in the environment.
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
const googleKey = process.env.GOOGLE_PLACES_API_KEY ?? process.env.VITE_GOOGLE_PLACES_API_KEY;
if (!url || !key) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}
if (!googleKey) {
  console.error('Missing GOOGLE_PLACES_API_KEY / VITE_GOOGLE_PLACES_API_KEY');
  process.exit(1);
}

const dryRun = process.argv.includes('--dry-run');
const supabase = createClient(url, key);
const BASE = 'https://places.googleapis.com/v1';

// Fetch just the editorial summary — the field that maps to `description`.
const fetchDescription = async (placeId) => {
  const r = await fetch(`${BASE}/places/${placeId}`, {
    headers: { 'X-Goog-Api-Key': googleKey, 'X-Goog-FieldMask': 'editorialSummary' },
  });
  if (!r.ok) throw new Error(`Google detail ${r.status}`);
  const data = await r.json();
  return data.editorialSummary?.text ?? null;
};

// Places we can re-resolve (have a google_place_id) that are missing a description.
const { data, error } = await supabase
  .from('places')
  .select('id, name, description, google_place_id')
  .not('google_place_id', 'is', null);

if (error) {
  console.error('Query failed:', error.message);
  process.exit(1);
}

const missing = (data ?? []).filter(
  (p) => !p.description || String(p.description).trim() === '',
);

console.log(`Found ${missing.length} place(s) with a google_place_id and no description.`);

let updated = 0;
let noSummary = 0;
let failed = 0;

for (const p of missing) {
  let description;
  try {
    description = await fetchDescription(p.google_place_id);
  } catch (e) {
    console.error(`  fetch failed: ${p.name} — ${e.message}`);
    failed++;
    continue;
  }

  if (!description) {
    noSummary++;
    if (dryRun) console.log(`  no editorial summary: ${p.name}`);
    continue;
  }

  if (dryRun) {
    console.log(`  would set: ${p.name} — "${description.slice(0, 60)}${description.length > 60 ? '…' : ''}"`);
    updated++;
    continue;
  }

  const { error: updErr } = await supabase
    .from('places')
    .update({ description })
    .eq('id', p.id);
  if (updErr) {
    console.error(`  update failed: ${p.name} — ${updErr.message}`);
    failed++;
  } else {
    updated++;
  }
}

if (dryRun) {
  console.log(`\nDry run — nothing changed. Would update ${updated}, ${noSummary} have no summary, ${failed} failed.`);
  console.log('Re-run without --dry-run to apply.');
} else {
  console.log(`\nDone. Updated ${updated}, ${noSummary} had no editorial summary, ${failed} failed.`);
}
