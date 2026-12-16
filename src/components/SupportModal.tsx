'use client';

import { useState } from 'react';
import { useRef } from 'react';
import { ApiError } from '@/lib/api-client';
import { buttonPrimary, buttonSecondary, inputClass, labelClass } from '@/lib/classes';
import { useDialogBehavior } from '@/lib/use-dialog';
import { useApi } from '@/lib/use-api';
import { useQA } from '@/context/QAContext';
import { useOverlays } from '@/context/Overlays';
import { Banner } from '@/components/Fields';

const TOPICS = [
  { value: 'order', label: 'Order' },
  { value: 'payment', label: 'Payment' },
  { value: 'automation', label: 'Automation' },
  { value: 'other', label: 'Other' },
];

export function SupportModal() {
  const { supportOpen, closeSupport } = useOverlays();
  const { domId } = useQA();
  const { fetchJson } = useApi();
  const ref = useRef<HTMLDivElement>(null);
  const titleId = domId('support-title');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState<string | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  useDialogBehavior(supportOpen, ref, closeSupport);

  if (!supportOpen) return null;

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setBanner(null);
    setErrors({});
    try {
      const result = await fetchJson<{ ticketId: string }>('/api/support', {
        method: 'POST',
        auth: false,
        body: JSON.stringify({ name, email, topic, message }),
      });
      setTicketId(result.ticketId);
    } catch (caught) {
      if (caught instanceof ApiError) {
        setBanner(caught.message);
        setErrors(caught.fields ?? {});
      } else {
        setBanner('Support request failed.');
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <div data-testid="support-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 p-4" onClick={closeSupport}>
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        id={domId('support-modal')}
        data-testid="support-modal"
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} data-testid="support-title" className="text-lg font-semibold">
            Contact support
          </h2>
          <button type="button" data-testid="support-close" className={buttonSecondary} onClick={closeSupport}>
            Close
          </button>
        </div>
        {ticketId ? (
          <div data-testid="support-success" className="mt-5 space-y-2">
            <p>Support request received.</p>
            <p>
              Ticket <strong data-testid="support-ticket-id">{ticketId}</strong>
            </p>
          </div>
        ) : (
          <form className="mt-5 space-y-4" onSubmit={onSubmit} noValidate>
            {banner ? <Banner testId="support-error-banner" tone="error">{banner}</Banner> : null}
            <div>
              <label htmlFor={domId('support-name')} className={labelClass} data-testid="support-name-label">Name</label>
              <input id={domId('support-name')} data-testid="support-name" className={inputClass} value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
              {errors.name ? <p role="alert" data-testid="support-name-error" className="mt-1 text-sm text-red-700">{errors.name}</p> : null}
            </div>
            <div>
              <label htmlFor={domId('support-email')} className={labelClass} data-testid="support-email-label">Email</label>
              <input id={domId('support-email')} data-testid="support-email" className={inputClass} value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" />
              {errors.email ? <p role="alert" data-testid="support-email-error" className="mt-1 text-sm text-red-700">{errors.email}</p> : null}
            </div>
            <div>
              <label htmlFor={domId('support-topic')} className={labelClass} data-testid="support-topic-label">Topic</label>
              <select id={domId('support-topic')} data-testid="support-topic" className={inputClass} value={topic} onChange={(event) => setTopic(event.target.value)}>
                <option value="">Select a topic</option>
                {TOPICS.map((item) => (
                  <option key={item.value} value={item.value}>{item.label}</option>
                ))}
              </select>
              {errors.topic ? <p role="alert" data-testid="support-topic-error" className="mt-1 text-sm text-red-700">{errors.topic}</p> : null}
            </div>
            <div>
              <label htmlFor={domId('support-message')} className={labelClass} data-testid="support-message-label">Message</label>
              <textarea id={domId('support-message')} data-testid="support-message" className={inputClass} rows={4} value={message} onChange={(event) => setMessage(event.target.value)} />
              {errors.message ? <p role="alert" data-testid="support-message-error" className="mt-1 text-sm text-red-700">{errors.message}</p> : null}
            </div>
            <button type="submit" data-testid="support-submit" className={buttonPrimary} disabled={pending}>
              {pending ? 'Sending…' : 'Send message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
