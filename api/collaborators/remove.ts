import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const jwt = req.headers.authorization?.replace('Bearer ', '');
  if (!jwt) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user: caller }, error: authErr } = await supabaseAdmin.auth.getUser(jwt);
  if (authErr || !caller) return res.status(401).json({ error: 'Unauthorized' });

  const { tripId, collaboratorUserId } = req.body as { tripId?: string; collaboratorUserId?: string };
  if (!tripId || !collaboratorUserId) return res.status(400).json({ error: 'tripId and collaboratorUserId required' });

  const { data: trip } = await supabaseAdmin
    .from('trips')
    .select('user_id')
    .eq('id', tripId)
    .single();

  const isOwner = trip?.user_id === caller.id;
  const isRemovingSelf = caller.id === collaboratorUserId;

  if (!isOwner && !isRemovingSelf) {
    return res.status(403).json({ error: 'Not authorized to remove this collaborator' });
  }

  const { error } = await supabaseAdmin
    .from('trip_collaborators')
    .delete()
    .eq('trip_id', tripId)
    .eq('user_id', collaboratorUserId);

  if (error) return res.status(500).json({ error: 'Failed to remove collaborator' });

  return res.json({ ok: true });
}
