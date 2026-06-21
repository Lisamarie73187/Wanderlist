import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  process.env.VITE_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

const slug = process.argv[2];
const newPassword = process.argv[3];

if (!slug || !newPassword) {
  console.error('Usage: node reset-password.ts <slug> <new-password>');
  process.exit(1);
}

const { data: hash, error: hashErr } = await supabase.rpc('crypt_password', { password: newPassword });
if (hashErr || !hash) { console.error('Failed to hash password', hashErr); process.exit(1); }

const { error } = await supabase.from('trips').update({ password_hash: hash }).eq('slug', slug);
if (error) { console.error('Failed to update', error); process.exit(1); }

console.log(`Password for "${slug}" reset to "${newPassword}"`);
