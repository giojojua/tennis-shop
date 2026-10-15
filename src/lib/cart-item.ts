import type { Product } from "./products";

/** What the cart needs to show a line, copied in when added so the browser never loads the catalogue. */
export type CartItem = Pick<Product, "slug" | "name" | "kind" | "spec" | "price" | "tone" | "image">;

export const toCartItem = ({ slug, name, kind, spec, price, tone, image }: CartItem): CartItem => ({ slug, name, kind, spec, price, tone, image });
