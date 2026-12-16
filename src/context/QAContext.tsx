'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { QA_STORAGE_KEY } from '@/lib/storage';

export type LatencyMs = 0 | 1500 | 4000;

type QaContextValue = {
  ready: boolean;
  dynamicIds: boolean;
  latencyMs: LatencyMs;
  randomErrors: boolean;
  idSeed: string;
  setDynamicIds: (value: boolean) => void;
  setLatencyMs: (value: LatencyMs) => void;
  setRandomErrors: (value: boolean) => void;
  shuffleIds: () => void;
  domId: (testId: string) => string;
};

const QaContext = createContext<QaContextValue | null>(null);

function randomSeed() {
  return Math.random().toString(36).slice(2, 8).padEnd(6, 'x');
}

function isLatency(value: number): value is LatencyMs {
  return value === 0 || value === 1500 || value === 4000;
}

export function qaStatusLabel(state: { dynamicIds: boolean; latencyMs: number; randomErrors: boolean }) {
  if (!state.dynamicIds && state.latencyMs === 0 && !state.randomErrors) return 'QA · stable';
  const parts = ['QA'];
  if (state.dynamicIds) parts.push('dynamic ids');
  if (state.latencyMs > 0) parts.push(`${state.latencyMs}ms`);
  if (state.randomErrors) parts.push('500s');
  return parts.join(' · ');
}

export function QAProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  const [dynamicIds, setDynamicIds] = useState(false);
  const [latencyMs, setLatencyMsState] = useState<LatencyMs>(0);
  const [randomErrors, setRandomErrors] = useState(false);
  const [idSeed, setIdSeed] = useState('stable');
  const [shuffleNonce, setShuffleNonce] = useState(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(QA_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { version?: number; dynamicIds?: boolean; latencyMs?: number; randomErrors?: boolean };
        if (parsed.version === 1) {
          setDynamicIds(Boolean(parsed.dynamicIds));
          setLatencyMsState(typeof parsed.latencyMs === 'number' && isLatency(parsed.latencyMs) ? parsed.latencyMs : 0);
          setRandomErrors(Boolean(parsed.randomErrors));
        }
      }
    } catch {
      setDynamicIds(false);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    localStorage.setItem(
      QA_STORAGE_KEY,
      JSON.stringify({ version: 1, dynamicIds, latencyMs, randomErrors }),
    );
  }, [ready, dynamicIds, latencyMs, randomErrors]);

  useEffect(() => {
    if (!dynamicIds) {
      setIdSeed('stable');
      return;
    }
    setIdSeed(randomSeed());
  }, [dynamicIds, pathname, shuffleNonce]);

  useEffect(() => {
    document.body.dataset.qaReady = ready ? 'true' : 'false';
    document.body.dataset.qaDynamicIds = String(dynamicIds);
    document.body.dataset.qaLatency = String(latencyMs);
    document.body.dataset.qaRandomErrors = String(randomErrors);
    document.body.dataset.qaIdSeed = idSeed;
  }, [ready, dynamicIds, latencyMs, randomErrors, idSeed]);

  const domId = useCallback(
    (testId: string) => (dynamicIds && idSeed !== 'stable' ? `${testId}__${idSeed}` : testId),
    [dynamicIds, idSeed],
  );

  const value = useMemo<QaContextValue>(
    () => ({
      ready,
      dynamicIds,
      latencyMs,
      randomErrors,
      idSeed,
      setDynamicIds,
      setLatencyMs: setLatencyMsState,
      setRandomErrors,
      shuffleIds: () => setShuffleNonce((nonce) => nonce + 1),
      domId,
    }),
    [ready, dynamicIds, latencyMs, randomErrors, idSeed, domId],
  );

  return <QaContext.Provider value={value}>{children}</QaContext.Provider>;
}

export function useQA() {
  const context = useContext(QaContext);
  if (!context) throw new Error('useQA must be used within QAProvider');
  return context;
}
