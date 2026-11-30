export const upgrades = {
  power: { title: "Сила нажатия", cost: 45, required: 1 },
  battery: { title: "Энергетический резерв", cost: 60, required: 1 },
  recovery: { title: "Восстановление", cost: 70, required: 1 },
  efficiency: { title: "Энергоэффективность", cost: 95, required: 1 },
  automation: { title: "Автоматизация", cost: 150, required: 1 },
  technology: { title: "Технологическое развитие", cost: 210, required: 6 },
} as const;
export const upgradeLimit = 4;
export const offlineProductionHours = 8;
export type Upgrade = keyof typeof upgrades;

export function freshTap(now = Date.now()) {
  return {
    energy: 100,
    presses: 0,
    earned: 0,
    automated: 0,
    spent: 0,
    remainder: 0,
    settledAt: now,
    power: 0,
    battery: 0,
    recovery: 0,
    efficiency: 0,
    automation: 0,
    technology: 0,
  };
}

export type Tap = ReturnType<typeof freshTap>;
export const upgradeKeys = Object.keys(upgrades) as Upgrade[];
export const tapLevel = (tap: Tap) =>
  1 + upgradeKeys.reduce((sum, key) => sum + tap[key], 0);
export const tapTier = (tap: Tap) => Math.floor((tapLevel(tap) - 1) / 5);
export const tapReward = (tap: Tap) =>
  1 + tap.power + tap.efficiency + Math.floor(tap.technology / 2);
export const tapCapacity = (tap: Tap) => 100 + 25 * tap.battery;
export const tapInterval = (tap: Tap) => 5 - 0.75 * tap.recovery;
export const tapHourly = (tap: Tap) =>
  tap.automation * (12 + 4 * tap.technology);
export const tapCost = (tap: Tap, upgrade: Upgrade) =>
  upgrades[upgrade].cost * (tap[upgrade] + 1) ** 2;

export function settleTap(tap: Tap, now: number) {
  if (!Number.isFinite(now) || now <= tap.settledAt) return 0;
  const seconds = (now - tap.settledAt) / 1000;
  tap.settledAt = now;
  tap.energy = Math.min(
    tapCapacity(tap),
    tap.energy + seconds / tapInterval(tap),
  );
  const pending =
    tap.remainder +
    Math.min(seconds / 3600, offlineProductionHours) * tapHourly(tap);
  const credited = Math.floor(pending + 1e-9);
  tap.remainder = Math.max(0, pending - credited);
  tap.automated += credited;
  return credited;
}

export function migrateTap(old?: Partial<Tap>): Tap {
  const next = freshTap();
  if (!old) return next;
  const power = Math.min(old.power ?? 0, upgradeLimit);
  const battery = Math.min(old.battery ?? 0, upgradeLimit);
  const previousCapacity = 30 + 10 * (old.battery ?? 0);
  const spent = (levels: number, base: number) =>
    (base * levels * (levels + 1)) / 2;
  return {
    ...next,
    power,
    battery,
    efficiency: Math.max(0, (old.power ?? 0) - power),
    recovery: Math.max(0, (old.battery ?? 0) - battery),
    presses: old.presses ?? 0,
    earned: old.earned ?? 0,
    spent: spent(old.power ?? 0, 500) + spent(old.battery ?? 0, 350),
    energy:
      tapCapacity({ ...next, battery }) *
      ((old.energy ?? previousCapacity) / previousCapacity),
  };
}
