import assert from "node:assert/strict";
import test from "node:test";
import { advance, capital, fresh, perform } from "../src/engine.ts";
import { stockCap, orders, sharePrice } from "../src/district.ts";
const command = (g, type, i = 0, q = 1, text = "") =>
  perform(g, { type, i, q, text });
test("Рынок и NPC резервируют плату, возвращают проигранное предложение и платят за труд", () => {
  const g = fresh();
  const before = g.budgets[3];
  assert.throws(() => command(g, "takeOrder", 0, 150, "tender"));
  command(g, "takeOrder", 0, 145, "tender");
  assert.equal(g.budgets[3], before - 145);
  advance(g, 360);
  assert.equal(g.orders[0].status, "expired");
  assert.throws(() => command(g, "deliver", g.orders[0].id));
  assert(g.budgets[3] >= before);
  const cash = g.cash;
  command(g, "auction", 0, 150);
  advance(g, 120);
  assert.equal(g.auctions[0].status, "lost");
  assert.equal(g.cash, cash);
  command(g, "work", 2);
  assert.throws(() => command(g, "work", 2));
  assert(g.npcHistory[2].length);
});
test("Регион, участок, сырьё, производство и сборка оборудования связаны", () => {
  const g = fresh();
  g.cash = 125000;
  command(g, "region", 2);
  command(g, "buyRoom", 7);
  command(g, "extract", 1);
  assert(g.resources > 0);
  assert.throws(() => command(g, "extract", 1));
  command(g, "newFirm", 0, 2, "Компоненты");
  advance(g, 120);
  const parts = g.firms[0];
  command(g, "transferStock", parts.id, parts.stock);
  command(g, "newFirm", 5, 2, "Модули");
  advance(g, 120);
  const chips = g.firms[1];
  command(g, "transferStock", chips.id, chips.stock);
  command(g, "deployRig");
  assert.equal(g.rigs.length, 1);
  command(g, "buyRoom", 0);
  const rig = g.rigs[0];
  command(g, "install", rig.id, 1, String(g.rooms[1].id));
  advance(g, 60);
  assert(g.holdings[0] > 0);
  assert(g.flows.some((n) => n.elec > 0));
  command(g, "remove", rig.id);
  command(g, "rigLease", rig.id);
  assert.throws(() => command(g, "install", rig.id));
  advance(g, 360);
  command(g, "install", rig.id);
});
test("Ограничения склада и кассы, акции, патенты и долгий ход", () => {
  const g = fresh();
  g.cash = 125000;
  command(g, "buyCompany", 1);
  const f = g.firms[0];
  command(g, "supply", 0, 80);
  command(g, "fund", f.id, 5000);
  command(g, "sharesBuy", 1, 5);
  const p = sharePrice(g, 1);
  advance(g, 1440);
  assert(f.stock <= stockCap(f));
  assert(f.funds >= 0 && g.cash >= 0);
  assert(f.produced > 0);
  assert.notEqual(sharePrice(g, 1), p);
  command(g, "sharesSell", 1, 5);
  command(g, "study", 1);
  command(g, "study", 3);
  command(g, "study", 6);
  command(g, "license", 1);
  assert.throws(() => command(g, "license", 1));
  assert.throws(() => command(g, "study", 1));
  assert(Number.isFinite(capital(g)));
});
test("Корпоративные роли, коллективный контракт, голосование и вклад дают здание один раз", () => {
  const g = fresh();
  g.cash = 125000;
  command(g, "buyRoom", 2);
  command(g, "corp", 0, 1, "Север");
  command(g, "friend", 1);
  command(g, "invite", 1);
  command(g, "role", 1, 1, "Снабженец");
  command(g, "buyCompany", 1);
  command(g, "poolFirm", g.firms[0].id);
  command(g, "collectiveOrder");
  assert.throws(() => command(g, "collectiveOrder"));
  command(g, "vote");
  command(g, "corpFund", 0, 500);
  const needs = [
    [3, 6],
    [4, 3],
    [5, 4],
    [2, 8],
  ];
  for (const [good, q] of needs) command(g, "supply", good, q);
  for (let i = 0; i < 5; i++)
    for (let n = 0; n < [6, 3, 4, 8, 2][i]; n++) command(g, "project", i);
  assert(g.projectDone);
  assert.equal(g.participation, 23);
  assert.equal(g.rooms.at(-1).kind, 5);
  assert.throws(() => command(g, "project", 0));
  assert.throws(() => command(g, "sellRoom", g.corpRoom));
  command(g, "newProject", 1);
  assert.equal(g.projectDone, false);
});

test("Открытие дельты и многосуточная симуляция сохраняют конечные остатки", () => {
  const g = fresh();
  g.cash = 40000;
  assert.throws(() => command(g, "region", 3));
  command(g, "buyCompany", 1);
  command(g, "supply", 0, 80);
  advance(g, 1680);
  command(g, "region", 3);
  command(g, "buyRoom", 7);
  assert.equal(g.rooms[0].region, 3);
  advance(g, 4320);
  assert(
    [
      g.cash,
      capital(g),
      ...g.budgets,
      ...g.goods,
      ...g.firms.map((f) => f.funds),
    ].every((n) => Number.isFinite(n) && n >= 0),
  );
  assert(g.equity.length <= 1440 && g.flows.length <= 72);
});
