import { coins, rigs, realty, firms, people } from "./catalog.ts";
export type Rig = {
  id: number;
  kind: number;
  room: number | null;
  wear: number;
  level: number;
  cool: number;
};
export type Room = { id: number; kind: number; level: number; tenant: boolean };
export type Firm = { id: number; kind: number; level: number; stock: number };
export type Log = { t: number; label: string; value: number };
export type Game = ReturnType<typeof fresh>;
const limit = 1440;
export function quote(i: number, step: number) {
  const wave = (period: number, phase: number) =>
    Math.sin(step / period + phase + i * 2.13);
  return +(
    coins[i][2] *
    (1 +
      0.115 * wave(41 + i, 1) +
      0.042 * wave(9 + i, 3) +
      0.021 * wave(3.1, 2) +
      0.009 * wave(1.24, 4))
  ).toFixed(2);
}
export function fresh() {
  return {
    cash: 100000,
    min: 0,
    speed: 1,
    haptic: true,
    holdings: coins.map(() => 0),
    stars: [0, 1],
    rigs: [] as Rig[],
    rooms: [] as Room[],
    firms: [] as Firm[],
    resources: 0,
    budgets: people.map((p) => p.budget),
    friends: [] as number[],
    corp: "",
    groups: [] as number[],
    partnership: false,
    contractUntil: 0,
    xp: 0,
    count: 0,
    serial: 1,
    income: [0, 0, 0],
    history: [{ t: 0, label: "Стартовый капитал", value: 100000 }] as Log[],
    equity: [{ t: 0, v: 100000 }],
    trades: 0,
    badges: [] as string[],
  };
}
export const eventId = (g: Game) => Math.floor(g.min / 240) % 6;
export const price = (g: Game, i: number) => quote(i, Math.floor(g.min / 5));
export const rigCost = (g: Game, i: number) =>
  rigs[i][2] * (eventId(g) === 1 ? 1.2 : 1);
export const productPrice = (g: Game, i: number) =>
  firms[i][5] *
  (eventId(g) === 5 ? 1.25 : 1) *
  (g.contractUntil > g.min ? 1.12 : 1);
export const occupancy = (g: Game, r: Room) =>
  r.tenant
    ? Math.min(1, 0.72 + (eventId(g) === 2 ? 0.18 : 0) + r.level * 0.035)
    : 0;
export const rent = (g: Game, r: Room) =>
  realty[r.kind][2] * r.level * occupancy(g, r);
export const upkeep = (r: Room) => realty[r.kind][3] * r.level;
export const capacity = (g: Game, r: Room) =>
  r.tenant
    ? 0
    : realty[r.kind][4] * r.level -
      g.rigs.filter((a) => a.room === r.id).length;
