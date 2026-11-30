import {
  customCoinPrice,
  listingFee,
  customCoinLimit,
  maximumBuy,
  type CustomCoin,
} from "./localMarket.ts";
import {
  freshTap,
  tapCost,
  settleTap,
  tapLevel,
  upgrades,
  type Upgrade,
  tapReward,
  activeTapBoost,
  tapBoostForPress,
  triggerTapBoost,
  upgradeLimit,
} from "./tap.ts";
import {
  coins,
  rigs,
  realty,
  firms,
  people,
  startingCash,
  firmReserve,
  firmMaxLevel,
  industrialRigs,
} from "./catalog.ts";
import {
  district,
  building,
  business,
  operate,
  closePeriod,
  special,
  leaseFactor,
  roomValue,
  roomBusy,
  roomLog,
  roomPrice,
  event,
  regions,
  cycleRate,
  cycleCost,
  idle,
  tradePrice,
  sharePrice,
  note,
  inputs,
  firmRequirements,
  firmSite,
  sellFirmStock,
  productPrice,
  periodFlow,
  type Room,
  type Firm,
} from "./district.ts";
export type { Room, Firm } from "./district.ts";
export type Rig = {
  id: number;
  kind: number;
  room: number | null;
  wear: number;
  level: number;
  cool: number;
  rentalUntil: number;
};
export const rigRepairCost = (rig: Rig) =>
  Math.ceil((rigs[rig.kind][2] * rig.wear) / 250);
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
    ...district(),
    tap: freshTap(),
    notices: true,
    snow: true,
    frost: true,
    customCoins: [] as CustomCoin[],
    dividends: 0,
    shareHistory: [] as { minute: number; prices: number[] }[],
    nextBulkRepair: 0,
    farmCoins: {} as Record<number, number>,
    cash: startingCash,
    initialCapital: startingCash,
    min: 0,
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
    history: [
      { t: 0, label: "Стартовый капитал", value: startingCash },
    ] as Log[],
    equity: [{ t: 0, v: startingCash }],
    trades: 0,
    badges: [] as string[],
  };
}
export const eventId = (g: Game) => event(g);
export const price = (g: Game, i: number) => quote(i, Math.floor(g.min / 5));
export const rigCost = (g: Game, i: number) =>
  rigs[i][2] * (eventId(g) === 1 ? 1.2 : 1);
export { productPrice } from "./district.ts";
export const occupancy = leaseFactor;
export const rent = (g: Game, r: Room) => r.rate * occupancy(g, r);
export const upkeep = (r: Room) => realty[r.kind][3] * r.level;
export const capacity = (g: Game, r: Room) =>
  r.tenant
    ? 0
    : realty[r.kind][4] * r.level -
      g.rigs.reduce(
        (slots, rig) =>
          slots +
          (rig.room === r.id ? (industrialRigs[rig.kind]?.slots ?? 1) : 0),
        0,
      );
export const bulkRepairInterval = 60 * 60 * 1000;
export const repairableRigs = (game: Game) =>
  game.rigs.filter(
    (machine) => machine.wear > 0.01 && machine.rentalUntil <= game.min,
  );
export const bulkRepairCost = (game: Game) =>
  repairableRigs(game).reduce(
    (sum, machine) => sum + rigRepairCost(machine),
    0,
  );
export function canInstall(g: Game, rig: Rig, room: Room) {
  const spec = industrialRigs[rig.kind];
  return (
    (!spec ||
      room.kind === spec.room ||
      (spec.room === 5 && room.kind === 8)) &&
    capacity(g, room) >= (spec?.slots ?? 1)
  );
}
export function farmCoin(g: Game, roomId: number | null) {
  return roomId === null ? 0 : (g.farmCoins[roomId] ?? 0);
}

