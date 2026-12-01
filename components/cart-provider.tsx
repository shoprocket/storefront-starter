"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { ShoprocketCore, ShoprocketError, type Cart } from "@shoprocket/core";
import { PUBLISHABLE_KEY } from "@/lib/config";

const TOKEN_KEY = "shoprocket:cart-token";

/**
 * The browser's ONE Shoprocket client. Every cart call on the page goes through it, so the badge,
 * the cart panel and the checkout drawer always agree. Created on first use, in the browser only.
 */
let browserShop: ShoprocketCore | null = null;
let paymentReturnHandled = false;
function shop(): ShoprocketCore {
  if (!browserShop) {
    browserShop = new ShoprocketCore({
      publicKey: PUBLISHABLE_KEY,
      cartToken: localStorage.getItem(TOKEN_KEY) ?? undefined,
    });
    // Every cart this client receives (ours, or one the checkout drawer changed) lands here.
    // After an order the client moves to a fresh cart, so the token is saved again each time.
    browserShop.cart.onChange(() => {
      const token = browserShop?.getCartToken();
      if (token) localStorage.setItem(TOKEN_KEY, token);
    });
  }
  return browserShop;
}

type CartState = {
  cart: Cart | null;
  /** How many units are in the cart: the badge. */
  count: number;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  busy: boolean;
  error: string | null;
  addItem: (variantId: string, quantity?: number) => Promise<boolean>;
  updateItem: (itemId: string, quantity: number) => Promise<void>;
  removeItem: (itemId: string) => Promise<void>;
  checkout: () => Promise<void>;
};

const CartContext = createContext<CartState | null>(null);

export function useCart(): CartState {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

function messageOf(err: unknown): string {
  if (err instanceof ShoprocketError) return err.message;
  return "Something went wrong. Please try again.";
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart | null>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const client = shop();
    const off = client.cart.onChange(setCart);
    // Only read the cart when this browser already has one: reading creates a cart otherwise.
    if (localStorage.getItem(TOKEN_KEY)) {
      client.cart.get().catch((err) => {
        // Only a cart the API no longer knows (expired, or another store's) is dropped. A network
        // blip keeps the token, so the next visit still finds the cart.
        if (err instanceof ShoprocketError && (err.status === 404 || err.status === 401 || err.status === 403)) {
          localStorage.removeItem(TOKEN_KEY);
        }
      });
    }
    // Back from a payment page (PayPal, a bank redirect): reopen the drawer to show the outcome.
    if (!paymentReturnHandled && window.location.hash.startsWith("#!/payment-return")) {
      paymentReturnHandled = true;
      client.cart.openCheckout().catch((err) => setError(messageOf(err)));
    }
    return off;
  }, []);

  const run = useCallback(async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await fn();
      return true;
    } catch (err) {
      setError(messageOf(err));
      return false;
    } finally {
      setBusy(false);
    }
  }, []);

  const value = useMemo<CartState>(
    () => ({
      cart,
      count: cart?.itemCount ?? 0,
      panelOpen,
      setPanelOpen,
      busy,
      error,
      addItem: async (variantId, quantity = 1) => {
        const ok = await run(() => shop().cart.addItem({ variantId, quantity, sourceUrl: window.location.href }));
        if (ok) setPanelOpen(true);
        return ok;
      },
      updateItem: async (itemId, quantity) => {
        await run(() => (quantity > 0 ? shop().cart.updateItem(itemId, quantity) : shop().cart.removeItem(itemId)));
      },
      removeItem: async (itemId) => {
        await run(() => shop().cart.removeItem(itemId));
      },
      // The store's own checkout, in a drawer on this page. Never build a card form: the drawer
      // takes every payment method the store offers, and the order lands in the store.
      checkout: async () => {
        await run(async () => {
          setPanelOpen(false);
          await shop().cart.openCheckout();
        });
      },
    }),
    [cart, panelOpen, busy, error, run],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
