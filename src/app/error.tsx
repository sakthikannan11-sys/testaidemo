'use client';

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24" data-testid="app-error">
      <h1 className="text-3xl font-semibold">Something went wrong</h1>
      <p className="mt-3 text-zinc-600">The page failed to render. Retry the same route.</p>
      <button type="button" data-testid="app-error-reset" className="mt-6 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
