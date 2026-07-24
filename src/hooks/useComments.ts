import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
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
}

const rowToComment = (row: CommentRow, members: Member[]): Comment => {
  const member = members.find((m) => m.user_id === row.author_id);
  return {
    id: row.id,
    tripId: row.trip_id,
    placeId: row.place_id,
    authorId: row.author_id,
    authorEmail: member?.email ?? row.author_id,
    body: row.body,
    createdAt: row.created_at,
  };
};

export const useComments = (tripId: string, members: Member[]) => {
  const [comments, setComments] = useState<Comment[]>([]);

  useEffect(() => {
    if (!tripId) return;
    supabase
      .from('place_comments')
      .select('*')
      .eq('trip_id', tripId)
      .order('created_at', { ascending: true })
      .then(({ data }) => {
        if (data) setComments((data as CommentRow[]).map((r) => rowToComment(r, members)));
      });
  }, [tripId, members]);

  const addComment = (placeId: string, authorId: string, body: string) => {
    const optimistic: Comment = {
      id: crypto.randomUUID(),
      tripId,
      placeId,
      authorId,
      authorEmail: members.find((m) => m.user_id === authorId)?.email ?? authorId,
      body,
      createdAt: new Date().toISOString(),
    };
    setComments((prev) => [...prev, optimistic]);

    supabase.from('place_comments').insert({
      trip_id: tripId,
      place_id: placeId,
      author_id: authorId,
      body,
    }).select().single().then(({ data: row }) => {
      if (row) {
        setComments((prev) => prev.map((c) => c.id === optimistic.id ? rowToComment(row as CommentRow, members) : c));
      }
    });
  };

  const updateComment = (id: string, body: string) => {
    setComments((prev) => prev.map((c) => c.id === id ? { ...c, body } : c));
    supabase.from('place_comments').update({ body }).eq('id', id);
  };

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
    supabase.from('place_comments').delete().eq('id', id);
  };

  return { comments, addComment, updateComment, deleteComment };
};
