import type { Metadata } from 'next';
import { Providers } from '@/components/Providers';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'TestAIdemo — Your Playground for Automated Testing',
    template: '%s · TestAIdemo',
  },
  description:
    'A realistic, captcha-free e-commerce sandbox for practicing UI, API, and end-to-end automation.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-gradient-to-br from-amber-50 via-rose-50 to-sky-100 text-zinc-950 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
