'use client';

import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { PageDelay } from '@/components/PageDelay';
import { CartDrawer, QAPanel, Toast } from '@/components/Overlays';
import { SupportModal } from '@/components/SupportModal';
import { useOverlays } from '@/context/Overlays';

export function StoreShell({ children }: { children: React.ReactNode }) {
  const { cartOpen, qaOpen, supportOpen } = useOverlays();
  const locked = cartOpen || qaOpen || supportOpen;

  return (
    <div className="flex min-h-screen flex-col">
      <Header locked={locked} />
      <PageDelay />
      <main id="main" inert={locked ? true : undefined} className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
        {children}
      </main>
      <Footer locked={locked} />
      <CartDrawer />
      <QAPanel />
      <SupportModal />
      <Toast />
    </div>
  );
}
