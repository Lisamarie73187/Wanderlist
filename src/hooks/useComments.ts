import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { uploadCommentPhoto } from '../lib/commentPhotos';
import type { Comment } from '../types';

interface Member {
  user_id: string;
  email: string;
}

interface CommentRow {
  id: string;
  trip_id: string;
  place_id: string;
  author_id: string;
  body: string;
  created_at: string;
  photo_url: string | null;
}

const rowToComment = (row: CommentRow): Comment => ({
  id: row.id,
  tripId: row.trip_id,
  placeId: row.place_id,
  authorId: row.author_id,
  authorEmail: row.author_id,
  body: row.body,
  createdAt: row.created_at,
  photoUrl: row.photo_url ?? undefined,
});

export const useComments = (tripId: string, members: Member[]) => {
  const [comments, setComments] = useState<Comment[]>([]);

  // Fetches only when the trip changes. `members` is joined in at read time
  // (below) instead of being a dependency here — re-running this on every
  // `members` reference change would refetch and clobber optimistic
  // mutations, since `members` gets a new array identity on unrelated
  // trip-state updates in useTripPage.
  useEffect(() => {
    if (!tripId) return;
    supabase
      .from('place_comments')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setComments((data as CommentRow[]).map(rowToComment));
      });
  }, [tripId]);

  const commentsWithAuthors = useMemo(() => comments.map((c) => {
    const member = members.find((m) => m.user_id === c.authorId);
    return member ? { ...c, authorEmail: member.email } : c;
  }), [comments, members]);

  const addComment = async (placeId: string, authorId: string, body: string, photo?: File) => {
    const commentId = crypto.randomUUID();
    const optimistic: Comment = {
      id: commentId,
      tripId,
      placeId,
      authorId,
      authorEmail: authorId,
      body,
      createdAt: new Date().toISOString(),
      photoUrl: photo ? URL.createObjectURL(photo) : undefined,
    };
    setComments((prev) => [...prev, optimistic]);

    const uploadResult = photo ? await uploadCommentPhoto(tripId, commentId, photo) : null;
    if (uploadResult && 'error' in uploadResult) {
      console.error('Comment photo upload failed:', uploadResult.error);
    }
    const resolvedPhotoUrl = uploadResult && 'url' in uploadResult ? uploadResult.url : null;

    const { data: row, error: insertErr } = await supabase.from('place_comments').insert({
      trip_id: tripId,
      place_id: placeId,
      author_id: authorId,
      body,
      photo_url: resolvedPhotoUrl,
    }).select().single();

    if (insertErr) console.error('Failed to save comment:', insertErr.message);

    if (row) {
      setComments((prev) => prev.map((c) => c.id === optimistic.id ? rowToComment(row as CommentRow) : c));
    }
  };

  const updateComment = (id: string, body: string) => {
    setComments((prev) => prev.map((c) => c.id === id ? { ...c, body } : c));
    supabase.from('place_comments').update({ body }).eq('id', id).then(({ error }) => {
      if (error) console.error('Failed to update comment:', error.message);
    });
  };

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
    supabase.from('place_comments').delete().eq('id', id).then(({ error }) => {
      if (error) console.error('Failed to delete comment:', error.message);
    });
  };

  return { comments: commentsWithAuthors, addComment, updateComment, deleteComment };
};
