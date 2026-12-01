import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShoprocketError, type CatalogProduct } from "@shoprocket/core";
import { ProductForm } from "@/components/product-form";
import { serverShop } from "@/lib/shop";

export const revalidate = 60;

async function load(slug: string): Promise<CatalogProduct> {
  try {
    return await serverShop.products.get(slug);
  } catch (err) {
    if (err instanceof ShoprocketError && err.status === 404) notFound();
    throw err;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const product = await load((await params).slug);
  return { title: product.seoTitle || product.name, description: product.seoDescription || product.summary || undefined };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [product, store] = await Promise.all([load(slug), serverShop.store.get()]);
  const [first, ...rest] = product.images;

  return (
    <div>
      <Link href="/" className="text-sm text-stone-500 hover:text-stone-900">
        &larr; All products
      </Link>
      <div className="mt-6 grid gap-10 md:grid-cols-2">
        <div className="space-y-4">
          {first && (
            <img src={first.urls.gallery} srcSet={`${first.urls.gallery} 1x, ${first.urls.gallery2x} 2x`} alt={first.alt ?? product.name} className="w-full rounded-lg bg-stone-100" />
          )}
          {rest.length > 0 && (
            <div className="grid grid-cols-4 gap-4">
              {rest.map((img) => (
                <img key={img.id} src={img.urls.thumb} alt={img.alt ?? ""} loading="lazy" className="aspect-square w-full rounded-md bg-stone-100 object-cover" />
              ))}
            </div>
          )}
        </div>
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{product.name}</h1>
          {product.summary && <p className="mt-2 text-stone-600">{product.summary}</p>}
          <div className="mt-6">
            <ProductForm product={product} currency={store.currency} />
          </div>
          {product.description && (
            // The store's own product description, written in its dashboard editor.
            <div className="prose mt-10 max-w-none text-stone-700" dangerouslySetInnerHTML={{ __html: product.description }} />
          )}
        </div>
      </div>
    </div>
  );
}
