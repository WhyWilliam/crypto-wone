import assert from "node:assert/strict";
import test from "node:test";
import { advance, fresh, perform } from "../src/engine.ts";
import { tapCapacity, tapLevel, tapReward } from "../src/tap.ts";

test("Нажатия учитывают энергию, дают W и повышают уровень", () => {
  const game = fresh();
  for (let press = 0; press < 30; press++) perform(game, { type: "tap" });
  assert.equal(game.cash, 100750);
  assert.equal(game.tap.earned, 750);
  assert.equal(game.tap.energy, 0);
  assert.equal(tapLevel(game.tap), 2);
  assert.throws(() => perform(game, { type: "tap" }), /энергия/);
  advance(game, 300, 4);
  assert(game.tap.energy < 1);
  advance(game, 30, 1);
  perform(game, { type: "tap" });
  assert.equal(game.cash, 100777);
});

test("Улучшения списывают W и соблюдают пределы", () => {
  const game = fresh();
  perform(game, { type: "tapBattery" });
  assert.equal(game.cash, 99650);
  assert.equal(tapCapacity(game.tap), 40);
  advance(game, 1, 100);
  assert.equal(game.tap.energy, 40);
  for (let level = 0; level < 5; level++) perform(game, { type: "tapPower" });
  assert.equal(tapReward(game.tap), 85);
  assert.throws(() => perform(game, { type: "tapPower" }), /максимальный/);
  game.cash = 0;
  assert.throws(() => perform(game, { type: "tapBattery" }), /Недостаточно/);
  assert.equal(game.tap.battery, 1);
});
