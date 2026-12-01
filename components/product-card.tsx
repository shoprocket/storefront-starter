import Link from "next/link";
import { priceDisplay, productInStock, type Product } from "@shoprocket/core";
import { formatMoney } from "@/lib/money";

export function ProductCard({ product, currency }: { product: Product; currency: string }) {
  const image = product.images[0];
  const price = priceDisplay(product);
  const inStock = productInStock(product);
  return (
    <Link href={`/products/${product.slug}`} className="group block" data-testid="product-card">
      <div className="aspect-square overflow-hidden rounded-lg bg-stone-100">
        {image && (
          <img
            src={image.urls.card}
            srcSet={`${image.urls.card} 1x, ${image.urls.card2x} 2x`}
            alt={image.alt ?? product.name}
            loading="lazy"
            className="h-full w-full object-cover transition group-hover:scale-105"
          />
        )}
      </div>
      <h3 className="mt-3 font-medium">{product.name}</h3>
      <p className="text-sm text-stone-600">
        {price ? `${price.from ? "From " : ""}${formatMoney(price.amount, currency)}` : "Price on request"}
        {!inStock && <span className="ml-2 text-stone-400">Sold out</span>}
      </p>
    </Link>
  );
}
