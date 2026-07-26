import type { VercelRequest } from '@vercel/node';
import { supabaseAdmin } from './supabaseAdmin.js';

export interface TripAccessResult {
  user: { id: string };
}

export type TripAccessError = { status: number; error: string };

export const checkTripAccess = async (
  req: VercelRequest,
  tripId: string,
): Promise<TripAccessResult | TripAccessError> => {
  const jwt = req.headers.authorization?.replace('Bearer ', '');
  if (!jwt) return { status: 401, error: 'Unauthorized' };

  const { data: { user: caller }, error: authErr } = await supabaseAdmin.auth.getUser(jwt);
  if (authErr || !caller) return { status: 401, error: 'Unauthorized' };

  const { data: trip } = await supabaseAdmin
    .from('trips')
    .select('user_id')
    .eq('id', tripId)
    .single();
  if (!trip) return { status: 404, error: 'Trip not found' };

  const { data: collaborator } = await supabaseAdmin
    .from('trip_collaborators')
    .select('user_id')
    .eq('trip_id', tripId)
    .eq('user_id', caller.id)
    .maybeSingle();

  if (trip.user_id !== caller.id && !collaborator) {
    return { status: 403, error: 'You do not have access to this trip' };
  }

  return { user: { id: caller.id } };
};

export const isTripAccessError = (result: TripAccessResult | TripAccessError): result is TripAccessError =>
  'status' in result;
