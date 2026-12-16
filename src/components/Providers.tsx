'use client';

import { useEffect } from 'react';
import { AppStateProvider, useAppState } from '@/context/AppState';
import { OverlayProvider } from '@/context/Overlays';
import { QAProvider, useQA } from '@/context/QAContext';

function ReadyFlag() {
  const qa = useQA();
  const app = useAppState();

  useEffect(() => {
    document.body.dataset.appReady = qa.ready && app.ready ? 'true' : 'false';
  }, [qa.ready, app.ready]);

  return null;
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <QAProvider>
      <AppStateProvider>
        <OverlayProvider>
          <ReadyFlag />
          {children}
        </OverlayProvider>
      </AppStateProvider>
    </QAProvider>
  );
}
