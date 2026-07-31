import { supabase } from './supabase';

const BUCKET = 'comment-photos';

/** Strips characters Supabase Storage object keys reject (spaces, unicode, etc). */
const sanitizeFilename = (name: string): string => {
  const lastDot = name.lastIndexOf('.');
  const ext = lastDot > -1 ? name.slice(lastDot) : '';
  const base = lastDot > -1 ? name.slice(0, lastDot) : name;
  const safeBase = base.replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'photo';
  const safeExt = ext.replace(/[^a-zA-Z0-9.]+/g, '');
  return `${safeBase}${safeExt}`;
};

/** Uploads a comment photo and returns its public URL, or an error message. */
export const uploadCommentPhoto = async (
  tripId: string,
  commentId: string,
  file: File,
): Promise<{ url: string } | { error: string }> => {
  const path = `${tripId}/${commentId}-${sanitizeFilename(file.name)}`;

  const { error: uploadErr } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
  });
  if (uploadErr) return { error: uploadErr.message || 'Failed to upload photo' };

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
};
