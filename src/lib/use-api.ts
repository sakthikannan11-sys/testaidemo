'use client';

import { useCallback } from 'react';
import { fetchJson, type QaRequestOptions } from '@/lib/api-client';
import { useAppState } from '@/context/AppState';
import { useQA } from '@/context/QAContext';

type RequestOptions = RequestInit & {
  persona?: string | null;
  forceError?: boolean;
  auth?: boolean;
};

export function useApi() {
  const qa = useQA();
  const { session } = useAppState();

  const requestQa = useCallback(
    (init: RequestOptions = {}): QaRequestOptions => ({
      latencyMs: qa.latencyMs,
      randomErrors: qa.randomErrors,
      forceError: init.forceError,
      persona: init.persona === undefined ? (session?.username ?? null) : init.persona,
      token: init.auth === false ? null : (session?.token ?? null),
    }),
    [qa.latencyMs, qa.randomErrors, session?.username, session?.token],
  );

  const send = useCallback(
    <T,>(url: string, init: RequestOptions = {}) => {
      const { persona: _persona, forceError: _forceError, auth: _auth, ...rest } = init;
      return fetchJson<T>(url, rest, requestQa(init));
    },
    [requestQa],
  );

  return { fetchJson: send, requestQa };
}
