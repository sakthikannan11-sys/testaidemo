'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { ApiError } from '@/lib/api-client';
import { buttonPrimary, cardClass } from '@/lib/classes';
import { DEMO_PASSWORD } from '@/lib/constants';
import { isPersona, PERSONAS } from '@/lib/personas';
import { usePageTitle } from '@/lib/use-page-title';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import { useAppState } from '@/context/AppState';
import { Banner, TextField } from '@/components/Fields';

function safeNext(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/catalog';
  return value;
}

function LoginForm() {
  usePageTitle('Log in');
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = safeNext(searchParams.get('next'));
  const { fetchJson } = useApi();
  const { domId } = useQA();
  const { login } = useAppState();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const quickLogins = [
    ...PERSONAS.filter((persona) => persona.username === 'admin_user'),
    ...PERSONAS.filter((persona) => persona.username !== 'admin_user'),
  ];

  async function signIn(nextUsername: string, nextPassword: string) {
    setPending(true);
    setError(null);
    setUsername(nextUsername);
    setPassword(nextPassword);
    try {
      const session = await fetchJson<{ username: string; token: string; displayName: string }>('/api/auth/login', {
        method: 'POST',
        auth: false,
        persona: isPersona(nextUsername) ? nextUsername : null,
        body: JSON.stringify({ username: nextUsername, password: nextPassword }),
      });
      login(session);
      router.push(next);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : 'Login failed.');
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-5xl gap-8 lg:grid-cols-[1.1fr_0.9fr]">
      <section className={`${cardClass} p-6 sm:p-8`}>
        <h1 className="text-3xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-sm text-zinc-600">Sign in with a built-in persona. Every password is the same.</p>
        {searchParams.get('next') ? (
          <p data-testid="login-redirect-note" className="mt-4 text-sm font-medium text-indigo-800">
            Sign in to continue.
          </p>
        ) : null}
        <form
          data-testid="login-form"
          className="mt-6 space-y-4"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void signIn(username, password);
          }}
        >
          {error ? <Banner testId="login-error-banner" tone="error">{error}</Banner> : null}
          <TextField testId="login-username" label="Username" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
          <TextField testId="login-password" label="Password" type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          <p data-testid="login-password-hint" className="text-sm text-zinc-600">
            Password for every persona: <span className="font-mono font-semibold">{DEMO_PASSWORD}</span>
          </p>
          <p data-testid="login-admin-credentials" className="text-sm text-zinc-600">
            Admin username: <span className="font-mono font-semibold">admin_user</span>
          </p>
          <button id={domId('login-submit')} type="submit" data-testid="login-submit" className={buttonPrimary} disabled={pending}>
            {pending ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </section>
      <section aria-label="Quick login" className="space-y-3">
        <h2 className="text-lg font-semibold">Quick login</h2>
        {quickLogins.map((persona) => (
          <button
            key={persona.username}
            type="button"
            data-testid={`quick-login-${persona.username}`}
            className={`${cardClass} block w-full px-4 py-3 text-left hover:border-indigo-300`}
            disabled={pending}
            onClick={() => void signIn(persona.username, persona.password)}
          >
            <span className="block font-semibold">{persona.username}</span>
            <span className="mt-1 block text-sm text-zinc-600">{persona.summary}</span>
          </button>
        ))}
      </section>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p data-testid="login-loading">Loading login…</p>}>
      <LoginForm />
    </Suspense>
  );
}