export function performance(g: Game, r: Rig) {
  const model = rigs[r.kind],
    power = model[4] * (1 + 0.14 * (r.level - 1)) + r.cool * 0.04;
  const region =
    regions[g.rooms.find((room) => room.id === r.room)?.region ?? g.region];
  const temp = Math.max(
    38,
    63 +
      region.climate -
      (g.tech.includes(2) ? 6 : 0) +
      model[4] * 4 +
      r.level * 3 +
      r.wear * 0.12 -
      r.cool * 7,
  );
  const hash =
    r.room === null
      ? 0
      : model[3] *
        (g.tech.includes(1) ? 1.1 : 1) *
        r.level *
        (1 - r.wear / 100) *
        Math.min(1, 72 / temp) *
        (eventId(g) === 4 ? 1.15 : 1);
  const coin = farmCoin(g, r.room);
  const yieldFactor =
    (coins[0][2] / coins[coin][2]) *
    [1, 0.96, 1.01, 0.98, 1.02, 0.95, 1.03, 0.99][coin];
  const units = hash * 0.003 * yieldFactor * (eventId(g) === 3 ? 0.8 : 1);
  const tariff =
    (eventId(g) === 0 ? 3 : 4) *
    region.energy *
    (g.tech.includes(0) ? 0.88 : 1) *
    (g.firms.some((f) => f.kind === 1) ? 0.7 : 1);
  return {
    coin,
    hash,
    temp,
    power,
    units,
    cost: hash > 0 ? power * tariff : 0,
  };
}
export function cryptoPortfolioValue(g: Game) {
  return (
    g.holdings.reduce(
      (sum, quantity, index) => sum + quantity * price(g, index),
      0,
    ) +
    g.customCoins.reduce(
      (sum, coin) => sum + coin.holding * customCoinPrice(coin, g.min),
      0,
    )
  );
}

export function capital(g: Game) {
  return (
    g.cash +
    g.customCoins.reduce(
      (sum, coin) => sum + coin.holding * customCoinPrice(coin, g.min),
      0,
    ) +
    g.treasury +
    g.auctions
      .filter((a) => a.status === "pending")
      .reduce((n, a) => n + a.bid, 0) +
    g.listings
      .filter((l) => l.status === "open")
      .reduce((n, l) => n + l.qty * tradePrice(g, l.good), 0) +
    g.goods.reduce((n, q, i) => n + q * tradePrice(g, i), 0) +
    g.shares.reduce((n, q, i) => n + q * sharePrice(g, i), 0) +
    g.holdings.reduce((v, q, i) => v + q * price(g, i), 0) +
    g.rooms.reduce((v, r) => v + roomValue(r), 0) +
    g.rigs.reduce((v, r) => v + rigs[r.kind][2] * 0.7 * (1 - r.wear / 150), 0) +
    g.firms.reduce(
      (v, f) =>
        v +
        f.funds +
        firms[f.kind][1] * 0.8 +
        f.stock * productPrice(g, f.kind),
      0,
    ) +
    g.resources * 8
  );
}
export const hourly = (g: Game) => [
  g.firms.reduce(
    (s, f) =>
      s +
      (idle(g, f) === "Производство работает"
        ? cycleRate(g, f) *
          (firms[f.kind][4] * productPrice(g, f.kind) -
            cycleCost(g, f) -
            tradePrice(g, inputs[f.kind]))
        : 0),
    0,
  ),
  g.rigs.reduce((s, r) => {
    const p = performance(g, r);
    return s + p.units * price(g, p.coin) - p.cost;
  }, 0),
  g.rooms.reduce((s, r) => s + rent(g, r) - upkeep(r), 0),
];
function record(g: Game, label: string, value: number) {
  g.history.unshift({ t: g.min, label, value });
  g.history = g.history.slice(0, 150);
}
function snapshot(g: Game) {
  const point = { t: g.min, v: capital(g) };
  if (g.equity[g.equity.length - 1]?.t === g.min)
    g.equity[g.equity.length - 1] = point;
  else g.equity.push(point);
  g.equity = g.equity.slice(-limit);
}
export function settleModule(g: Game, now = Date.now()) {
  const credit = settleTap(g.tap, now);
  if (!credit) return;
  g.cash += credit;
  snapshot(g);
}

