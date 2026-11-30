import test from "node:test";
import assert from "node:assert/strict";
import { advance, fresh, perform } from "../src/engine.ts";
import {
  activeTapBoost,
  tapLevel,
  upgradeKeys,
  upgradeLimit,
} from "../src/tap.ts";

test("Каждая ферма добывает выбранную монету и отражает её в часовой истории", () => {
  const game = fresh();
  game.cash = 30000;
  perform(game, { type: "buyRoom", i: 0 });
  perform(game, { type: "buyRoom", i: 0 });
  const [first, second] = game.rooms;
  perform(game, { type: "buyRig" });
  perform(game, { type: "buyRig" });
  perform(game, {
    type: "install",
    i: game.rigs[0].id,
    text: String(first.id),
  });
  perform(game, {
    type: "install",
    i: game.rigs[1].id,
    text: String(second.id),
  });
  perform(game, { type: "farmCoin", i: second.id, q: 1 });
  assert.throws(() => perform(game, { type: "farmCoin", i: second.id, q: 8 }));
  advance(game, 60);
  assert(game.holdings[0] > 0 && game.holdings[1] > 0);
  assert(game.flows.some((flow) => flow.ore > 0 && flow.minedCoins?.[1] > 0));
});

test("Редкие ускорения дают точную награду и не повторяются до следующего окна", (context) => {
  let now = 100000000;
  context.mock.method(Date, "now", () => now);
  const game = fresh();
  game.tap.presses = 40;
  perform(game, { type: "tap" });
  assert.equal(game.tap.earned, 1);
  now = game.tap.boostReadyAt;
  perform(game, { type: "tap" });
  assert.equal(game.tap.earned, 6);
  assert.equal(activeTapBoost(game.tap, now)?.multiplier, 5);
  now = game.tap.boostEndsAt;
  perform(game, { type: "tap" });
  assert.equal(game.tap.earned, 7);
  now = game.tap.boostReadyAt;
  perform(game, { type: "tap" });
  assert.equal(game.tap.earned, 10);
  now = game.tap.boostReadyAt;
  const energy = game.tap.energy;
  perform(game, { type: "tap" });
  assert.equal(game.tap.energy, energy - 0.5);
  upgradeKeys.forEach((key) => {
    game.tap[key] = upgradeLimit;
  });
  assert.equal(tapLevel(game.tap), 49);
});
