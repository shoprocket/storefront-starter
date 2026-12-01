/**
 * The ONE setting this starter needs: your store's publishable key (`pk_...`). Find it in the
 * Shoprocket dashboard under Settings > General. It is public by design: it can read the catalogue
 * and run a shopper's own cart, nothing else.
 *
 * Unset, the starter runs against the Shoprocket demo store "Loam & Line", in test mode, so every
 * order is a test order and no money moves.
 */
export const DEMO_STORE_KEY = "pk_l_v7sAeVweQyJuz-DCehi2HIAsn270aV";

export const PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SHOPROCKET_KEY || DEMO_STORE_KEY;
