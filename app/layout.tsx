import type { Metadata } from "next";
import Link from "next/link";
import { CartProvider } from "@/components/cart-provider";
import { CartButton } from "@/components/cart-button";
import { CartPanel } from "@/components/cart-panel";
import { serverShop } from "@/lib/shop";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const store = await serverShop.store.get();
  return { title: { default: store.name, template: `%s | ${store.name}` } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const store = await serverShop.store.get();
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <header className="sticky top-0 z-30 border-b border-stone-200 bg-stone-50/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
              <Link href="/" className="text-lg font-semibold tracking-tight">
                {store.name}
              </Link>
              <CartButton />
            </div>
          </header>
          {store.storeMode !== "live" && (
            <p className="bg-amber-100 px-6 py-2 text-center text-sm text-amber-900">
              Test mode: checkout takes test payments only, and no money moves.
            </p>
          )}
          <main className="mx-auto max-w-6xl px-6 py-10">{children}</main>
          <CartPanel />
        </CartProvider>
      </body>
    </html>
  );
}
