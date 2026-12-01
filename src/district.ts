import { maximumBuy } from "./localMarket.ts";
import {
  firms,
  people,
  realty,
  rigs,
  dayTime,
  industrialPermits,
  firmReserve,
} from "./catalog.ts";
import type { Game, Action } from "./engine.ts";
export const regions = [
  {
    name: "Северная гряда",
    energy: 0.8,
    land: 1,
    ore: 1.16,
    climate: -7,
    transport: 1.15,
  },
  {
    name: "Торговая бухта",
    energy: 1.14,
    land: 1.18,
    ore: 0.9,
    climate: 2,
    transport: 0.72,
  },
  {
    name: "Индустриальный пояс",
    energy: 0.94,
    land: 0.91,
    ore: 0.84,
    climate: 5,
    transport: 0.88,
  },
  {
    name: "Восточная дельта",
    energy: 0.9,
    land: 0.83,
    ore: 0.79,
    climate: 3,
    transport: 1.08,
  },
];
export const roomArt = [
  "garage",
  "warehouse",
  "office",
  "factory",
  "mall",
  "data-center",
  "business-center",
  "land",
  "industrial",
];
export const firmArt = [
  "components",
  "power",
  "warehouse",
  "farm",
  "office",
  "gpu",
  "server",
  "industrial",
  "server",
  "mall",
  "components",
  "data-center",
  "power",
  "industrial",
  "data-center",
  "power",
  "industrial",
];
export const professionNames = [
  "Майнер",
  "Предприниматель",
  "Энергетик",
  "Логист",
  "Девелопер",
  "Исследователь",
];
export const goods = [
  "Сырьё",
  "Комплектующие",
  "Энергоблоки",
  "Строймодули",
  "Модули GPU",
  "Поставки",
  "Прототипы",
  "Серверы",
  "Услуги",
  "Вычисления",
  "Партии товаров",
];
export const basePrices = [8, 29, 18, 51, 98, 22, 71, 86, 24, 31, 34];
export const outputIds = [1, 2, 5, 9, 8, 4, 7, 3, 6, 10, 8, 9, 2, 3, 9, 2, 6];
// Each cycle also buys grid energy, pays operators and dispatches freight.
export const inputs = [0, 0, 0, 2, 0, 1, 1, 0, 1, 1, 0, 7, 4, 4, 7, 4, 7];
export const studies = [
  "Энергоэффективность",
  "Микроархитектура",
  "Теплоотвод",
  "Автоматизация",
  "Маршрутизация",
  "Модульное строительство",
  "Исследовательская лаборатория",
];
export const requires = [-1, -1, 1, 1, -1, 4, 3];
export const effects = [
  "Тариф фермы −12%",
  "Хешрейт +10%",
  "Температура −6 °C",
  "Выпуск предприятий +15%",
  "Доставка −30%",
  "Строительство −15%",
  "Доступ к выдаче лицензий NPC",
];
export const orders = [
  { name: "Доставка сырья", good: 0, qty: 12, reward: 152, npc: 3 },
  { name: "Поставка оборудования", good: 4, qty: 3, reward: 360, npc: 1 },
  { name: "Производство комплектующих", good: 1, qty: 8, reward: 306, npc: 1 },
  { name: "Резерв электричества", good: 2, qty: 12, reward: 284, npc: 0 },
  { name: "Аренда объекта", good: -1, qty: 1, reward: 220, npc: 0 },
  { name: "Поставка для строительства", good: 3, qty: 6, reward: 384, npc: 3 },
  { name: "Обслуживание техники", good: 1, qty: 4, reward: 148, npc: 2 },
  { name: "Научные исследования", good: 6, qty: 3, reward: 284, npc: 1 },
];
export type Order = {
  id: number;
  kind: number;
  epoch: number;
  due: number;
  pay: number;
  status: "active" | "done" | "expired";
  tender: boolean;
  started: number;
  closed: number | null;
};
type Listing = {
  id: number;
  good: number;
  qty: number;
  ask: number;
  status: "open" | "sold" | "cancelled";
};
export type Room = ReturnType<typeof building>;
export type Firm = ReturnType<typeof business>;
export function building(id: number, kind: number, region: number) {
  return {
    id,
    kind,
    region,
    level: 1,
    tenant: false,
    condition: 100,
    rate: Number(realty[kind][2]),
    npc: -1,
    end: 0,
    nextExtraction: 0,
    earned: 0,
    paid: 0,
    trail: [] as { t: number; label: string }[],
  };
}
export function business(
  id: number,
  kind: number,
  region: number,
  roomId: number | null,
) {
  return {
    id,
    kind,
    region,
    roomId,
    level: 1,
    stock: 0,
    name: firms[kind][0] as string,
    logo: 0,
    funds: 0,
    staff: [] as number[],
    branches: 0,
    equipment: 0,
    leased: false,
    autoFund: false,
    autoSell: false,
    earned: 0,
    spent: 0,
    produced: 0,
    report: [] as { t: number; v: number }[],
  };
}
export function district() {
  return {
    region: 0,
    goods: goods.map(() => 0),
    npcStock: goods.map<number>((_, i) => (i === 0 ? 160 : 30)),
    orders: [] as Order[],
    listings: [] as Listing[],
    tech: [] as number[],
    licensed: [] as number[],
    professions: professionNames.map(() => 0),
    rep: 0,
    expenses: 0,
    gross: 0,
    flows: [] as {
      t: number;
      ore: number;
      minedCoins?: Record<number, number>;
      elec: number;
      lease: number;
      maintenance: number;
      production: number;
      revenue: number;
    }[],
    basis: Array<number>(8).fill(0),
    basisUnits: Array<number>(8).fill(0),
    volume: Array<number>(8).fill(0),
    shares: firms.map(() => 0),
    marketStars: [] as number[],
    cashHidden: false,
    shortcuts: ["mining", "realty", "firms", "market"],
    lastJob: -240,
    powerUntil: 0,
    treasury: 0,
    members: [] as number[],
    votes: [] as number[],
    contribution: [0, 0, 0, 0, 0],
    participation: 0,
    projectDone: false,
    corpLogo: 0,
    corpFirm: 0,
    corpRoom: 0,
    corpOrder: false,
    corpSales: 0,
    corpRoles: people.map(() => "Участник"),
    corpProposal: 0,
    projectKind: 0,
    projects: [] as number[],
    auctions: [] as {
      period: number;
      bid: number;
      status: "pending" | "won" | "lost";
    }[],
    npcAssets: people.map(() => goods.map(() => 0)),
    npcOutput: people.map(() => 0),
    boughtCompanies: [] as number[],
    propertyIds: [] as number[],
    npcHistory: people.map(() => [] as string[]),
    receipts: [] as string[],
  };
}
export function periodFlow(g: Game) {
  const t = Math.floor(g.min / 60) * 60;
  let flow = g.flows[g.flows.length - 1];
  if (!flow || flow.t !== t) {
    flow = {
      t,
      ore: 0,
      elec: 0,
      lease: 0,
      maintenance: 0,
      production: 0,
      revenue: 0,
    };
    g.flows = [...g.flows.slice(-71), flow];
  }
  return flow;
}
export const quantity = (g: Game, id: number) =>
  id === 0 ? g.resources : g.goods[id];
