import Link from 'next/link';
import { NewsletterShadow } from '@/components/NewsletterShadow';

const linkClass = 'text-sm text-slate-300 transition hover:text-white';

export function Footer({ locked = false }: { locked?: boolean }) {
  return (
    <footer inert={locked ? true : undefined} data-testid="footer" className="mt-8 bg-[#0b1220] text-slate-300">
      <div className="mx-auto flex max-w-5xl flex-col items-center px-6 py-4 text-center">
        <div className="flex items-center justify-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-teal-400 text-xs font-bold text-slate-950">TA</span>
          <p className="text-sm font-semibold text-white">TestAIdemo</p>
        </div>
        <p className="mt-1 text-xs leading-5 text-slate-400">
          An e-commerce testing sandbox designed for automated testing purposes.
        </p>
        <nav aria-label="Footer" className="mt-3 flex flex-wrap items-center justify-center gap-x-5 gap-y-1">
          <Link href="/catalog" data-testid="footer-catalog" className={linkClass}>Catalog</Link>
          <Link href="/cart" className={linkClass}>Cart</Link>
          <Link href="/orders" className={linkClass}>Orders</Link>
          <Link href="/guide" data-testid="footer-guide" className={linkClass}>Test guide</Link>
          <Link href="/login" data-testid="footer-login" className={linkClass}>Log in</Link>
          <Link href="/wishlist" className={linkClass}>Wishlist</Link>
        </nav>
        <p className="mt-2 text-xs text-slate-400">Mock payments only. Do not enter real card numbers.</p>
        <div className="mt-3">
          <NewsletterShadow />
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 border-t border-white/10 pt-3 text-xs text-slate-400">
          <p>© 2026 TestAIdemo. Built for testing purposes.</p>
          <p>
            Developed by <span className="font-medium text-teal-300">Sakthi kannan Annan Babu</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
