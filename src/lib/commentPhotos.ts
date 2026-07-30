import { supabase } from './supabase';

const BUCKET = 'comment-photos';

/** Uploads a comment photo and returns its public URL, or an error message. */
export const uploadCommentPhoto = async (
  tripId: string,
  commentId: string,
  file: File,
): Promise<{ url: string } | { error: string }> => {
  const path = `${tripId}/${commentId}-${file.name}`;

  const { error: uploadErr } = await supabase.storage.from(BUCKET).upload(path, file, {
    upsert: true,
  });
  if (uploadErr) return { error: uploadErr.message || 'Failed to upload photo' };

  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
  return { url: data.publicUrl };
};
