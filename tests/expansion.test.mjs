import test from "node:test";
import assert from "node:assert/strict";
import { fresh, perform, advance, capital } from "../src/engine.ts";
import { migrateSave } from "../src/migration.ts";
import { quantity } from "../src/district.ts";
const task = (g, type, i = 0, q = 1, text = "", requestId) =>
  perform(g, { type, i, q, text, requestId });
test("Сохранение v1 сохраняет капитал, аренду, технику, кассу и выпуск", () => {
  const g = fresh();
  Object.assign(g, {
    cash: 18212,
    min: 85,
    holdings: [1, 0, 0, 0, 0, 0, 0, 0],
    rooms: [{ id: 1, kind: 0, tenant: true, level: 2 }],
    rigs: [{ id: 2, kind: 1, wear: 3, level: 1, cool: 0, room: null }],
    firms: [{ id: 3, kind: 1, stock: 18, level: 1 }],
    serial: 4,
  });
  delete g.orders;
  const next = migrateSave(JSON.parse(JSON.stringify(g)));
  assert.equal(next.cash, 18212);
  assert.deepEqual(next.holdings, g.holdings);
  assert.equal(next.firms[0].stock, 18);
  assert.equal(next.rooms[0].npc, 0);
  assert.deepEqual(next.history, g.history);
  assert.equal(next.serial, 4);
  advance(next, 60);
  assert(Number.isFinite(capital(next)));
});
test("Ставка, срок, эксплуатация и строительство", () => {
  const g = fresh();
  g.cash = 30000;
  task(g, "buyRoom", 7);
  task(g, "supply", 3, 4);
  task(g, "build", 1, 0);
  assert.equal(g.rooms[0].kind, 0);
  assert.throws(() => task(g, "lease", 1, 9000, "6"));
  task(g, "lease", 1, 45, "6");
  advance(g, 360);
  assert(!g.rooms[0].tenant);
  assert(g.rooms[0].earned > 0);
  assert(g.rooms[0].condition < 100);
  task(g, "roomRepair", 1);
  assert.equal(g.rooms[0].condition, 100);
  task(g, "sellRoom", 1);
});
test("Производство ограничено входом, складом и бюджетом. Контракт платит один раз", () => {
  const g = fresh();
  g.cash = 30000;
  task(g, "newFirm", 0, 2, "Спектр|1");
  advance(g, 60);
  assert.equal(g.firms[0].stock, 0);
  task(g, "supply", 0, 20);
  advance(g, 120);
  assert(g.firms[0].stock > 0);
  task(g, "transferStock", 1, g.firms[0].stock);
  assert(quantity(g, 1) > 0);
  task(g, "takeOrder");
  const id = g.orders[0].id;
  task(g, "deliver", id);
  assert.equal(g.orders[0].status, "done");
  assert.throws(() => task(g, "deliver", id));
  task(g, "buy", 0, 1, "", "request-1");
  task(g, "buy", 0, 1, "", "request-1");
  assert.equal(g.holdings[0], 1);
});
test("Объявления и аукцион резервируют имущество и средства", () => {
  const g = fresh();
  task(g, "supply", 0, 5);
  task(g, "list", 0, 5, "7");
  assert.equal(g.resources, 0);
  advance(g, 60);
  assert.equal(g.listings[0].status, "sold");
  task(g, "auction", 0, 200);
  advance(g, 180);
  assert.equal(g.auctions[0].status, "won");
  assert.equal(quantity(g, 1), 6);
});
