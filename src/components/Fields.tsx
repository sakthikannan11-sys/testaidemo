'use client';

import { useQA } from '@/context/QAContext';
import { inputClass, labelClass } from '@/lib/classes';

type TextFieldProps = {
  testId: string;
  label: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

export function TextField({ testId, label, error, className, ...props }: TextFieldProps) {
  const { domId } = useQA();
  const id = domId(testId);
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={labelClass} data-testid={`${testId}-label`}>
        {label}
      </label>
      <input
        id={id}
        data-testid={testId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${className ?? ''}`}
        {...props}
      />
      {error ? (
        <p id={errorId} role="alert" data-testid={`${testId}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

type SelectFieldProps = {
  testId: string;
  label: string;
  error?: string;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>;

export function SelectField({ testId, label, error, children, className, ...props }: SelectFieldProps) {
  const { domId } = useQA();
  const id = domId(testId);
  const errorId = `${id}-error`;

  return (
    <div>
      <label htmlFor={id} className={labelClass} data-testid={`${testId}-label`}>
        {label}
      </label>
      <select
        id={id}
        data-testid={testId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${inputClass} ${className ?? ''}`}
        {...props}
      >
        {children}
      </select>
      {error ? (
        <p id={errorId} role="alert" data-testid={`${testId}-error`} className="mt-1 text-sm text-red-700">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function Banner({
  testId,
  tone,
  children,
}: {
  testId: string;
  tone: 'error' | 'success' | 'info';
  children: React.ReactNode;
}) {
  const tones = {
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
    info: 'border-indigo-200 bg-indigo-50 text-indigo-950',
  };

  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      data-testid={testId}
      className={`rounded-xl border px-4 py-3 text-sm ${tones[tone]}`}
    >
      {children}
    </div>
  );
}
