import Link from 'next/link';

export default function NotFound() {
  return (
    <main id="main" className="mx-auto max-w-xl px-4 py-24" data-testid="not-found">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-zinc-600">That route is not part of the TestAIdemo storefront.</p>
      <Link href="/" data-testid="not-found-home" className="mt-6 inline-flex rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">
        Back home
      </Link>
    </main>
  );
}
