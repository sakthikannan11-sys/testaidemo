import Link from 'next/link';
import { NewsletterShadow } from '@/components/NewsletterShadow';

export function Footer({ locked = false }: { locked?: boolean }) {
  return (
    <footer inert={locked ? true : undefined} data-testid="footer" className="mt-16 border-t border-zinc-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr]">
        <NewsletterShadow />
        <div>
          <p className="text-sm font-semibold text-zinc-950">TestAIdemo</p>
          <p className="mt-2 max-w-sm text-sm text-zinc-600">
            Mock payments only. Do not enter real card numbers. Built for testing purposes.
          </p>
          <nav aria-label="Footer" className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/catalog" data-testid="footer-catalog" className="text-indigo-700">Catalog</Link>
            <Link href="/guide" data-testid="footer-guide" className="text-indigo-700">Test guide</Link>
            <Link href="/login" data-testid="footer-login" className="text-indigo-700">Log in</Link>
          </nav>
          <p className="mt-6 text-xs text-zinc-500">© 2026 TestAIdemo. Captcha-free on purpose.</p>
        </div>
      </div>
    </footer>
  );
}