export function changeQty(g: Game, id: number, delta: number) {
  if (id === 0) g.resources += delta;
  else g.goods[id] += delta;
}
export const event = (g: Game) => Math.floor(g.min / 240) % 8;
export const tradePrice = (g: Game, id: number) =>
  Math.round(
    basePrices[id] *
      (id === 0 ? regions[g.region].ore : 1) *
      (event(g) === 1 && id === 1 ? 1.2 : 1) *
      100,
  ) / 100;
export const roomPrice = (region: number, i: number, discount = false) =>
  Math.round(
    realty[i][1] * regions[region].land * (discount && region === 2 ? 0.92 : 1),
  );
export const roomValue = (r: Room) =>
  roomPrice(r.region, r.kind) *
  (0.8 + 0.15 * (r.level - 1)) *
  (0.65 + 0.0035 * r.condition);
export const floorArea = (r: Room) =>
  [32, 220, 115, 680, 1200, 450, 1950, 800, 3200][r.kind] * r.level;
export const constructionPrice = (g: Game, r: Room, i: number) =>
  Math.ceil(roomPrice(r.region, i) * 0.72 * (g.tech.includes(5) ? 0.85 : 1));
export function note(g: Game, who: number, msg: string) {
  g.npcHistory[who] = [
    dayTime(g.min) + " · " + msg,
    ...g.npcHistory[who],
  ].slice(0, 12);
}
export const roomLog = (g: Game, r: Room, label: string) => {
  r.trail = [{ t: g.min, label }, ...r.trail].slice(0, 20);
};
export const roomBusy = (g: Game, r: Room) =>
  g.propertyIds.includes(r.id) ||
  g.corpRoom === r.id ||
  g.rigs.some((x) => x.room === r.id) ||
  g.firms.some((x) => x.roomId === r.id) ||
  !!(g.corp && g.rooms.find((x) => x.kind === 2 && !x.tenant)?.id === r.id);
export function tenantOffers(g: Game, r: Room, rate: number, hours: number) {
  const prefs = [
    [2, 4, 6],
    [0, 3, 5, 8],
    [1, 7],
    [1, 4, 8],
  ];
  return people
    .map((_, i) => {
      const weight = prefs[i].includes(r.kind) ? 1.26 : 1.02;
      const max =
        realty[r.kind][2] *
        r.level *
        weight *
        (0.55 + r.condition * 0.0045) *
        regions[r.region].land *
        (event(g) === 2 ? 1.2 : 1);
      return {
        i,
        max,
        accept: rate > 0 && rate <= max && g.budgets[i] >= rate * hours * 0.7,
      };
    })
    .sort((a, b) => b.max - a.max);
}
export const leaseFactor = (g: Game, r: Room) =>
  r.tenant
    ? Math.min(
        1,
        0.7 +
          (event(g) === 2 ? 0.16 : 0) +
          r.level * 0.035 +
          (r.condition - 90) * 0.003,
      )
    : 0;
