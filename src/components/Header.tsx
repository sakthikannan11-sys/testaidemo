'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShopMenu } from '@/components/ShopMenu';
import { useAppState } from '@/context/AppState';
import { qaStatusLabel, useQA } from '@/context/QAContext';
import { useOverlays } from '@/context/Overlays';

const MENU_CLOSE_DELAY_MS = 3000;

const NAV = [
  { href: '/catalog', testId: 'nav-catalog', label: 'Catalog' },
  { href: '/orders', testId: 'nav-orders', label: 'Orders' },
  { href: '/wishlist', testId: 'nav-wishlist', label: 'Wishlist', count: true },
  { href: '/guide', testId: 'nav-guide', label: 'Test Guide' },
  { href: '/admin/inventory', testId: 'nav-admin', label: 'Admin' },
];

export function Header({ locked = false }: { locked?: boolean }) {
  const pathname = usePathname();
  const { ready, session, cartCount, wishlist, logout, resetApp } = useAppState();
  const qa = useQA();
  const { openCart, openQa, openSupport } = useOverlays();
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const stable = qa.ready && !qa.dynamicIds && qa.latencyMs === 0 && !qa.randomErrors;
  const isAdmin = ready && session?.username === 'admin_user';
  const mobileNav = NAV.filter((item) => item.testId !== 'nav-admin' || isAdmin);

  const cancelMenuClose = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const scheduleMenuClose = () => {
    cancelMenuClose();
    closeTimer.current = window.setTimeout(() => setMobileOpen(false), MENU_CLOSE_DELAY_MS);
  };

  const leaveMenu = (next: EventTarget | null) => {
    if (next instanceof Node && menuRef.current?.contains(next)) return;
    scheduleMenuClose();
  };

  useEffect(() => () => cancelMenuClose(), []);

  return (
    <header inert={locked ? true : undefined} className="sticky top-0 z-40 border-b border-indigo-900 bg-gradient-to-r from-indigo-700 via-violet-600 to-fuchsia-600 text-white shadow-md">
      <a
        href="#main"
        data-testid="skip-to-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <div className="mx-auto flex min-h-16 max-w-7xl flex-wrap items-center gap-x-2 gap-y-1 px-4 py-2">
        <Link href="/" data-testid="logo" className="mr-2 text-base font-semibold tracking-tight text-white">
          Test<span className="text-amber-300">AI</span>demo
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
          <Link href="/catalog" data-testid="nav-catalog" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 hover:bg-white/15">
            Catalog
          </Link>
          <ShopMenu />
          <Link href="/orders" data-testid="nav-orders" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 hover:bg-white/15">
            Orders
          </Link>
          <Link href="/wishlist" data-testid="nav-wishlist" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 hover:bg-white/15">
            Wishlist <span data-testid="wishlist-count">{wishlist.length}</span>
          </Link>
          <Link href="/guide" data-testid="nav-guide" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 hover:bg-white/15">
            Test Guide
          </Link>
          {isAdmin ? (
            <Link href="/admin/inventory" data-testid="nav-admin" className="rounded-lg px-3 py-2 text-sm font-semibold text-white/95 hover:bg-white/15">
              Admin
            </Link>
          ) : null}
        </nav>
        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          <span
            data-testid="persona-badge"
            data-loading={ready ? 'false' : 'true'}
            className="hidden rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 ring-1 ring-indigo-200 sm:inline-flex"
          >
            {ready ? (session ? `Persona · ${session.username}` : 'Persona · guest') : 'Persona · …'}
          </span>
          <span
            data-testid="qa-status-badge"
            data-loading={qa.ready ? 'false' : 'true'}
            className={`hidden rounded-full px-2.5 py-1 text-xs font-semibold md:inline-flex ${stable ? 'bg-zinc-100 text-zinc-700' : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200'}`}
          >
            {qa.ready ? qaStatusLabel(qa) : 'QA · …'}
          </span>
          <button type="button" data-testid="qa-panel-toggle" className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/15" onClick={openQa}>
            <span className="sr-only">Open QA control panel</span>
            <span aria-hidden="true">QA</span>
          </button>
          <button type="button" data-testid="support-open" className="hidden rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/15 sm:inline-flex" onClick={openSupport}>
            Support
          </button>
          <button type="button" data-testid="reset-app-state-btn" className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/15" onClick={resetApp}>
            <span className="sr-only">Reset app state</span>
            <span aria-hidden="true">Reset</span>
          </button>
          <button
            type="button"
            data-testid="cart-button"
            aria-label={`Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}`}
            className="shrink-0 whitespace-nowrap rounded-lg bg-amber-300 px-3 py-2 text-sm font-semibold text-amber-950"
            onClick={() => {
              if (pathname === '/cart') {
                document.querySelector('[data-testid="cart-page-title"]')?.scrollIntoView();
                return;
              }
              openCart();
            }}
          >
            Cart <span data-testid="cart-count">{cartCount}</span>
          </button>
          {session ? (
            <button type="button" data-testid="nav-logout" className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/15" onClick={logout}>
              Log out
            </button>
          ) : (
            <Link href="/login" data-testid="nav-login" className="rounded-lg px-2 py-2 text-sm font-semibold text-amber-200 hover:bg-white/15">
              Log in
            </Link>
          )}
          <div
            ref={menuRef}
            className="relative"
            onMouseEnter={cancelMenuClose}
            onMouseLeave={(event) => leaveMenu(event.relatedTarget)}
            onFocus={cancelMenuClose}
            onBlur={(event) => leaveMenu(event.relatedTarget)}
          >
            <button
              type="button"
              data-testid="mobile-menu-toggle"
              className="shrink-0 whitespace-nowrap rounded-lg px-2 py-2 text-sm font-semibold text-white hover:bg-white/15"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navigation"
              onClick={() => {
                cancelMenuClose();
                setMobileOpen((value) => !value);
              }}
            >
              Menu
            </button>
            {mobileOpen ? (
              <nav
                id="mobile-navigation"
                aria-label="Mobile"
                data-testid="mobile-nav"
                className="absolute right-0 z-50 mt-2 w-56 rounded-xl border border-indigo-100 bg-white p-2 text-zinc-900 shadow-lg"
                onMouseEnter={cancelMenuClose}
              >
                {mobileNav.map((item) => (
                  <Link
                    key={item.testId}
                    href={item.href}
                    data-testid={item.testId.replace('nav-', 'mobile-nav-')}
                    className="block rounded-lg px-3 py-2 text-sm font-semibold text-zinc-800 hover:bg-indigo-50"
                    onClick={() => setMobileOpen(false)}
                  >
                    {item.label}
                  </Link>
                ))}
                <Link href="/catalog?category=electronics" data-testid="mobile-nav-electronics" className="block rounded-lg px-3 py-2 text-sm font-semibold text-sky-700 hover:bg-sky-50" onClick={() => setMobileOpen(false)}>
                  Electronics
                </Link>
                <Link href="/catalog?category=apparel" data-testid="mobile-nav-apparel" className="block rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50" onClick={() => setMobileOpen(false)}>
                  Apparel
                </Link>
                <Link href="/catalog?category=books" data-testid="mobile-nav-books" className="block rounded-lg px-3 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-50" onClick={() => setMobileOpen(false)}>
                  Books
                </Link>
                <Link href="/catalog?category=home-goods" data-testid="mobile-nav-home-goods" className="block rounded-lg px-3 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50" onClick={() => setMobileOpen(false)}>
                  Home goods
                </Link>
                <Link href="/catalog?category=sports" data-testid="mobile-nav-sports" className="block rounded-lg px-3 py-2 text-sm font-semibold text-violet-700 hover:bg-violet-50" onClick={() => setMobileOpen(false)}>
                  Sports
                </Link>
                <button type="button" data-testid="mobile-support-open" className="block w-full rounded-lg px-3 py-2 text-left text-sm font-semibold text-zinc-800 hover:bg-indigo-50" onClick={() => { setMobileOpen(false); openSupport(); }}>
                  Support
                </button>
                <p data-testid="mobile-persona-badge" className="px-3 py-2 text-xs font-semibold text-indigo-800 sm:hidden">
                  {ready ? (session ? `Persona · ${session.username}` : 'Persona · guest') : 'Persona · …'}
                </p>
              </nav>
            ) : null}
          </div>
        </div>
      </div>
    </header>
  );
}
