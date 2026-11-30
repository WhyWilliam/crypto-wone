import assert from "node:assert/strict";
import test from "node:test";
import { advance, fresh, perform } from "../src/engine.ts";
import { customCoinPrice } from "../src/localMarket.ts";

test("Листинг, меняющийся курс и продажа позиции целиком", () => {
  const g = fresh();
  const action = {
    type: "newCoin",
    text: JSON.stringify({ name: "Моя монета", symbol: "SNOW", avatar: "" }),
  };
  perform(g, action);
  assert.throws(() => perform(g, action), /занят/);
  const price = customCoinPrice(g.customCoins[0], g.min);
  advance(g, 25);
  assert.notEqual(customCoinPrice(g.customCoins[0], g.min), price);
  perform(g, { type: "customBuy", text: "all" });
  assert(g.cash >= 0 && g.cash < 0.01);
  perform(g, { type: "customSell", text: "all" });
  assert.equal(g.customCoins[0].holding, 0);
});

test("Покупка на весь баланс, дивиденды и ликвидация всех акций", () => {
  const g = fresh();
  perform(g, { type: "sharesBuy", i: 0, text: "all" });
  assert(g.shares[0] > 0);
  advance(g, 1440);
  assert(g.dividends > 0);
  perform(g, { type: "liquidateShares" });
  assert(g.shares.every((q) => q === 0));
});

test("Массовый ремонт и снятие из всех касс", () => {
  const g = fresh();
  perform(g, { type: "buyRig" });
  g.rigs[0].wear = 50;
  perform(g, { type: "repairAll" });
  assert.equal(g.rigs[0].wear, 0);
  g.cash = 20000;
  perform(g, { type: "newFirm", i: 10 });
  perform(g, { type: "newFirm", i: 10 });
  const balance = g.cash;
  perform(g, { type: "withdrawAll" });
  assert.equal(g.cash, balance + 700);
  assert(g.firms.every((company) => company.funds === 0));
});
