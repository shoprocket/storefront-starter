"use client";

import { useMemo, useState } from "react";
import {
  compareAtPriceOf,
  initialVariantOf,
  variantOptionValueIds,
  variantPurchasable,
  type CatalogProduct,
} from "@shoprocket/core";
import { formatMoney } from "@/lib/money";
import { useCart } from "./cart-provider";

type Variant = CatalogProduct["variants"][number];

/** Option pickers built from the product's options, the matching variant's price, and Add to cart. */
export function ProductForm({ product, currency }: { product: CatalogProduct; currency: string }) {
  const { addItem, busy, error } = useCart();
  const variants = useMemo(() => product.variants.filter((v) => v.enabled), [product.variants]);
  const options = useMemo(() => [...product.options].sort((a, b) => a.position - b.position), [product.options]);

  // optionId -> chosen valueId, starting from the variant the page should open on.
  const [chosen, setChosen] = useState<Record<string, string>>(() => {
    const start = initialVariantOf({ kind: product.kind, variants });
    const picked: Record<string, string> = {};
    for (const ov of start?.optionValues ?? []) picked[ov.optionId] = ov.valueId;
    return picked;
  });

  const matches = (v: Variant, picks: Record<string, string>) => {
    const ids = variantOptionValueIds(v);
    return Object.values(picks).every((valueId) => ids.includes(valueId));
  };

  const variant: Variant | undefined =
    options.length === 0 ? variants[0] : variants.find((v) => options.every((o) => chosen[o.id]) && matches(v, chosen));

  // A value is available when some buyable variant has it together with the other choices made.
  const available = (optionId: string, valueId: string) =>
    variants.some((v) => variantPurchasable(v) && matches(v, { ...chosen, [optionId]: valueId }));

  const purchasable = !!variant && variantPurchasable(variant);
  const wasPrice = compareAtPriceOf(variant);
  const enquireOnly = product.purchaseMode === "enquire" || product.priceOnRequest;

  return (
    <div className="space-y-6">
      <p className="text-2xl" data-testid="product-price">
        {variant?.price != null ? formatMoney(variant.price, currency) : "Price on request"}
        {wasPrice != null && <s className="ml-3 text-lg text-stone-400">{formatMoney(wasPrice, currency)}</s>}
      </p>

      {options.map((option) => (
        <fieldset key={option.id}>
          <legend className="mb-2 text-sm font-medium">{option.name}</legend>
          <div className="flex flex-wrap gap-2">
            {[...option.values]
              .sort((a, b) => a.position - b.position)
              .map((value) => {
                const selected = chosen[option.id] === value.id;
                const ok = available(option.id, value.id);
                return (
                  <button
                    key={value.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setChosen((c) => ({ ...c, [option.id]: value.id }))}
                    className={[
                      "rounded-full border px-4 py-2 text-sm",
                      selected ? "border-stone-900 bg-stone-900 text-white" : "border-stone-300 hover:border-stone-900",
                      ok ? "" : "text-stone-400 line-through",
                    ].join(" ")}
                  >
                    {value.value}
                  </button>
                );
              })}
          </div>
        </fieldset>
      ))}

      {enquireOnly ? (
        <p className="text-stone-600">This product is sold by enquiry. Contact the store to order it.</p>
      ) : (
        <button
          type="button"
          disabled={busy || !purchasable}
          onClick={() => variant && addItem(variant.id, 1)}
          className="w-full rounded-full bg-stone-900 px-6 py-3 font-medium text-white hover:bg-stone-700 disabled:opacity-40"
        >
          {!variant ? "Choose an option" : purchasable ? "Add to cart" : "Sold out"}
        </button>
      )}
      {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
    </div>
  );
}
