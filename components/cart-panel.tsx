"use client";

import { useEffect } from "react";
import { formatMoney } from "@/lib/money";
import { useCart } from "./cart-provider";

/** The mini cart: lines, quantities, subtotal, and a Checkout button that opens the store's checkout. */
export function CartPanel() {
  const { cart, panelOpen, setPanelOpen, busy, error, updateItem, removeItem, checkout } = useCart();

  useEffect(() => {
    if (!panelOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPanelOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [panelOpen, setPanelOpen]);

  if (!panelOpen) return null;
  const items = cart?.items ?? [];
  const currency = cart?.currencyCode ?? "USD";

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Cart">
      <button type="button" aria-label="Close cart" className="absolute inset-0 bg-black/30" onClick={() => setPanelOpen(false)} />
      <aside className="relative flex h-full w-full max-w-md flex-col bg-white shadow-xl">
        <header className="flex items-center justify-between border-b border-stone-200 px-6 py-4">
          <h2 className="text-lg font-semibold">Your cart</h2>
          <button type="button" onClick={() => setPanelOpen(false)} className="text-sm text-stone-500 hover:text-stone-900">
            Close
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <p className="text-stone-500">Your cart is empty.</p>
          ) : (
            <ul className="divide-y divide-stone-200">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4" data-testid="cart-line">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt="" className="h-20 w-20 flex-none rounded-md bg-stone-100 object-cover" />
                  ) : (
                    <div className="h-20 w-20 flex-none rounded-md bg-stone-100" />
                  )}
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-medium">{item.name}</p>
                    {item.variantName && <p className="text-sm text-stone-500">{item.variantName}</p>}
                    <div className="mt-auto flex items-center justify-between pt-2">
                      <div className="flex items-center rounded-full border border-stone-300">
                        <button type="button" disabled={busy} aria-label="One fewer" className="px-3 py-1 disabled:opacity-40" onClick={() => updateItem(item.id, item.quantity - 1)}>
                          -
                        </button>
                        <span className="min-w-6 text-center text-sm">{item.quantity}</span>
                        <button type="button" disabled={busy} aria-label="One more" className="px-3 py-1 disabled:opacity-40" onClick={() => updateItem(item.id, item.quantity + 1)}>
                          +
                        </button>
                      </div>
                      <span className="text-sm font-medium">{formatMoney(item.subtotal, currency)}</span>
                    </div>
                    <button type="button" disabled={busy} className="mt-1 self-start text-xs text-stone-500 underline disabled:opacity-40" onClick={() => removeItem(item.id)}>
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <footer className="border-t border-stone-200 px-6 py-4">
          {error && <p className="mb-3 text-sm text-red-700" role="alert">{error}</p>}
          <div className="mb-4 flex justify-between text-base font-medium">
            <span>Subtotal</span>
            <span>{formatMoney(cart?.totals.subtotal ?? 0, currency)}</span>
          </div>
          <button
            type="button"
            disabled={busy || items.length === 0}
            onClick={checkout}
            className="w-full rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 disabled:opacity-40"
          >
            Checkout
          </button>
          <p className="mt-2 text-center text-xs text-stone-500">Shipping and taxes are worked out at checkout.</p>
        </footer>
      </aside>
    </div>
  );
}