export function performance(g: Game, r: Rig) {
  const model = rigs[r.kind],
    power = model[4] * (1 + 0.14 * (r.level - 1)) + r.cool * 0.04;
  const temp = Math.max(
    38,
    63 + model[4] * 4 + r.level * 3 + r.wear * 0.12 - r.cool * 7,
  );
  const hash =
    r.room === null
      ? 0
      : model[3] *
        r.level *
        (1 - r.wear / 100) *
        Math.min(1, 72 / temp) *
        (eventId(g) === 4 ? 1.15 : 1);
  const units = hash * 0.003 * (eventId(g) === 3 ? 0.8 : 1);
  const tariff =
    (eventId(g) === 0 ? 3 : 4) * (g.firms.some((f) => f.kind === 1) ? 0.7 : 1);
  return { hash, temp, power, units, cost: hash > 0 ? power * tariff : 0 };
}
export function capital(g: Game) {
  return (
    g.cash +
    g.holdings.reduce((v, q, i) => v + q * price(g, i), 0) +
    g.rooms.reduce(
      (v, r) => v + realty[r.kind][1] * (0.8 + 0.15 * (r.level - 1)),
      0,
    ) +
    g.rigs.reduce((v, r) => v + rigs[r.kind][2] * 0.7 * (1 - r.wear / 150), 0) +
    g.firms.reduce(
      (v, f) => v + firms[f.kind][1] * 0.8 + f.stock * productPrice(g, f.kind),
      0,
    ) +
    g.resources * 8
  );
}
export const hourly = (g: Game) => [
  g.firms.reduce((s, f) => {
    const d = firms[f.kind];
    return (
      s +
      (f.kind !== 1 && g.resources < 0.001
        ? 0
        : (d[4] * productPrice(g, f.kind) - d[6] - (f.kind === 1 ? 0 : 8)) *
          f.level *
          (g.partnership ? 1.15 : 1))
    );
  }, 0),
  g.rigs.reduce((s, r) => {
    const p = performance(g, r);
    return s + p.units * price(g, 0) - p.cost;
  }, 0),
  g.rooms.reduce((s, r) => s + rent(g, r) - upkeep(r), 0),
];
function record(g: Game, label: string, value: number) {
  g.history.unshift({ t: g.min, label, value });
  g.history = g.history.slice(0, 150);
}
function snapshot(g: Game) {
  const point = { t: g.min, v: capital(g) };
  if (g.equity.at(-1)?.t === g.min) g.equity[g.equity.length - 1] = point;
  else g.equity.push(point);
  g.equity = g.equity.slice(-limit);
}
export function advance(g: Game, minutes: number) {
  for (let left = minutes; left > 0; ) {
    const dt = Math.min(left, 5 - (g.min % 5)),
      h = dt / 60;
    const oldEvent = Math.floor(g.min / 240);
    for (const r of g.rooms) {
      const gross = Math.min(g.budgets[0], rent(g, r) * h),
        net = gross - Math.min(upkeep(r) * h, g.cash + gross);
      g.cash += net;
      g.budgets[0] -= gross;
      g.income[2] += net;
    }
    for (const r of g.rigs) {
      const p = performance(g, r);
      if (p.hash <= 0 || p.cost * h > g.cash) continue;
      g.cash -= p.cost * h;
      g.holdings[0] += p.units * h;
      g.income[1] += (p.units * price(g, 0) - p.cost) * h;
      r.wear = Math.min(100, r.wear + h * (p.temp / 80) * 0.45);
    }
    for (const f of g.firms) {
      const d = firms[f.kind],
        input = f.kind === 1 ? 0 : 1;
      const units = Math.min(
        h * f.level * (g.partnership ? 1.15 : 1),
        g.cash / d[6],
        input ? g.resources : Infinity,
      );
      g.cash -= units * d[6];
      g.resources -= units * input;
      f.stock += units * d[4];
      g.income[0] -= units * d[6];
    }
    g.min += dt;
    left -= dt;
    if (Math.floor(g.min / 240) !== oldEvent)
      g.budgets = people.map((p) => p.budget);
    if (g.min % 5 === 0) snapshot(g);
  }
}
export type Action = { type: string; i?: number; q?: number; text?: string };
export function perform(g: Game, { type, i = 0, q = 1, text = "" }: Action) {
  const fail = (msg: string): never => {
    throw new Error(msg);
  };
  const need = (ok: unknown, msg: string) => {
    if (!ok) fail(msg);
  };
  const pay = (n: number) => {
    need(
      Number.isFinite(n) && n >= 0 && g.cash + 1e-8 >= n,
      "Недостаточно свободных W.",
    );
    g.cash = Math.max(0, g.cash - n);
  };
  let label = "",
    v = 0;
  const room = () =>
    g.rooms.find((x) => x.id === i) ?? fail("Объект не найден.");
  const rig = () =>
    g.rigs.find((x) => x.id === i) ?? fail("Оборудование не найдено.");
  const firm = () =>
    g.firms.find((x) => x.id === i) ?? fail("Компания не найдена.");
  const npcPays = (n: number, who: number) => {
    need(g.budgets[who] >= n, "Бюджет NPC исчерпан до следующего события.");
    g.budgets[who] -= n;
    g.cash += n;
  };
  switch (type) {
    case "buy":
    case "sell": {
      need(
        coins[i] && Number.isFinite(q) && q >= 0.0001 && q <= 1e9,
        "Введите количество от 0,0001.",
      );
      v = q * price(g, i);
      if (type === "buy") {
        pay(v);
        g.holdings[i] += q;
        v = -v;
      } else {
        need(g.holdings[i] >= q, "Недостаточно монет.");
        g.holdings[i] -= q;
        g.cash += v;
      }
      label = (type === "buy" ? "Покупка " : "Продажа ") + coins[i][0];
      g.trades++;
      break;
    }
    case "star":
      g.stars = g.stars.includes(i)
        ? g.stars.filter((x) => x !== i)
        : [...g.stars, i];
      return;
    case "speed":
      g.speed = [1, 5, 30].includes(q) ? q : 1;
      return;
    case "haptic":
      g.haptic = !g.haptic;
      return;
    case "buyRig":
      v = -rigCost(g, i);
      pay(-v);
      g.rigs.push({
        id: g.serial++,
        kind: i,
        level: 1,
        cool: 0,
        wear: 0,
        room: null,
      });
      label = rigs[i][0];
      break;
    case "install": {
      const r = rig();
      need(r.room === null, "Уже установлено.");
      const space = g.rooms.find((x) => capacity(g, x) > 0);
      need(space, "Нужно свободное место в собственной недвижимости.");
      r.room = space!.id;
      label = "Установка " + rigs[r.kind][0];
      break;
    }
    case "remove":
      rig().room = null;
      label = "Оборудование снято";
      break;
    case "cool":
    case "upgradeRig":
    case "repair": {
      const r = rig();
      if (type === "repair") {
        need(r.wear > 0.01, "Ремонт пока не требуется.");
        v = -Math.ceil((rigs[r.kind][2] * r.wear) / 250);
        pay(-v);
        r.wear = 0;
        label = "Ремонт";
      } else {
        const cool = type === "cool";
        need((cool ? r.cool : r.level) < 5, "Достигнут предел улучшения.");
        v = -Math.ceil(
          rigs[r.kind][2] *
            (cool ? 0.12 : 0.28) *
            (cool ? r.cool + 1 : r.level),
        );
        pay(-v);
        if (cool) r.cool++;
        else r.level++;
        label = cool ? "Охлаждение" : "Модернизация фермы";
      }
      break;
    }
    case "sellRig": {
      const r = rig();
      v = rigs[r.kind][2] * 0.7 * (1 - r.wear / 150);
      npcPays(v, 1);
      g.rigs = g.rigs.filter((x) => x.id !== i);
      label = "Продажа оборудования инженеру";
      break;
    }
    case "buyRoom":
      v = -realty[i][1];
      pay(-v);
      g.rooms.push({ id: g.serial++, kind: i, level: 1, tenant: false });
      label = "Покупка · " + realty[i][0];
      break;
    case "rent": {
      const r = room();
      need(
        r.tenant ||
          (!g.rigs.some((x) => x.room === i) &&
            !g.firms.some((f) => firms[f.kind][2] === r.kind) &&
            !(g.corp && r.kind === 2)),
        "Освободите помещение для арендатора.",
      );
      r.tenant = !r.tenant;
      label = r.tenant ? "Договор аренды с Мирой" : "Аренда завершена";
      break;
    }
    case "upgradeRoom": {
      const r = room();
      need(r.level < 5, "Максимальный уровень.");
      v = -realty[r.kind][1] * 0.25 * r.level;
      pay(-v);
      r.level++;
      label = "Улучшение объекта";
      break;
    }
    case "sellRoom": {
      const r = room();
      need(
        !r.tenant &&
          !g.rigs.some((x) => x.room === i) &&
          !g.firms.some((f) => firms[f.kind][2] === r.kind) &&
          !(g.corp && r.kind === 2),
        "Сначала освободите объект.",
      );
      v = realty[r.kind][1] * (0.8 + 0.15 * (r.level - 1));
      g.cash += v;
      g.rooms = g.rooms.filter((x) => x.id !== i);
      label = "Продажа объекта";
      break;
    }
    case "newFirm": {
      const d = firms[i];
      need(
        d[2] < 0 || g.rooms.some((r) => r.kind === d[2] && !r.tenant),
        "Нужен свободный объект: " + (realty.at(d[2])?.[0] ?? ""),
      );
      v = -d[1];
      pay(-v);
      g.firms.push({ id: g.serial++, kind: i, level: 1, stock: 0 });
      label = d[0];
      break;
    }
    case "upgradeFirm": {
      const f = firm();
      need(f.level < 5, "Максимальный уровень.");
      v = -firms[f.kind][1] * 0.3 * f.level;
      pay(-v);
      f.level++;
      label = "Расширение предприятия";
      break;
    }
    case "sellProduct": {
      const f = firm();
      const p = productPrice(g, f.kind),
        qty = Math.min(f.stock, Math.floor(g.budgets[3] / p));
      need(qty >= 0.01, "Пока нет продукции или бюджета у покупателя.");
      v = qty * p;
      npcPays(v, 3);
      f.stock -= qty;
      g.income[0] += v;
      label = "Поставка продукции Марку";
      break;
    }
    case "resources":
      v = -160;
      pay(160);
      g.resources += 20;
      g.budgets[2] += 160;
      label = "Закупка 20 ед. сырья у Аси";
      break;
    case "contract":
      need(g.contractUntil <= g.min, "Контракт уже действует.");
      v = -80;
      pay(80);
      g.contractUntil = g.min + 360;
      label = "Контракт на поставку · 6 ч";
      break;
    case "partner":
      need(g.firms.length && !g.partnership, "Нужно действующее предприятие.");
      v = -1000;
      pay(1000);
      g.partnership = true;
      label = "Совместное предприятие с Марком";
      break;
    case "friend":
      g.friends = g.friends.includes(i)
        ? g.friends.filter((x) => x !== i)
        : [...g.friends, i];
      return;
    case "group":
      g.groups = g.groups.includes(i)
        ? g.groups.filter((x) => x !== i)
        : [...g.groups, i];
      return;
    case "corp":
      need(
        !g.corp && g.rooms.some((r) => r.kind === 2 && !r.tenant),
        "Для корпорации нужен свободный офис.",
      );
      need(text.trim().length >= 2, "Введите название от двух символов.");
      v = -1000;
      pay(1000);
      g.corp = text.trim().slice(0, 32);
      label = "Создание корпорации";
      break;
    default:
      fail("Неизвестное действие.");
  }
  const badge = (
    {
      buy: "trade",
      sell: "trade",
      buyRoom: "land",
      install: "farm",
      newFirm: "factory",
      corp: "founder",
    } as Record<string, string>
  )[type];
  if (badge && !g.badges.includes(badge)) g.badges.push(badge);
  record(g, label, v);
  g.count++;
  g.xp += 10;
  snapshot(g);
}
