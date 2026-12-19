import Link from 'next/link';
import { NewsletterShadow } from '@/components/NewsletterShadow';

const linkClass = 'text-sm text-indigo-50 transition hover:text-amber-200';

export function Footer({ locked = false }: { locked?: boolean }) {
  return (
    <footer inert={locked ? true : undefined} data-testid="footer" className="mt-8 bg-gradient-to-r from-indigo-700 via-violet-600 to-fuchsia-600 text-indigo-50">
      <div className="mx-auto w-full max-w-6xl px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-amber-300 text-xs font-bold text-indigo-950">TA</span>
          <p className="text-sm font-semibold text-white">TestAIdemo</p>
        </div>
        <p className="mt-1 text-xs leading-5 text-indigo-100">
          An e-commerce testing sandbox designed for automated testing purposes.
        </p>
        <nav aria-label="Footer" className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
          <Link href="/catalog" data-testid="footer-catalog" className={linkClass}>Catalog</Link>
          <Link href="/cart" className={linkClass}>Cart</Link>
          <Link href="/orders" className={linkClass}>Orders</Link>
          <Link href="/guide" data-testid="footer-guide" className={linkClass}>Test guide</Link>
          <Link href="/login" data-testid="footer-login" className={linkClass}>Log in</Link>
          <Link href="/wishlist" className={linkClass}>Wishlist</Link>
        </nav>
        <p className="mt-2 text-xs text-indigo-100">Mock payments only. Do not enter real card numbers.</p>
        <div className="mt-3">
          <NewsletterShadow />
        </div>
        <div className="mx-auto mt-3 flex w-full max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-white/25 pt-3 text-xs text-indigo-100">
          <p>© 2026 TestAIdemo. Built for testing purposes.</p>
          <p>
            Developed by <span className="font-medium text-amber-200">Sakthi kannan Annan Babu</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
