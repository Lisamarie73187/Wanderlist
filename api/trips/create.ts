import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';
import { signToken } from '../_lib/auth.js';

function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
}

function randomSuffix(): string {
  return Math.random().toString(36).slice(2, 8);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const { name, password } = req.body as { name?: string; password?: string };
  if (!name || !password) return res.status(400).json({ error: 'name and password required' });

  const slug = `${slugify(name)}-${randomSuffix()}`;

  // Hash password via Postgres pgcrypto
  const { data: hashData, error: hashErr } = await supabaseAdmin
    .rpc('crypt_password', { password });

  if (hashErr || !hashData) {
    return res.status(500).json({ error: 'Failed to hash password' });
  }

  const { data: trip, error: tripErr } = await supabaseAdmin
    .from('trips')
    .insert({ name, slug, password_hash: hashData })
    .select('id, slug')
    .single();

  if (tripErr || !trip) {
    return res.status(500).json({ error: 'Failed to create trip' });
  }

  const { token, expiresAt } = signToken(trip.id);
  return res.json({ slug: trip.slug, tripId: trip.id, token, expiresAt });
}
