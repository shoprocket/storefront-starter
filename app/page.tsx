import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { serverShop } from "@/lib/shop";

// Re-read the catalogue at most once a minute.
export const revalidate = 60;

export default async function CataloguePage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const [store, { data: categories }, { data: products }] = await Promise.all([
    serverShop.store.get(),
    serverShop.categories.listAll(),
    serverShop.products.list({ category: category || undefined, perPage: 48 }),
  ]);
  const topLevel = categories.filter((c) => !c.parentId);

  const chip = (active: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm ${active ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:border-stone-900"}`;

  return (
    <>
      <nav aria-label="Categories" className="mb-8 flex flex-wrap gap-2">
        <Link href="/" className={chip(!category)} aria-current={!category ? "page" : undefined}>
          All
        </Link>
        {topLevel.map((c) => (
          <Link key={c.id} href={`/?category=${encodeURIComponent(c.slug)}`} className={chip(category === c.slug)} aria-current={category === c.slug ? "page" : undefined}>
            {c.name}
          </Link>
        ))}
      </nav>

      {products.length === 0 ? (
        <p className="text-stone-500">No products here yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} currency={store.currency} />
          ))}
        </div>
      )}
    </>
  );
}
