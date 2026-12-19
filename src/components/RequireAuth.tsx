'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppState } from '@/context/AppState';

export function RequireAuth({ children }: { children: React.ReactNode }) {
  const { ready, session } = useAppState();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!ready || session) return;
    router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [ready, session, pathname, router]);

  if (!ready || !session) {
    return <p data-testid="auth-loading">Loading session…</p>;
  }

  return children;
}

export function RequireAdmin({ children }: { children: React.ReactNode }) {
  const { ready, session } = useAppState();
  const router = useRouter();
  const pathname = usePathname();
  const isAdmin = session?.username === 'admin_user';

  useEffect(() => {
    if (!ready) return;
    if (!session) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!isAdmin) router.replace('/catalog');
  }, [ready, session, isAdmin, pathname, router]);

  if (!ready || !isAdmin) {
    return <p data-testid="auth-loading">Loading session…</p>;
  }

  return children;
}
