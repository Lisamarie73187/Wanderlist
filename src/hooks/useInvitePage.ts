import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type Status = 'checking' | 'ready' | 'invalid';

export const useInvitePage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripSlug = searchParams.get('trip');

  const [status, setStatus] = useState<Status>('checking');
  const [email, setEmail] = useState('');

  // The invite link carries tokens that supabase-js exchanges for a session on
  // load (detectSessionInUrl). Wait for that before deciding the link is bad.
  useEffect(() => {
    let settled = false;

    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        settled = true;
        setEmail(data.session.user.email ?? '');
        setStatus('ready');
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        settled = true;
        setEmail(session.user.email ?? '');
        setStatus('ready');
      }
    });

    const timer = setTimeout(() => {
      if (!settled) setStatus('invalid');
    }, 3000);

    return () => {
      subscription.unsubscribe();
      clearTimeout(timer);
    };
  }, []);

  const savePassword = async (password: string): Promise<{ error: string } | null> => {
    const { error: updateErr } = await supabase.auth.updateUser({ password });
    if (updateErr) return { error: updateErr.message };

    navigate(tripSlug ? `/trip/${tripSlug}` : '/dashboard', { replace: true });
    return null;
  };

  return { status, email, savePassword };
};
