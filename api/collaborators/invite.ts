import type { VercelRequest, VercelResponse } from '@vercel/node';
import { supabaseAdmin } from '../_lib/supabaseAdmin.js';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return res.status(405).end();

  const jwt = req.headers.authorization?.replace('Bearer ', '');
  if (!jwt) return res.status(401).json({ error: 'Unauthorized' });

  const { data: { user: caller }, error: authErr } = await supabaseAdmin.auth.getUser(jwt);
  if (authErr || !caller) return res.status(401).json({ error: 'Unauthorized' });

  const { tripId, email } = req.body as { tripId?: string; email?: string };
  if (!tripId || !email) return res.status(400).json({ error: 'tripId and email required' });

  const { data: trip } = await supabaseAdmin
    .from('trips')
    .select('user_id')
    .eq('id', tripId)
    .single();

  if (!trip || trip.user_id !== caller.id) {
    return res.status(403).json({ error: 'Only the trip owner can invite collaborators' });
  }

  const { data: { users }, error: listErr } = await supabaseAdmin.auth.admin.listUsers({ perPage: 1000 });
  if (listErr) return res.status(500).json({ error: 'Failed to look up user' });

  const invitee = users.find((u) => u.email === email.toLowerCase().trim());
  if (!invitee) {
    return res.status(404).json({ error: 'No account found for that email address' });
  }
  if (invitee.id === caller.id) {
    return res.status(400).json({ error: 'You are already the owner of this trip' });
  }

  const { error: insertErr } = await supabaseAdmin
    .from('trip_collaborators')
    .upsert({ trip_id: tripId, user_id: invitee.id, email: invitee.email }, { onConflict: 'trip_id,user_id' });

  if (insertErr) return res.status(500).json({ error: 'Failed to add collaborator' });

  return res.json({ ok: true });
}
