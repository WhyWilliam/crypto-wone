import assert from "node:assert/strict";
import test from "node:test";
import { advance, fresh, perform } from "../src/engine.ts";
import { firms } from "../src/catalog.ts";
import { firmRequirements, playerReputation } from "../src/district.ts";

test("Стартовой выплаты хватает на мастерскую и сырьё, выручка остаётся в кассе", () => {
  const game = fresh();
  assert.equal(game.cash, 5000);
  assert.equal(game.equity[0].v, 5000);
  assert.throws(
    () => perform(game, { type: "newFirm", i: 2, q: 2 }),
    /Недостаточно/,
  );
  perform(game, { type: "newFirm", i: 10 });
  perform(game, { type: "supply", i: 0, q: 20 });
  const firm = game.firms[0];
  perform(game, { type: "autoSell", i: firm.id });
  const cash = game.cash;
  const reserve = firm.funds;
  advance(game, 180);
  assert(firm.earned > firm.spent);
  assert(firm.funds > reserve);
  assert.equal(game.cash, cash);
  assert.throws(
    () => perform(game, { type: "speed", q: 30 }),
    /Неизвестное действие/,
  );
});

test("Индустриальный проект требует репутации, уровня фирмы и своего помещения", () => {
  const game = fresh();
  game.cash = 400000;
  assert.equal(firmRequirements(game, 11).length, 3);
  assert.throws(
    () => perform(game, { type: "newFirm", i: 11, q: 2 }),
    /репутация/,
  );
  perform(game, { type: "newFirm", i: 10 });
  perform(game, { type: "upgradeFirm", i: game.firms[0].id });
  perform(game, { type: "buyRoom", i: 5 });
  game.rep = 12;
  assert.deepEqual(firmRequirements(game, 11), []);
  perform(game, { type: "newFirm", i: 11 });
  const firm = game.firms[1];
  assert.equal(firm.roomId, game.rooms[0].id);
  assert(!firm.leased);
  assert(firms[firm.kind][1] >= 135000);
  perform(game, { type: "supply", i: 7, q: 10 });
  advance(game, 60);
  perform(game, { type: "sellProduct", i: firm.id });
  assert(firm.earned > firm.spent * 4);
});


test("Разрешение на бизнес использует репутацию из профиля", () => {
  const game = fresh();
  game.count = 1710;
  assert.equal(playerReputation(game), 570);
  assert(!firmRequirements(game, 13).some((item) => item.includes("репутация")));
  game.count = 0;
  game.friends = [0, 1];
  game.partnership = true;
  game.rep = 21;
  assert.equal(playerReputation(game), 35);
  assert(!firmRequirements(game, 13).some((item) => item.includes("репутация")));
});
