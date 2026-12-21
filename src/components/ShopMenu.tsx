'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useQA } from '@/context/QAContext';

const AUTO_CLOSE_MS = 3000;

const LINKS = [
  { href: '/catalog', testId: 'shop-menu-all', label: 'All products' },
  { href: '/catalog?category=electronics', testId: 'shop-menu-electronics', label: 'Electronics' },
  { href: '/catalog?category=apparel', testId: 'shop-menu-apparel', label: 'Apparel' },
  { href: '/catalog?category=books', testId: 'shop-menu-books', label: 'Books' },
  { href: '/catalog?category=home-goods', testId: 'shop-menu-home-goods', label: 'Home goods' },
  { href: '/catalog?category=sports', testId: 'shop-menu-sports', label: 'Sports' },
];

export function ShopMenu() {
  const { domId } = useQA();
  const [open, setOpen] = useState(false);
  const pinned = useRef(false);
  const closeTimer = useRef<number | null>(null);
  const buttonId = domId('shop-menu-button');
  const menuId = domId('shop-menu-dropdown');

  const show = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setOpen(true);
  };

  const hide = () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      pinned.current = false;
      setOpen(false);
    }, 200);
  };

  const togglePinned = () => {
    if (open && pinned.current) {
      pinned.current = false;
      setOpen(false);
      return;
    }
    pinned.current = true;
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => {
      pinned.current = false;
      setOpen(false);
    }, AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => () => {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
  }, []);

  return (
    <div
      data-testid="shop-menu"
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          pinned.current = false;
          setOpen(false);
        }
      }}
    >
      <button
        type="button"
        id={buttonId}
        data-testid="shop-menu-button"
        aria-expanded={open}
        aria-haspopup="menu"
        aria-controls={menuId}
        className="rounded-lg px-3 py-2 text-sm font-semibold text-white hover:bg-white/15"
        onClick={togglePinned}
        onFocus={show}
      >
        Shop
      </button>
      {open ? (
        <ul
          id={menuId}
          role="menu"
          data-testid="shop-menu-dropdown"
          aria-labelledby={buttonId}
          className="absolute left-0 z-50 mt-1 w-56 rounded-xl border border-zinc-200 bg-white p-2 shadow-lg"
        >
          {LINKS.map((link) => (
            <li key={link.testId} role="none">
              <Link
                role="menuitem"
                href={link.href}
                data-testid={link.testId}
                className="block rounded-lg px-3 py-2 text-sm text-zinc-800 hover:bg-zinc-100"
                onClick={() => {
                  pinned.current = false;
                  setOpen(false);
                }}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
