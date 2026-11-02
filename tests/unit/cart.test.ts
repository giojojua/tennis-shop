// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CartItem } from "@/lib/cart-item";

const racket: CartItem = { slug: "wilson-defyer-100", name: "Defyer 100", kind: "racket", spec: "Wilson", price: 815, tone: "photo" };
const balls: CartItem = { slug: "dunlop-atp-4-ball-can", name: "ATP 4 Ball Can", kind: "ball", spec: "Dunlop · 4 balls", price: 38, tone: "ink" };

// The store keeps lines in module state, so load a fresh copy for each test.
async function freshCart() {
  vi.resetModules();
  return import("@/lib/cart");
}
const saved = () => JSON.parse(localStorage.getItem("baseline-cart-v2") ?? "[]");

beforeEach(() => localStorage.clear());

describe("cart", () => {
  it("adds a product as a new line", async () => {
    const { cart } = await freshCart();
    cart.add(racket, 1, "Grip L2");
    expect(saved()).toEqual([{ ...racket, qty: 1, option: "Grip L2" }]);
  });

  it("adds to the quantity when the same product and option is added again", async () => {
    const { cart } = await freshCart();
    cart.add(balls);
    cart.add(balls, 2);
    expect(saved()).toHaveLength(1);
    expect(saved()[0].qty).toBe(3);
  });

  it("keeps different grip sizes as separate lines", async () => {
    const { cart } = await freshCart();
    cart.add(racket, 1, "Grip L2");
    cart.add(racket, 1, "Grip L3");
    expect(saved().map((l: { option: string }) => l.option)).toEqual(["Grip L2", "Grip L3"]);
  });

  it("keeps quantities between 1 and 9", async () => {
    const { cart } = await freshCart();
    cart.add(balls);
    cart.setQty(0, 12);
    expect(saved()[0].qty).toBe(9);
    cart.setQty(0, 0);
    expect(saved()[0].qty).toBe(1);
  });

  it("removes a line", async () => {
    const { cart } = await freshCart();
    cart.add(racket);
    cart.add(balls);
    cart.remove(0);
    expect(saved().map((l: CartItem) => l.slug)).toEqual([balls.slug]);
  });

  it("restores the cart saved in the browser", async () => {
    localStorage.setItem("baseline-cart-v2", JSON.stringify([{ ...balls, qty: 2 }]));
    const { cart } = await freshCart();
    cart.add(balls);
    expect(saved()[0].qty).toBe(3);
  });

  it("ignores broken or old-format saved carts", async () => {
    localStorage.setItem("baseline-cart-v2", JSON.stringify([{ slug: "old", qty: 1 }, { ...balls, qty: 1 }]));
    let { cart } = await freshCart();
    cart.add(racket);
    expect(saved().map((l: CartItem) => l.slug)).toEqual([balls.slug, racket.slug]);

    localStorage.setItem("baseline-cart-v2", "{not json");
    ({ cart } = await freshCart());
    cart.add(racket);
    expect(saved()).toEqual([{ ...racket, qty: 1 }]);
  });
});

describe("carts from before lari prices", () => {
  it("are ignored, so no euro amount is ever shown as lari", async () => {
    localStorage.clear();
    localStorage.setItem("baseline-cart", JSON.stringify([{ ...balls, price: 12.99, qty: 1 }]));
    const { cart } = await freshCart();
    cart.add(racket);
    expect(saved().map((l: { slug: string }) => l.slug)).toEqual(["wilson-defyer-100"]); // the old euro line is gone
  });
});
