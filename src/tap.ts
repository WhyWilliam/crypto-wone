export const tapInterval = 5;
export const upgradeLimit = 5;

export function freshTap() {
  return { energy: 30, presses: 0, earned: 0, power: 0, battery: 0 };
}

export type Tap = ReturnType<typeof freshTap>;
export type Upgrade = "power" | "battery";

export const tapLevel = (tap: Tap) => 1 + Math.floor(tap.presses / 30);
export const tapReward = (tap: Tap) =>
  25 + 2 * (tapLevel(tap) - 1) + 12 * tap.power;
export const tapCapacity = (tap: Tap) => 30 + 10 * tap.battery;
export const tapCost = (tap: Tap, upgrade: Upgrade) =>
  (upgrade === "power" ? 500 : 350) * (tap[upgrade] + 1);
