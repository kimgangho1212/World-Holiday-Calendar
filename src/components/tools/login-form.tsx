'use client';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { createBrowserSupabase } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';

export function LoginForm() {
  const t = useTranslations('auth');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sent' | 'error'>('idle');
  const sb = createBrowserSupabase();
  if (!sb) return <p className="rounded-lg bg-muted p-3 text-sm">{t('notConfigured')}</p>;
  const redirectTo = `${window.location.origin}/auth/callback`;
  return (
    <div className="space-y-4">
      <form
        className="space-y-2"
        onSubmit={async (e) => {
          e.preventDefault();
          const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
          setState(error ? 'error' : 'sent');
        }}
      >
        <Label htmlFor="email">{t('email')}</Label>
        <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        <Button type="submit" className="w-full">{t('sendLink')}</Button>
      </form>
      <Button variant="outline" className="w-full" onClick={() => sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo } })}>
        {t('google')}
      </Button>
      {state === 'sent' && <p className="text-sm text-observance">{t('linkSent')}</p>}
      {state === 'error' && <p className="text-sm text-holiday">{t('error')}</p>}
    </div>
  );
}