export function firmSite(g: Game, kind: number) {
  return g.rooms.find(
    (room) =>
      room.kind === firms[kind][2] &&
      room.region === g.region &&
      !room.tenant &&
      !roomBusy(g, room),
  );
}

export function playerReputation(g: Game) {
  return g.rep + Math.floor(g.count / 3) + g.friends.length * 2 + (g.partnership ? 10 : 0);
}

export function firmRequirements(g: Game, kind: number) {
  const permit = industrialPermits[kind];
  if (!permit) return [];
  const unmet: string[] = [];
  if (playerReputation(g) < permit.reputation)
    unmet.push("репутация " + permit.reputation);
  if (!g.firms.some((firm) => firm.level >= permit.level))
    unmet.push("действующая компания уровня " + permit.level);
  if (!firmSite(g, kind))
    unmet.push(
      "свой объект «" + realty[Number(firms[kind][2])][0] + "» в регионе",
    );
  return unmet;
}

export function productPrice(g: Game, kind: number) {
  return (
    firms[kind][5] *
    (event(g) === 5 ? 1.25 : 1) *
    (g.contractUntil > g.min ? 1.12 : 1)
  );
}

export function sellFirmStock(g: Game, firm: Firm, automatic = false) {
  const price = productPrice(g, firm.kind) * (automatic ? 0.88 : 1);
  const limit = automatic
    ? Math.ceil(firms[firm.kind][4] * cycleRate(g, firm))
    : Infinity;
  const quantity = Math.min(
    firm.stock,
    Math.floor(g.budgets[3] / price),
    limit,
  );
  if (quantity < 0.01) return 0;
  const revenue = quantity * price;
  g.budgets[3] -= revenue;
  firm.stock -= quantity;
  firm.funds += revenue;
  firm.earned += revenue;
  g.gross += revenue;
  g.income[0] += revenue;
  periodFlow(g).revenue += revenue;
  g.npcAssets[3][outputIds[firm.kind]] += quantity;
  note(g, 3, "Поставка · " + firm.name);
  return revenue;
}

export const expansionCost = (firm: Firm, type: "branch" | "machine") =>
  Math.ceil(
    firms[firm.kind][1] *
      (type === "branch" ? 0.13 : 0.065) *
      (1 + (type === "branch" ? firm.branches : firm.equipment)),
  );

export const stockCap = (f: Firm) =>
  24 * (f.level + f.branches) * (1 + f.equipment * 0.15);
export const cycleRate = (g: Game, f: Firm) =>
  f.level *
  ([1, 1.04, 1.12, 1.08][f.region] ?? 1) *
  (1 + 0.45 * f.branches + 0.22 * f.staff.length + 0.15 * f.equipment) *
  (g.partnership ? 1.15 : 1) *
  (g.tech.includes(3) ? 1.15 : 1);
export function cycleCost(g: Game, f: Firm) {
  return (
    firms[f.kind][6] +
    regions[f.region].energy * 2 +
    (f.leased ? 8 : 0) +
    f.staff.length * 3 +
    regions[f.region].transport *
      (event(g) === 6 ? 2 : 1) *
      (g.tech.includes(4) ? 0.7 : 1)
  );
}
export function idle(g: Game, f: Firm) {
  if (f.stock >= stockCap(f) - 1e-7) return "Склад заполнен";
  if (quantity(g, inputs[f.kind]) < 0.00001)
    return "Требуется " + goods[inputs[f.kind]].toLowerCase();
  if (f.funds + (f.autoFund ? g.cash : 0) < 0.01)
    return "Нужен оборотный капитал";
  return "Производство работает";
}
export const sharePrice = (g: Game, k: number) =>
  +(
    firms[k][5] *
    (1 +
      0.06 * Math.sin(g.min / 240 + k) +
      Math.min(
        0.35,
        g.firms
          .filter((f) => f.kind === k)
          .reduce((s, f) => s + f.produced, 0) / 400,
      ) +
      (event(g) === 5 ? 0.1 : 0))
  ).toFixed(2);
