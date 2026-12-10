import { test } from "node:test";
import assert from "node:assert/strict";
import { priceCart, whatsappUrl } from "../lib/pricing.ts";
import { demoCatalog } from "../lib/demo.ts";

const [a, b] = demoCatalog.dishes;
const kit = demoCatalog.kits[0]!;
const full = Array.from({ length: kit.size }, (_, i) => (i % 2 ? a!.id : b!.id));

test("soma avulsos e kit com o preço do catálogo", () => {
  const order = priceCart(
    [{ type: "dish", id: a!.id, qty: 2 }, { type: "kit", id: kit.id, qty: 1, dishIds: full }],
    demoCatalog,
  );
  assert.equal(order.total_cents, a!.price_cents * 2 + kit.price_cents);
});
test("recusa kit incompleto", () => {
  assert.throws(() => priceCart([{ type: "kit", id: kit.id, qty: 1, dishIds: [a!.id] }], demoCatalog));
});
test("recusa quantidade negativa, quebrada e prato inexistente", () => {
  for (const qty of [-1, 0, 1.5, 51])
    assert.throws(() => priceCart([{ type: "dish", id: a!.id, qty }], demoCatalog));
  assert.throws(() => priceCart([{ type: "dish", id: "x", qty: 1 }], demoCatalog));
  assert.throws(() => priceCart([], demoCatalog));
});
test("recusa prato inativo", () => {
  const off = { ...demoCatalog, dishes: [{ ...a!, active: false }] };
  assert.throws(() => priceCart([{ type: "dish", id: a!.id, qty: 1 }], off));
});
test("link do WhatsApp leva só dígitos e o total", () => {
  const url = whatsappUrl("+55 (00) 0000-0000", "Loja", priceCart([{ type: "dish", id: a!.id, qty: 1 }], demoCatalog));
  assert.match(url, /^https:\/\/wa\.me\/550000000000\?text=/);
  assert.match(decodeURIComponent(url), /Total: R\$/);
});
