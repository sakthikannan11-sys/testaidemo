'use client';

import { useEffect, useRef, useState } from 'react';

export function NewsletterShadow() {
  const hostRef = useRef<HTMLDivElement>(null);
  const [echo, setEcho] = useState('');

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const shadow = host.shadowRoot ?? host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `
      <style>
        :host { display: block; }
        form { display: flex; width: 100%; gap: 8px; align-items: center; justify-content: center; margin: 0; }
        label { font-size: 13px; font-weight: 600; color: #eef2ff; white-space: nowrap; }
        input { border: 1px solid #c7d2fe; border-radius: 8px; padding: 6px 10px; width: 100%; max-width: 420px; background: #fff; color: #0f172a; }
        button { background: #fcd34d; color: #1e1b4b; border: 0; border-radius: 8px; padding: 6px 12px; font-weight: 600; cursor: pointer; white-space: nowrap; }
        p { margin: 0; }
        p:empty { display: none; }
        .error { color: #b91c1c; font-size: 13px; width: 100%; }
        .ok { color: #047857; font-size: 13px; width: 100%; }
      </style>
      <form data-testid="shadow-newsletter-form" novalidate>
        <label for="shadow-newsletter-email">Email</label>
        <input id="shadow-newsletter-email" data-testid="shadow-newsletter-email" type="email" placeholder="you@example.com" />
        <button type="submit" data-testid="shadow-newsletter-submit">Subscribe</button>
        <p data-testid="shadow-newsletter-message"></p>
      </form>
    `;
    const form = shadow.querySelector('form');
    const input = shadow.querySelector('input');
    const message = shadow.querySelector('[data-testid="shadow-newsletter-message"]');
    const onSubmit = (event: Event) => {
      event.preventDefault();
      const value = input?.value.trim() ?? '';
      if (!message) return;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        message.textContent = 'Enter a valid email address.';
        message.className = 'error';
        setEcho('');
        return;
      }
      message.textContent = `Subscribed ${value}`;
      message.className = 'ok';
      setEcho(value);
    };
    form?.addEventListener('submit', onSubmit);
    return () => form?.removeEventListener('submit', onSubmit);
  }, []);

  return (
    <section data-testid="newsletter-shadow-host" aria-label="Newsletter" className="space-y-1 text-center">
      <h2 className="text-sm font-semibold leading-4 text-white">Newsletter</h2>
      <p className="text-[11px] leading-4 text-indigo-100">This signup lives inside a shadow DOM root.</p>
      <div ref={hostRef} data-testid="shadow-host" className="mx-auto w-full max-w-3xl" />
      {echo ? <p data-testid="newsletter-subscribed-echo">Subscribed {echo}</p> : null}
    </section>
  );
}
