"use client";

import { useCart } from "./cart-provider";

export function CartButton() {
  const { count, setPanelOpen } = useCart();
  return (
    <button
      type="button"
      onClick={() => setPanelOpen(true)}
      className="relative inline-flex items-center gap-2 rounded-full border border-stone-300 px-4 py-2 text-sm font-medium hover:border-stone-900"
      aria-label={`Cart, ${count} ${count === 1 ? "item" : "items"}`}
    >
      Cart
      <span
        data-testid="cart-count"
        className="inline-flex min-w-6 items-center justify-center rounded-full bg-stone-900 px-1.5 py-0.5 text-xs text-white"
      >
        {count}
      </span>
    </button>
  );
}