export function advance(g: Game, minutes: number) {
  if (!Number.isFinite(minutes) || minutes <= 0) return;
  for (let left = minutes; left > 0; ) {
    const leaseEnds = g.rooms
      .filter((r) => r.tenant && r.end > g.min)
      .map((r) => r.end - g.min);
    const dt = Math.min(left, 5 - (g.min % 5), ...leaseEnds),
      h = dt / 60;
    const old = g.min;
    for (const r of g.rooms) {
      const gross = r.tenant ? Math.min(g.budgets[r.npc], rent(g, r) * h) : 0;
      const expense = Math.min(upkeep(r) * h, g.cash + gross);
      g.cash += gross - expense;
      if (r.tenant) g.budgets[r.npc] -= gross;
      r.earned += gross;
      r.paid += expense;
      const flow = periodFlow(g);
      flow.lease += gross;
      flow.maintenance += expense;
      g.gross += gross;
      g.expenses += expense;
      g.income[2] += gross - expense;
      r.condition = Math.max(30, r.condition - h * 0.065);
    }
    if (g.powerUntil > old) {
      const units = (0.08 * Math.min(dt, g.powerUntil - old)) / 60;
      g.holdings[0] += units;
      g.income[1] += units * price(g, 0);
      g.gross += units * price(g, 0);
    }
    for (const r of g.rigs) {
      const p = performance(g, r);
      if (p.hash <= 0 || p.cost * h > g.cash) continue;
      g.cash -= p.cost * h;
      const flow = periodFlow(g);
      const quantity = p.units * h;
      const value = quantity * price(g, p.coin);
      if (p.coin === 0) flow.ore += quantity;
      else {
        const output = flow.minedCoins ?? (flow.minedCoins = {});
        output[p.coin] = (output[p.coin] ?? 0) + quantity;
      }
      flow.elec += p.cost * h;
      g.expenses += p.cost * h;
      g.gross += value;
      g.holdings[p.coin] += quantity;
      g.income[1] += value - p.cost;
      r.wear = Math.min(100, r.wear + h * (p.temp / 80) * 0.45);
    }
    for (const f of g.firms) operate(g, f, h);
    g.min += dt;
    left -= dt;
    closePeriod(g, old);
    if (g.min % 5 === 0) snapshot(g);
  }
}
export type Action = {
  type: string;
  i?: number;
  q?: number;
  text?: string;
  requestId?: string;
};
export function perform(
  g: Game,
  { type, i = 0, q = 1, text = "", requestId }: Action,
) {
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
  if (requestId && g.receipts.includes(requestId)) return;
  const extra = special(g, { type, i, q, text });
  if (extra) {
    [label, v] = extra;
    if (!label) return;
  } else
    switch (type) {
      case "tap": {
        const now = Date.now();
        const energyCost = tapBoostForPress(g.tap, now)?.energyCost ?? 1;
        need(
          g.tap.energy >= energyCost,
          "Подождите, пока восстановится энергия.",
        );
        triggerTapBoost(g.tap, now);
        v = tapReward(g.tap) * (activeTapBoost(g.tap, now)?.multiplier ?? 1);
        g.tap.energy -= energyCost;
        g.tap.presses++;
        g.tap.earned += v;
        g.cash += v;
        label = "Заработок нажатием";
        break;
      }
      case "farmCoin": {
        const site = room();
        need(
          coins[q] && !site.tenant && realty[site.kind][4] > 0,
          "Монета или ферма недоступна.",
        );
        g.farmCoins[site.id] = q;
        return;
      }
      case "frost":
        g.frost = !g.frost;
        return;
      case "newCoin": {
        const { name, symbol, avatar } = JSON.parse(text) as Record<
          string,
          unknown
        >;
        need(
          typeof name === "string" &&
            name.trim().length >= 2 &&
            name.trim().length <= 24,
          "Название должно быть от 2 до 24 символов.",
        );
        need(
          typeof symbol === "string" && /^[A-Z0-9]{2,6}$/.test(symbol),
          "Тикер: 2–6 латинских букв или цифр.",
        );
        need(
          typeof avatar === "string" &&
            avatar.length <= 35000 &&
            (avatar === "" ||
              /^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(avatar)),
          "Некорректная аватарка монеты.",
        );
        need(
          g.customCoins.length < customCoinLimit,
          "Можно выпустить до трёх монет.",
        );
        need(
          !coins.some(([ticker]) => ticker === symbol) &&
            !g.customCoins.some((coin) => coin.symbol === symbol),
          "Этот тикер уже занят.",
        );
        v = -listingFee;
        pay(-v);
        g.customCoins.push({
          name: (name as string).trim(),
          symbol: symbol as string,
          avatar: avatar as string,
          listedAt: g.min,
          holding: 0,
        });
        label = "Листинг · " + symbol;
        break;
      }
      case "customBuy":
      case "customSell": {
        const coin = g.customCoins[i];
        need(coin, "Монета не найдена.");
        const buy = type === "customBuy";
        const unitPrice = customCoinPrice(coin, g.min);
        const units =
          text === "all"
            ? buy
              ? maximumBuy(g.cash, unitPrice, 10000)
              : coin.holding
            : q;
        need(
          Number.isFinite(units) && units > 0 && units <= 1e9,
          "Введите положительное количество.",
        );
        v = units * unitPrice;
        if (buy) {
          pay(v);
          coin.holding += units;
          v = -v;
        } else {
          need(coin.holding >= units, "Недостаточно монет.");
          coin.holding -= units;
          g.cash += v;
        }
        g.trades++;
        label = (buy ? "Покупка · " : "Продажа · ") + coin.symbol;
        break;
      }
      case "repairAll": {
        const now = Date.now();
        need(
          now >= g.nextBulkRepair,
          "Массовый ремонт доступен раз в реальный час.",
        );
        const targets = repairableRigs(g);
        need(targets.length, "Ремонт оборудования пока не нужен.");
        v = -bulkRepairCost(g);
        pay(-v);
        for (const machine of targets) machine.wear = 0;
        g.nextBulkRepair = now + bulkRepairInterval;
        label = "Ремонт оборудования · " + targets.length;
        break;
      }
      case "snow":
        g.snow = !g.snow;
        return;
      case "notices":
        g.notices = !g.notices;
        return;
      case "tapUpgrade": {
        const upgrade = text as Upgrade;
        need(Object.hasOwn(upgrades, upgrade), "Неизвестное улучшение.");
        need(
          tapLevel(g.tap) >= upgrades[upgrade].required,
          "Нужен более высокий уровень модуля.",
        );
        need(
          upgrade !== "automation" ||
            g.tap.automation < 2 ||
            g.tap.technology > 0,
          "Развивайте технологии, чтобы усилить автоматизацию.",
        );
        need(g.tap[upgrade] < upgradeLimit, "Достигнут максимальный уровень.");
        v = -tapCost(g.tap, upgrade);
        pay(-v);
        g.tap[upgrade]++;
        g.tap.spent -= v;
        label = "Модуль · " + upgrades[upgrade].title;
        break;
      }
      case "liquidateCrypto": {
        v = cryptoPortfolioValue(g);
        need(v > 0, "В портфеле нет монет.");
        g.holdings.forEach((units, index) => {
          g.volume[index] += units;
        });
        g.holdings.fill(0);
        g.basis.fill(0);
        g.basisUnits.fill(0);
        for (const coin of g.customCoins) coin.holding = 0;
        g.cash += v;
        g.trades++;
        label = "Продажа всего портфеля монет";
        break;
      }
      case "buy":
      case "sell": {
        need(coins[i], "Монета не найдена.");
        const buy = type === "buy";
        const unitPrice = price(g, i);
        const units =
          text === "all"
            ? buy
              ? maximumBuy(g.cash, unitPrice, 10000)
              : g.holdings[i]
            : q;
        need(
          Number.isFinite(units) && units > 0 && units <= 1e9,
          "Введите положительное количество.",
        );
        v = units * unitPrice;
        if (buy) {
          pay(v);
          g.basis[i] += v;
          g.basisUnits[i] += units;
          g.holdings[i] += units;
          v = -v;
        } else {
          need(g.holdings[i] >= units, "Недостаточно монет.");
          const share = units / g.holdings[i];
          g.basis[i] *= 1 - share;
          g.basisUnits[i] *= 1 - share;
          g.holdings[i] -= units;
          g.cash += v;
        }
        label = (buy ? "Покупка " : "Продажа ") + coins[i][0];
        g.volume[i] += units;
        g.trades++;
        break;
      }
      case "star":
        g.stars = g.stars.includes(i)
          ? g.stars.filter((x) => x !== i)
          : [...g.stars, i];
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
          rentalUntil: 0,
        });
        label = rigs[i][0];
        break;
      case "install": {
        const r = rig();
        need(r.room === null && r.rentalUntil <= g.min, "Уже установлено.");
        const space = g.rooms.find(
          (x) => (!text || x.id === Number(text)) && canInstall(g, r, x),
        );
        need(
          space,
          "Нужно достаточно мест в подходящем собственном помещении.",
        );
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
          v = -rigRepairCost(r);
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
        need(r.rentalUntil <= g.min, "Оборудование арендовано.");
        v = rigs[r.kind][2] * 0.7 * (1 - r.wear / 150);
        npcPays(v, 1);
        g.npcAssets[1][4] += 1;
        note(g, 1, "Выкуп · " + rigs[r.kind][0]);
        g.rigs = g.rigs.filter((x) => x.id !== i);
        label = "Продажа оборудования инженеру";
        break;
      }
      case "buyRoom":
        v = -roomPrice(g.region, i, event(g) === 7);
        pay(-v);
        g.rooms.push(building(g.serial++, i, g.region));
        roomLog(g, g.rooms[g.rooms.length - 1], "Приобретение объекта");
        label = "Покупка · " + realty[i][0];
        break;
      case "rent": {
        const r = room();
        if (r.tenant) {
          need(r.rate > 0, "Этот контракт оплачен до конца срока.");
          r.tenant = false;
          r.npc = -1;
          r.end = 0;
          label = "Аренда завершена";
          roomLog(g, r, label);
        } else {
          [label, v] = special(g, { type: "lease", i, q: r.rate, text: "6" })!;
        }
        break;
      }
      case "upgradeRoom": {
        const r = room();
        need(r.level < 5, "Максимальный уровень.");
        v = -realty[r.kind][1] * 0.25 * r.level;
        pay(-v);
        r.level++;
        roomLog(g, r, "Модернизация");
        label = "Улучшение объекта";
        break;
      }
      case "sellRoom": {
        const r = room();
        need(!r.tenant && !roomBusy(g, r), "Сначала освободите объект.");
        v = roomValue(r);
        g.cash += v;
        g.rooms = g.rooms.filter((x) => x.id !== i);
        label = "Продажа объекта";
        break;
      }
      case "newFirm": {
        const d = firms[i];
        need(d, "Неизвестное предприятие.");
        const missing = firmRequirements(g, i);
        need(
          !missing.length,
          "Для открытия нужны: " + missing.join(", ") + ".",
        );
        const space = firmSite(g, i);
        const leased = q === 2 && d[2] >= 0 && !space;
        need(
          d[2] < 0 || space || leased,
          "Нужно собственное помещение или аренда у NPC.",
        );
        v = -d[1];
        pay(-v);
        const company = business(g.serial++, i, g.region, space?.id ?? null);
        company.name = text.split("|")[0]?.trim().slice(0, 32) || d[0];
        company.logo = Math.min(
          3,
          Math.max(0, Number(text.split("|")[1]) || 0),
        );
        company.leased = leased;
        company.funds = firmReserve(i);
        g.firms.push(company);
        label = d[0];
        break;
      }
      case "upgradeFirm": {
        const f = firm();
        need(f.level < firmMaxLevel, "Максимальный уровень.");
        v = -firms[f.kind][1] * 0.3 * f.level;
        pay(-v);
        f.level++;
        label = "Расширение предприятия";
        break;
      }
      case "autoSell": {
        const f = firm();
        f.autoSell = !f.autoSell;
        return;
      }
      case "sellProduct": {
        const f = firm();
        v = sellFirmStock(g, f);
        need(v > 0, "Пока нет продукции или бюджета у покупателя.");
        label = "Поставка продукции Марку";
        break;
      }
      case "resources":
        [label, v] = special(g, { type: "supply", i: 0, q: 20 })!;
        break;
      case "contract":
        need(g.contractUntil <= g.min, "Контракт уже действует.");
        v = -80;
        pay(80);
        g.contractUntil = g.min + 360;
        label = "Контракт на поставку · 6 ч";
        break;
      case "partner":
        need(
          g.firms.length && !g.partnership,
          "Нужно действующее предприятие.",
        );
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
  if (requestId) g.receipts = [...g.receipts.slice(-95), requestId];
  const careers = [
    ["install", "buyRig", "cool", "upgradeRig", "repair", "rigLease", "cloud"],
    ["newFirm", "sellProduct", "branch", "hire", "machine", "fund"],
    ["newFirm", "transferStock"],
    ["deliver", "takeOrder", "list", "supply", "work"],
    [
      "buyRoom",
      "sellRoom",
      "lease",
      "renew",
      "build",
      "upgradeRoom",
      "roomRepair",
    ],
    ["study", "license"],
  ];
  careers.forEach((actions, index) => {
    if (
      actions.includes(type) &&
      (index !== 2 ||
        (type === "newFirm"
          ? i === 1
          : g.firms.find((f) => f.id === i)?.kind === 1))
    )
      g.professions[index]++;
  });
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
  if (type === "tap" && g.history[0]?.label === label) {
    g.history[0] = { t: g.min, label, value: g.history[0].value + v };
  } else {
    record(g, label, v);
  }
  if (type === "tap") {
    snapshot(g);
    return;
  }
  g.count++;
  if (
    ![
      "fund",
      "withdraw",
      "transferStock",
      "corpFund",
      "corpTransfer",
      "role",
      "install",
      "remove",
      "unlist",
    ].includes(type)
  )
    g.xp += 10;
  snapshot(g);
}