export function operate(g: Game, f: Firm, h: number) {
  const bill = cycleCost(g, f),
    input = inputs[f.kind],
    rate = cycleRate(g, f),
    out = firms[f.kind][4];
  const u = Math.min(
    h * rate,
    (f.funds + (f.autoFund ? g.cash : 0)) / bill,
    quantity(g, input),
    Math.max(0, stockCap(f) - f.stock) / out,
  );
  if (u <= 0) return;
  const energy =
      f.kind === 1 || input === 2 ? 0 : Math.min(g.goods[2], u * 0.1),
    freight = input === 5 ? 0 : Math.min(g.goods[5], u * 0.05);
  g.goods[2] -= energy;
  g.goods[5] -= freight;
  const cost =
      u * bill -
      energy * regions[f.region].energy * 16 -
      freight * regions[f.region].transport * 12,
    transfer = Math.max(0, cost - f.funds);
  g.cash = Math.max(0, g.cash - transfer);
  f.funds = Math.max(0, f.funds + transfer - cost);
  changeQty(g, input, -u);
  for (const employee of f.staff) g.budgets[employee] += u * 3;
  if (f.leased) g.budgets[0] += u * 8;
  f.spent += cost;
  periodFlow(g).production += cost;
  g.expenses += cost;
  f.produced += u * out;
  f.stock += u * out;
  g.income[0] -= cost;
}
export function closePeriod(g: Game, old: number) {
  for (const o of g.orders)
    if (o.status === "active" && g.min >= o.due) {
      o.status = "expired";
      o.closed = g.min;
      g.budgets[orders[o.kind].npc] += o.pay;
    }
  for (const r of g.rooms)
    if (r.tenant && r.end <= g.min) {
      roomLog(g, r, "Истёк договор · " + people[r.npc].name);
      r.tenant = false;
      r.npc = -1;
    }
  if (Math.floor(g.min / 1440) > Math.floor(old / 1440)) {
    const entitlement = g.shares.reduce((sum, units, k) => {
      const output = g.firms
        .filter((company) => company.kind === k)
        .reduce((total, company) => total + company.produced, 0);
      return sum + units * sharePrice(g, k) * (output > 0 ? 0.008 : 0.003);
    }, 0);
    const credit = Math.floor(Math.min(entitlement, g.budgets[3] * 0.12));
    if (credit > 0) {
      g.budgets[3] -= credit;
      g.cash += credit;
      g.dividends += credit;
      g.history = [
        { t: g.min, label: "Дивиденды по акциям", value: credit },
        ...g.history,
      ].slice(0, 150);
    }
  }
  if (Math.floor(g.min / 60) !== Math.floor(old / 60)) {
    g.shareHistory = [
      ...g.shareHistory.slice(-47),
      { minute: g.min, prices: firms.map((_, kind) => sharePrice(g, kind)) },
    ];
    for (const f of g.firms) {
      if (f.autoSell) {
        const revenue = sellFirmStock(g, f, true);
        if (revenue > 0)
          g.history = [
            { t: g.min, label: "Сбыт · " + f.name, value: revenue },
            ...g.history,
          ].slice(0, 150);
      }
      f.report = [...f.report, { t: g.min, v: f.earned - f.spent }].slice(-48);
    }
    for (const l of g.listings.filter((l) => l.status === "open")) {
      const buyer = 3;
      if (
        l.ask > tradePrice(g, l.good) * 1.12 ||
        g.budgets[buyer] < l.ask * l.qty
      )
        continue;
      const sum = l.ask * l.qty;
      g.budgets[buyer] -= sum;
      g.cash += sum;
      l.status = "sold";
      g.npcAssets[buyer][l.good] += l.qty;
      note(g, buyer, "Покупка · " + goods[l.good]);
      g.history.unshift({
        t: g.min,
        label: "Объявление · " + goods[l.good],
        value: sum,
      });
      g.history = g.history.slice(0, 150);
    }
  }
  if (Math.floor(old / 240) !== Math.floor(g.min / 240)) {
    people.forEach((p, i) => {
      const inventory = g.npcAssets[i];
      let sales = 0;
      inventory.forEach((value, id) => {
        const sold = Math.min(value, 4 + i);
        inventory[id] -= sold;
        sales += sold * basePrices[id];
      });
      g.budgets[i] += sales;
      g.npcOutput[i] += 4 + i;
      if (sales > 0)
        note(
          g,
          i,
          "Продажа запасов внешним заказчикам · " + Math.round(sales) + " W",
        );
      const income = Math.min(
        p.budget * 0.12,
        Math.max(0, p.budget - g.budgets[i]),
      );
      g.budgets[i] += income;
      if (income)
        note(g, i, "Выручка от внешних заказов · " + Math.round(income) + " W");
    });
    g.npcStock = g.npcStock.map((n, i) =>
      Math.min(i === 0 ? 200 : 48, n + (i === 0 ? 32 : 5)),
    );
    for (const a of g.auctions.filter((a) => a.status === "pending")) {
      const other = Math.min(g.budgets[1], 174 + (a.period % 3) * 6);
      if (a.bid >= other) {
        changeQty(g, 1, 6);
        g.budgets[2] += a.bid;
        a.status = "won";
      } else {
        g.cash += a.bid;
        g.budgets[1] -= other;
        g.budgets[2] += other;
        a.status = "lost";
      }
      note(g, 2, "Закрыт аукцион комплектующих");
      g.history.unshift({
        t: g.min,
        label:
          a.status === "won"
            ? "Аукцион · 6 комплектующих"
            : "Аукцион · возврат предложения",
        value: a.status === "won" ? 0 : a.bid,
      });
    }
  }
}
const insist = (v: unknown, msg: string) => {
  if (!v) throw Error(msg);
};
function spend(g: Game, amount: number) {
  insist(
    Number.isFinite(amount) && amount >= 0 && g.cash >= amount,
    "Недостаточно свободных W.",
  );
  g.cash -= amount;
}
const valid = (n: number) => Number.isFinite(n) && n > 0 && n <= 1e7;
export function special(
  g: Game,
  { type, i = 0, q = 1, text = "" }: Action,
): [string, number] | null {
  const r = g.rooms.find((r) => r.id === i),
    f = g.firms.find((f) => f.id === i);
  const npc = (n: number, who: number) => {
    insist(g.budgets[who] >= n, "У NPC недостаточно средств.");
    g.budgets[who] -= n;
    g.cash += n;
  };
  switch (type) {
    case "region":
      insist(
        !!regions[i] && (i !== 3 || g.min >= 1680),
        "Восточная дельта откроется на 28-м игровом часу.",
      );
      g.region = i;
      return ["", 0];
    case "privacy":
      g.cashHidden = !g.cashHidden;
      return ["", 0];
    case "quick": {
      const ids = text.split(",");
      insist(
        ids.length >= 1 && ids.length <= 4,
        "Выберите от 1 до 4 действий.",
      );
      g.shortcuts = [...new Set(ids)];
      return ["", 0];
    }
    case "marketStar":
      g.marketStars = g.marketStars.includes(i)
        ? g.marketStars.filter((x) => x !== i)
        : [...g.marketStars, i];
      return ["", 0];
    case "extract": {
      insist(
        r?.kind === 7 && !r.tenant && r.nextExtraction <= g.min,
        "Нужен свободный участок и восстановившийся запас.",
      );
      const qty = Math.floor(9 / regions[r!.region].ore);
      spend(g, 24);
      g.budgets[2] += 24;
      g.resources += qty;
      r!.nextExtraction = g.min + 120;
      g.expenses += 24;
      roomLog(g, r!, "Добыто сырьё · " + qty + " ед.");
      return ["Добыча сырья · " + qty + " ед.", -24];
    }
    case "roomRepair": {
      insist(r && r.condition < 99.99, "Объект в хорошем состоянии.");
      const cost = Math.ceil(
        ((100 - r!.condition) * roomPrice(r!.region, r!.kind)) / 600,
      );
      spend(g, cost);
      r!.condition = 100;
      roomLog(g, r!, "Капитальный ремонт");
      return ["Ремонт недвижимости", -cost];
    }
    case "build": {
      insist(
        r?.kind === 7 && !r.tenant && !roomBusy(g, r),
        "Нужен свободный участок.",
      );
      insist(realty[q] && q !== 7, "Выберите здание.");
      insist(
        quantity(g, 3) >= 4,
        "Нужно 4 строймодуля с рынка или предприятия.",
      );
      const cost = constructionPrice(g, r!, q);
      spend(g, cost);
      changeQty(g, 3, -4);
      r!.kind = q;
      r!.rate = realty[q][2];
      r!.condition = 100;
      roomLog(g, r!, "Построен объект · " + realty[q][0]);
      return ["Строительство · " + realty[q][0], -cost];
    }
    case "lease":
    case "renew": {
      insist(
        r && (!r.tenant || type === "renew") && !roomBusy(g, r),
        "Освободите помещение для аренды.",
      );
      insist(
        type !== "renew" || (r!.tenant && r!.rate > 0),
        "Предоплаченный контракт имеет фиксированный срок.",
      );
      const hours = Number(text) || 6;
      insist(
        [6, 12, 24].includes(hours) && valid(q),
        "Проверьте ставку и срок договора.",
      );
      const offer = tenantOffers(g, r!, q, hours).find(
        (o) => o.accept && (type !== "renew" || r!.npc === o.i),
      );
      insist(
        offer,
        "Условия не подходят арендаторам. Снизьте ставку или срок.",
      );
      r!.rate = q;
      r!.npc = offer!.i;
      r!.tenant = true;
      r!.end =
        (type === "renew" ? Math.max(r!.end, g.min) : g.min) + hours * 60;
      const msg =
        (type === "renew" ? "Продление" : "Аренда") +
        " · " +
        people[offer!.i].name;
      roomLog(g, r!, msg);
      note(g, offer!.i, msg + " · " + realty[r!.kind][0]);
      return [msg, 0];
    }
    case "supply": {
      insist(
        goods[i] && valid(q) && Number.isInteger(q) && g.npcStock[i] >= q,
        "Проверьте количество и остаток на рынке.",
      );
      const sum = tradePrice(g, i) * q;
      spend(g, sum);
      g.budgets[2] += sum;
      g.npcStock[i] -= q;
      changeQty(g, i, q);
      note(g, 2, "Продажа · " + goods[i]);
      return ["Закупка · " + goods[i], -sum];
    }
    case "list": {
      const ask = Number(text);
      insist(
        goods[i] && valid(q) && valid(ask) && quantity(g, i) >= q,
        "Проверьте остаток, количество и цену.",
      );
      insist(
        g.listings.filter((l) => l.status === "open").length < 12,
        "Можно разместить до 12 объявлений.",
      );
      changeQty(g, i, -q);
      g.listings = g.listings
        .filter((l) => l.status === "open")
        .concat(g.listings.filter((l) => l.status !== "open").slice(-30));
      g.listings.push({ id: g.serial++, qty: q, good: i, ask, status: "open" });
      return ["Размещено · " + goods[i], 0];
    }
    case "unlist": {
      const l = g.listings.find((l) => l.id === i && l.status === "open");
      insist(l, "Объявление закрыто.");
      changeQty(g, l!.good, l!.qty);
      l!.status = "cancelled";
      return ["Объявление снято", 0];
    }
    case "auction": {
      const period = Math.floor(g.min / 240);
      insist(
        valid(q) && q >= 150 && !g.auctions.some((a) => a.period === period),
        "Минимум 150 W и одно предложение на сессию.",
      );
      insist(g.npcStock[1] >= 6, "Лот распродан.");
      spend(g, q);
      g.npcStock[1] -= 6;
      g.auctions = [
        ...g.auctions.slice(-10),
        { period, bid: q, status: "pending" },
      ];
      return ["Аукцион · средства зарезервированы", -q];
    }
    case "takeOrder": {
      const d = orders[i],
        epoch = Math.floor(g.min / 240),
        tender = text === "tender";
      insist(
        d && !g.orders.some((o) => o.kind === i && o.epoch === epoch),
        "Вы уже участвовали в этом заказе.",
      );
      const pay = q === 1 ? d.reward : q;
      insist(
        valid(pay) &&
          pay >= d.reward * 0.75 &&
          pay <= d.reward * (tender ? 0.97 : 1.08),
        "Цена выше предложения конкурента или вне условий.",
      );
      insist(g.budgets[d.npc] >= pay, "Заказчику не хватает бюджета.");
      g.budgets[d.npc] -= pay;
      g.orders = g.orders.filter(
        (o) =>
          o.status === "active" || o.epoch === epoch || o.epoch >= epoch - 16,
      );
      g.orders.push({
        id: g.serial++,
        kind: i,
        epoch,
        due: g.min + 360,
        pay,
        status: "active",
        tender,
        started: g.min,
        closed: null,
      });
      note(g, d.npc, "Заказ принят · " + d.name);
      return ["Принят заказ · " + d.name, 0];
    }
    case "deliver": {
      const o = g.orders.find(
        (o) => o.id === i && o.status === "active" && o.due > g.min,
      );
      insist(o, "Контракт уже закрыт.");
      const d = orders[o!.kind];
      if (d.good === -1) {
        const rr = g.rooms.find((x) => !x.tenant && !roomBusy(g, x));
        insist(rr, "Нужен свободный объект.");
        rr!.tenant = true;
        rr!.npc = d.npc;
        rr!.end = g.min + 360;
        rr!.rate = 0;
        roomLog(g, rr!, "Предоплата по контракту аренды");
      } else {
        insist(quantity(g, d.good) >= d.qty, "Недостаточно товара на складе.");
        changeQty(g, d.good, -d.qty);
        g.npcAssets[d.npc][d.good] += d.qty;
      }
      g.cash += o!.pay;
      g.gross += o!.pay;
      o!.status = "done";
      o!.closed = g.min;
      g.rep += 3;
      note(g, d.npc, "Исполнен заказ · " + d.name);
      return ["Выполнен заказ · " + d.name, o!.pay];
    }
    case "fund": {
      insist(f && valid(q), "Проверьте сумму.");
      spend(g, q);
      f!.funds += q;
      return ["Взнос · " + f!.name, -q];
    }
    case "withdraw": {
      insist(
        f && valid(q) && f.funds >= q,
        "Недостаточно средств предприятия.",
      );
      f!.funds -= q;
      g.cash += q;
      return ["Вывод из кассы предприятия", q];
    }
    case "hire": {
      insist(
        f && people[q] && !g.firms.some((x) => x.staff.includes(q)),
        "Сотрудник уже занят.",
      );
      spend(g, 120);
      f!.staff.push(q);
      note(g, q, "Найм · " + f!.name);
      return ["Найм · " + people[q].name, -120];
    }
    case "branch":
    case "machine": {
      insist(
        f && (type === "branch" ? f.branches : f.equipment) < 4,
        "Лимит расширения.",
      );
      const cost = expansionCost(f!, type);
      insist(f!.funds >= cost, "Пополните кассу предприятия.");
      f!.funds -= cost;
      f!.spent += cost;
      g.expenses += cost;
      if (type === "branch") f!.branches++;
      else f!.equipment++;
      return [
        type === "branch"
          ? "Открытие филиала"
          : "Покупка производственной линии",
        -cost,
      ];
    }
    case "transferStock": {
      insist(f && valid(q) && q <= f.stock, "Недостаточно продукции.");
      f!.stock -= q;
      changeQty(g, outputIds[f!.kind], q);
      return ["Отгрузка на общий склад", 0];
    }
    case "rigLease": {
      const rig = g.rigs.find((x) => x.id === i);
      insist(
        rig && rig.room === null && rig.rentalUntil <= g.min,
        "Сначала освободите оборудование.",
      );
      const fee = Math.ceil(rigs[rig!.kind][2] * 0.025);
      npc(fee, 1);
      rig!.rentalUntil = g.min + 360;
      rig!.wear = Math.min(100, rig!.wear + 1);
      g.gross += fee;
      note(g, 1, "Аренда " + rigs[rig!.kind][0]);
      return ["Сдача техники на 6 ч", fee];
    }
    case "cloud":
      insist(g.powerUntil <= g.min, "Мощность уже арендована.");
      spend(g, 40);
      g.budgets[1] += 40;
      g.powerUntil = g.min + 180;
      return ["Аренда вычислений на 3 ч", -40];
    case "study": {
      insist(
        studies[i] &&
          !g.tech.includes(i) &&
          (requires[i] < 0 || g.tech.includes(requires[i])),
        "Проверьте предыдущий узел дерева.",
      );
      insist(g.resources >= 8, "Требуется 8 единиц сырья.");
      spend(g, 480);
      g.resources -= 8;
      g.tech.push(i);
      return ["Исследование · " + studies[i], -480];
    }
    case "license": {
      insist(
        g.tech.includes(6) && g.tech.includes(i) && !g.licensed.includes(i),
        "Нужны патент и исследовательская лаборатория.",
      );
      npc(180, 1);
      g.licensed.push(i);
      return ["Лицензия инженеру · " + studies[i], 180];
    }
    case "deployRig": {
      insist(quantity(g, 4) >= 3, "Для сборки нужны 3 модуля GPU.");
      changeQty(g, 4, -3);
      g.rigs.push({
        id: g.serial++,
        kind: 0,
        room: null,
        wear: 0,
        cool: 0,
        level: 1,
        rentalUntil: 0,
      });
      return ["Собрана карта Arc G4", 0];
    }
    case "buyCompany": {
      insist(
        [1, 2, 8].includes(i) && !g.boughtCompanies.includes(i),
        "Предприятие уже продано.",
      );
      const value = firms[i][1] + 1150;
      spend(g, value);
      const f = business(g.serial++, i, g.region, null);
      f.name = ["Полярный ток", "Порт Транзит", "Бюро Спектр"][
        [1, 2, 8].indexOf(i)
      ];
      f.leased = firms[i][2] >= 0;
      f.stock = 5;
      f.equipment = 1;
      f.funds = firmReserve(i);
      g.firms.push(f);
      g.boughtCompanies.push(i);
      g.budgets[0] += value;
      note(g, 0, "Продажа предприятия · " + f.name);
      return ["Покупка предприятия · " + f.name, -value];
    }
    case "work": {
      insist(
        people[i] && g.min - g.lastJob >= 240,
        "Следующая смена доступна через 4 игровых часа.",
      );
      npc(85, i);
      g.lastJob = g.min;
      g.rep++;
      note(g, i, "Оплата смены · 85 W");
      return ["Работа по найму · " + people[i].name, 85];
    }
    case "liquidateShares": {
      const value = g.shares.reduce(
        (cash, units, k) => cash + units * sharePrice(g, k),
        0,
      );
      insist(value > 0, "В портфеле нет акций.");
      g.shares.fill(0);
      g.cash += value;
      return ["Продажа всех акций", value];
    }
    case "withdrawAll": {
      const value = g.firms.reduce((cash, company) => cash + company.funds, 0);
      insist(value > 0, "Кассы предприятий пусты.");
      for (const company of g.firms) company.funds = 0;
      g.cash += value;
      return ["Снятие из всех касс", value];
    }
    case "sellAllProduction": {
      const revenue = g.firms.reduce(
        (total, company) => total + sellFirmStock(g, company),
        0,
      );
      insist(
        revenue > 0,
        "Нет продукции или у покупателя закончились средства.",
      );
      return ["Продажа продукции предприятий", revenue];
    }
    case "repairAllRooms": {
      const targets = g.rooms.filter((room) => room.condition < 99.99);
      insist(targets.length > 0, "Все здания в хорошем состоянии.");
      const cost = targets.reduce(
        (sum, room) =>
          sum +
          Math.ceil(
            ((100 - room.condition) * roomPrice(room.region, room.kind)) / 600,
          ),
        0,
      );
      spend(g, cost);
      for (const room of targets) {
        room.condition = 100;
        roomLog(g, room, "Капитальный ремонт");
      }
      return ["Ремонт всех зданий", -cost];
    }
    case "sharesBuy":
    case "sharesSell": {
      insist(firms[i], "Эмитент не найден.");
      const price = sharePrice(g, i);
      const buy = type === "sharesBuy";
      const units =
        text === "all" ? (buy ? maximumBuy(g.cash, price) : g.shares[i]) : q;
      insist(
        valid(units) && Number.isInteger(units),
        "Введите целое количество акций.",
      );
      const sum = price * units;
      if (buy) {
        spend(g, sum);
        g.shares[i] += units;
      } else {
        insist(g.shares[i] >= units, "Недостаточно акций.");
        g.shares[i] -= units;
        g.cash += sum;
      }
      return ["Акции · " + firms[i][0], type === "sharesBuy" ? -sum : sum];
    }
    case "corpBadge":
      insist(
        g.corp && Number.isInteger(i) && i >= 0 && i < 4,
        "Сначала создайте корпорацию.",
      );
      g.corpLogo = i;
      return ["", 0];
    case "role":
      insist(
        g.members.includes(i) &&
          ["Участник", "Снабженец", "Директор"].includes(text),
        "Выберите участника и должность.",
      );
      g.corpRoles[i] = text;
      return ["Должность · " + people[i].name, 0];
    case "poolFirm":
      insist(
        g.corp && f && !g.corpFirm,
        "Можно передать одно совместное предприятие.",
      );
      g.corpFirm = i;
      return ["Совместное предприятие · " + f!.name, 0];
    case "collectiveOrder": {
      const supplier = g.members.find((n) => g.corpRoles[n] === "Снабженец");
      const plant = g.firms.find((f) => f.id === g.corpFirm);
      insist(
        supplier !== undefined && plant && g.corp,
        "Нужны снабженец и общее предприятие.",
      );
      insist(
        !g.corpOrder && plant!.stock >= 5 && g.budgets[3] >= 250,
        "Нужны 5 единиц продукции и бюджет заказчика.",
      );
      plant!.stock -= 5;
      g.budgets[3] -= 250;
      g.treasury += 250;
      g.corpSales += 250;
      g.corpOrder = true;
      g.rep += 3;
      note(g, 3, "Корпоративная поставка");
      return ["Коллективная поставка · 250 W в казну", 0];
    }
    case "newProject":
      insist(
        g.corp &&
          g.projectDone &&
          [0, 1, 2].includes(i) &&
          !g.projects.includes(i),
        "Проект уже выполнен.",
      );
      g.projectKind = i;
      g.projectDone = false;
      g.votes = [];
      g.contribution = [0, 0, 0, 0, 0];
      return ["Новый коллективный проект", 0];
    case "corpTransfer": {
      const plant = g.firms.find((f) => f.id === g.corpFirm);
      insist(
        plant &&
          g.treasury >= 100 &&
          g.members.some((n) => g.corpRoles[n] === "Директор"),
        "Нужны директор, общее предприятие и 100 W в казне.",
      );
      g.treasury -= 100;
      plant!.funds += 100;
      return ["Финансирование совместного предприятия", 0];
    }
    case "corpFund":
      insist(g.corp && valid(q), "Сначала создайте корпорацию.");
      spend(g, q);
      g.treasury += q;
      return ["Взнос в казну", -q];
    case "invite": {
      insist(
        g.corp && g.friends.includes(i) && !g.members.includes(i),
        "Можно пригласить друга NPC один раз.",
      );
      g.members.push(i);
      return ["Участник · " + people[i].name, 0];
    }
    case "vote": {
      insist(
        g.corp && !g.votes.length && g.members.length,
        "Нужен хотя бы один участник.",
      );
      g.votes = [
        ...(q === 1 ? [-1] : []),
        ...g.members.filter((i) => g.budgets[i] > 100),
      ];
      g.corpProposal++;
      return ["Голосование по дата-центру завершено", 0];
    }
    case "project": {
      const ids = [3, 4, 5, 2, -1],
        targets = [6, 3, 4, 8, 2];
      insist(
        g.corp && g.votes.length > (g.members.length + 1) / 2 && !g.projectDone,
        "Требуется большинство голосов.",
      );
      insist(
        i >= 0 && i < 5 && g.contribution[i] < targets[i],
        "Позиция уже закрыта.",
      );
      if (i === 4) {
        insist(
          g.members.length && g.treasury >= 100,
          "В казне нужно 100 W для оплаты бригады.",
        );
        g.treasury -= 100;
        g.budgets[g.members[0]] += 100;
      } else {
        insist(quantity(g, ids[i]) >= 1, "Нужен материал на общем складе.");
        changeQty(g, ids[i], -1);
      }
      g.contribution[i]++;
      g.participation++;
      if (g.contribution.every((n, k) => n >= targets[k])) {
        g.projectDone = true;
        g.projects.push(g.projectKind);
        g.rep += 20;
        const result = building(g.serial++, [5, 8, 3][g.projectKind], g.region);
        g.corpRoom = result.id;
        g.propertyIds.push(result.id);
        g.rooms.push(result);
      }
      return ["Вклад в корпоративный дата-центр", 0];
    }
    default:
      return null;
  }
}
