import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type Status = 'checking' | 'ready' | 'invalid';

export function useInvitePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const tripSlug = searchParams.get('trip');

  const [status, setStatus] = useState<Status>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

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

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setSaving(true);
    setError('');

    const { error: updateErr } = await supabase.auth.updateUser({ password });

    if (updateErr) {
      setError(updateErr.message);
      setSaving(false);
      return;
    }

    navigate(tripSlug ? `/trip/${tripSlug}` : '/dashboard', { replace: true });
  }

  return {
    status, email, password, setPassword,
    confirm, setConfirm, error, saving,
    handleSubmit,
  };
}
