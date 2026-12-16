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
        form { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
        label { font-size: 14px; font-weight: 600; }
        input { border: 1px solid #d4d4d8; border-radius: 8px; padding: 8px 10px; min-width: 220px; }
        button { background: #4f46e5; color: white; border: 0; border-radius: 8px; padding: 8px 12px; font-weight: 600; cursor: pointer; }
        .error { color: #b91c1c; font-size: 14px; width: 100%; }
        .ok { color: #047857; font-size: 14px; width: 100%; }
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
    <section data-testid="newsletter-shadow-host" aria-label="Newsletter" className="space-y-3">
      <h2 className="text-sm font-semibold text-zinc-950">Newsletter</h2>
      <p className="text-sm text-zinc-600">This signup lives inside a shadow DOM root.</p>
      <div ref={hostRef} data-testid="shadow-host" />
      {echo ? <p data-testid="newsletter-subscribed-echo">Subscribed {echo}</p> : null}
    </section>
  );
}
