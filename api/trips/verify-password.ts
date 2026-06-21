import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';
import { signToken } from '../_lib/auth.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  console.log('ENV CHECK', process.env.SUPABASE_URL, process.env.VITE_SUPABASE_URL);
  if (req.method !== 'POST') return res.status(405).end();

  const { slug, password } = req.body as { slug?: string; password?: string };
  if (!slug || !password) return res.status(400).json({ error: 'slug and password required' });

  // verify_trip_password returns the trip UUID if password matches, null otherwise
  const { data: tripId, error } = await supabaseAdmin
    .rpc('verify_trip_password', { p_slug: slug, p_password: password });

  if (error || !tripId) {
    return res.status(401).json({ error: 'Invalid password' });
  }

  const { token, expiresAt } = signToken(tripId as string);
  return res.json({ tripId, token, expiresAt });
}
