import { createHmac, timingSafeEqual } from 'crypto';

const SECRET = process.env.TRIP_SESSION_SECRET!;
const TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export interface SessionToken {
  tripId: string;
  expiresAt: number;
}

export function signToken(tripId: string): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + TTL_MS;
  const payload = `${tripId}|${expiresAt}`;
  const sig = createHmac('sha256', SECRET).update(payload).digest('hex');
  return { token: `${Buffer.from(payload).toString('base64url')}.${sig}`, expiresAt };
}

export function verifyToken(token: string): SessionToken | null {
  try {
    const [b64, sig] = token.split('.');
    const payload = Buffer.from(b64, 'base64url').toString();
    const expected = createHmac('sha256', SECRET).update(payload).digest('hex');
    if (!timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expected, 'hex'))) return null;
    const [tripId, expiresAtStr] = payload.split('|');
    const expiresAt = Number(expiresAtStr);
    if (Date.now() > expiresAt) return null;
    return { tripId, expiresAt };
  } catch {
    return null;
  }
}
