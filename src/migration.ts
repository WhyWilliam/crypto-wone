import { fresh, type Game } from "./engine.ts";
import { building, business } from "./district.ts";
import { firms, realty } from "./catalog.ts";
// v1 objects retain their original ids, accrued production, balances and history.
export function migrateSave(old: Game): Game {
  const g = { ...fresh(), ...old };
  g.rooms = old.rooms.map((r) => ({
    ...building(r.id, r.kind, 0),
    ...r,
    rate: realty[r.kind][2] * r.level,
    npc: r.tenant ? 0 : -1,
    end: r.tenant ? old.min + 1440 : 0,
  }));
  g.rigs = old.rigs.map((r) => ({ ...r, rentalUntil: 0 }));
  g.firms = old.firms.map((f) => {
    const room = g.rooms.find((r) => r.kind === firms[f.kind][2] && !r.tenant);
    return {
      ...business(f.id, f.kind, room?.region ?? 0, room?.id ?? null),
      ...f,
      autoFund: true,
    };
  });
  return g;
}
