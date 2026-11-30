import assert from "node:assert/strict";
import test from "node:test";
import { fresh, perform, settleModule } from "../src/engine.ts";
import {
  freshTap,
  migrateTap,
  tapCapacity,
  tapLevel,
  tapReward,
} from "../src/tap.ts";

const improve = (game, text) => perform(game, { type: "tapUpgrade", text });

test("Энергия восстанавливается по реальному времени, а уровень растёт от улучшений", () => {
  const game = fresh();
  game.tap = freshTap(1000);
  game.tap.boostReadyAt = Number.MAX_SAFE_INTEGER;
  for (let press = 0; press < 100; press++) perform(game, { type: "tap" });
  assert.equal(game.cash, 5100);
  assert.equal(game.tap.energy, 0);
  assert.equal(tapLevel(game.tap), 1);
  assert.throws(() => perform(game, { type: "tap" }), /энергия/);
  settleModule(game, 6000);
  perform(game, { type: "tap", requestId: "same" });
  perform(game, { type: "tap", requestId: "same" });
  assert.equal(game.cash, 5101);
  improve(game, "power");
  assert.equal(tapReward(game.tap), 2);
  assert.equal(tapLevel(game.tap), 2);
});

test("Автоматизация начисляет W за закрытое приложение один раз и ограничена восемью часами", () => {
  const game = fresh();
  game.tap = freshTap(1000);
  improve(game, "automation");
  const cash = game.cash;
  const now = 1000 + 12 * 3600000;
  settleModule(game, now);
  assert.equal(game.cash, cash + 96);
  assert.equal(game.tap.automated, 96);
  settleModule(game, now);
  settleModule(game, now - 1000);
  assert.equal(game.cash, cash + 96);
  settleModule(game, now + 300000);
  assert.equal(game.cash, cash + 97);
});

test("Улучшения учитывают доступность, предел и бюджет, а миграция сохраняет вклад", () => {
  const game = fresh();
  assert.throws(() => improve(game, "technology"), /уровень/);
  improve(game, "battery");
  assert.equal(tapCapacity(game.tap), 125);
  assert.equal(game.tap.spent, 60);
  game.cash = 50000;
  for (let level = 0; level < 8; level++) improve(game, "power");
  assert.throws(() => improve(game, "power"), /максимальный/);
  improve(game, "technology");
  game.cash = 0;
  assert.throws(() => improve(game, "battery"), /Недостаточно/);
  const migrated = migrateTap({
    energy: 40,
    battery: 5,
    power: 5,
    earned: 125,
    presses: 5,
  });
  assert.equal(migrated.earned, 125);
  assert.equal(migrated.energy, 100);
  assert.equal(tapLevel(migrated), 11);
});
