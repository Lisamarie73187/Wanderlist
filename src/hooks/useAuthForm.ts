import { useState } from 'react';
import { supabase } from '../lib/supabase';
import type { User } from '@supabase/supabase-js';

type Mode = 'login' | 'signup';

export const useAuthForm = () => {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (): Promise<User | null> => {
    setLoading(true);
    setError('');

    const { data, error: authErr } = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });

    if (authErr || !data.user) {
      setError(authErr?.message ?? 'Authentication failed');
      setLoading(false);
      return null;
    }

    setLoading(false);
    return data.user;
  };

  const toggleMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login');
    setError('');
  };

  return {
    mode, email, setEmail, password, setPassword,
    error, setError, loading, submit, toggleMode,
  };
};
