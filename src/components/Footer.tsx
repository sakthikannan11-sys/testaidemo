import Link from 'next/link';
import { NewsletterShadow } from '@/components/NewsletterShadow';

export function Footer({ locked = false }: { locked?: boolean }) {
  return (
    <footer inert={locked ? true : undefined} data-testid="footer" className="mt-16 border-t border-indigo-900 bg-gradient-to-r from-indigo-950 via-violet-900 to-fuchsia-900 text-indigo-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-[1.4fr_1fr]">
        <div className="rounded-2xl bg-white p-4 text-zinc-950">
          <NewsletterShadow />
        </div>
        <div>
          <p className="text-sm font-semibold text-amber-200">TestAIdemo</p>
          <p className="mt-2 max-w-sm text-sm text-indigo-100">
            Mock payments only. Do not enter real card numbers. Built for testing purposes.
          </p>
          <nav aria-label="Footer" className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
            <Link href="/catalog" data-testid="footer-catalog" className="text-amber-200">Catalog</Link>
            <Link href="/guide" data-testid="footer-guide" className="text-amber-200">Test guide</Link>
            <Link href="/login" data-testid="footer-login" className="text-amber-200">Log in</Link>
          </nav>
          <p className="mt-6 text-xs text-indigo-200">© 2026 TestAIdemo. Captcha-free on purpose.</p>
        </div>
      </div>
    </footer>
  );
}
