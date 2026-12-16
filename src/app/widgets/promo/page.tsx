'use client';

export default function PromoWidgetPage() {
  return (
    <main data-testid="iframe-promo-root" className="bg-indigo-700 px-4 py-4 text-white">
      <p data-testid="iframe-promo-text" className="text-sm font-medium">
        Free shipping on orders of $75 or more. Use code SAVE10.
      </p>
      <button
        type="button"
        data-testid="iframe-promo-cta"
        className="mt-3 rounded-lg bg-white px-3 py-2 text-sm font-semibold text-indigo-800"
        onClick={() => {
          window.parent.postMessage({ source: 'testaidemo-promo', code: 'SAVE10' }, window.location.origin);
        }}
      >
        Send SAVE10 to the page
      </button>
    </main>
  );
}
