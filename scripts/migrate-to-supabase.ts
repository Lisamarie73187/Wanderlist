/**
 * One-time migration: seeds the existing places.ts data into Supabase.
 * Run with: node --env-file=.env.local --import tsx/esm scripts/migrate-to-supabase.ts
 *
 * Set TRIP_NAME and TRIP_PASSWORD via env or edit the constants below.
 */
import { createClient } from '@supabase/supabase-js';
import { places } from '../src/data/places.js';

const TRIP_NAME = process.env.TRIP_NAME ?? 'Oregon Wine Country';
const TRIP_PASSWORD = process.env.TRIP_PASSWORD;
const TRIP_SLUG = process.env.TRIP_SLUG ?? 'oregon-wine-country';

if (!TRIP_PASSWORD) {
  console.error('ERROR: Set TRIP_PASSWORD env var before running.');
  process.exit(1);
}

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

async function main() {
  console.log(`Creating trip "${TRIP_NAME}" at slug "${TRIP_SLUG}"…`);

  // Hash password using Postgres pgcrypto via rpc
  const { data: hashData, error: hashErr } = await supabase
    .rpc('crypt_password', { password: TRIP_PASSWORD });

  if (hashErr) {
    // Fallback: insert with plaintext and rely on a trigger — but better to use rpc
    console.error('crypt_password RPC failed:', hashErr.message);
    console.error('Make sure you created the helper function (see below) or use api/trips/create instead.');
    process.exit(1);
  }

  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .insert({ name: TRIP_NAME, slug: TRIP_SLUG, password_hash: hashData })
    .select('id')
    .single();

  if (tripErr) {
    console.error('Failed to insert trip:', tripErr.message);
    process.exit(1);
  }

  console.log(`Trip created: ${trip.id}`);
  console.log(`Inserting ${places.length} places…`);

  const rows = places.map((p, i) => ({
    trip_id: trip.id,
    order_index: i,
    day: p.day,
    name: p.name,
    address: p.address,
    lng: p.coordinates[0],
    lat: p.coordinates[1],
    website: p.website ?? null,
    phone: p.phone ?? null,
    rating: p.rating ?? null,
    review_count: p.reviewCount ?? null,
    category: p.category ?? null,
    description: p.description ?? null,
    long_description: p.longDescription ?? null,
    photo_url: p.photoUrl ?? null,
    menu_url: p.menuUrl ?? null,
    appointments: p.appointments ?? null,
    hours: p.hours ?? null,
    notes: p.notes ?? null,
  }));

  const { error: placesErr } = await supabase.from('places').insert(rows);

  if (placesErr) {
    console.error('Failed to insert places:', placesErr.message);
    process.exit(1);
  }

  console.log('✓ Migration complete!');
  console.log(`Visit: /trip/${TRIP_SLUG}`);
}

main();
