import { test } from "node:test";
import assert from "node:assert/strict";
import { nextStatus } from "../lib/payment.ts";

const order = { status: "aguardando_pagamento", total_cents: 4580, mp_payment_id: null };
const ok = { status: "approved", transaction_amount: 45.8, currency_id: "BRL" };

test("aprova só com valor e moeda corretos", () => {
  assert.equal(nextStatus(order, ok, "1"), "pago");
  assert.equal(nextStatus(order, { ...ok, transaction_amount: 1 }, "1"), null);
  assert.equal(nextStatus(order, { ...ok, currency_id: "ARS" }, "1"), null);
});
test("notificação repetida não volta o pedido em preparo", () => {
  assert.equal(nextStatus({ ...order, status: "em_preparo" }, ok, "1"), null);
});
test("estorno de outra tentativa não cancela o pedido", () => {
  const paid = { ...order, status: "pago", mp_payment_id: "1" };
  assert.equal(nextStatus(paid, { ...ok, status: "refunded" }, "2"), null);
  assert.equal(nextStatus(paid, { ...ok, status: "refunded" }, "1"), "cancelado");
});
