import { ShoprocketCore } from "@shoprocket/core";
import { PUBLISHABLE_KEY } from "./config";

/**
 * A client for server components: catalogue reads only (products, categories, store settings).
 * Never call cart methods on it. Every shopper has their own cart, and the cart lives in the
 * browser (see `components/cart-provider.tsx`).
 */
export const serverShop = new ShoprocketCore({ publicKey: PUBLISHABLE_KEY });
