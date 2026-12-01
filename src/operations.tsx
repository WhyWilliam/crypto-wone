import { firmReserve, industrialPermits, firmMaxLevel } from "./catalog";
import { useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Landmark,
  Hexagon,
  Orbit,
  Boxes,
} from "lucide-react";
import { dayTime, firms, money, people, realty } from "./catalog";
import { capacity, occupancy, rent, upkeep, productPrice } from "./engine";
import {
  regions,
  roomPrice,
  roomArt,
  firmArt,
  constructionPrice,
  roomValue,
  floorArea,
  tenantOffers,
  idle,
  goods,
  inputs,
  cycleCost,
  cycleRate,
  stockCap,
  firmRequirements,
  playerReputation,
  tradePrice,
  expansionCost,
  roomBusy,
  type Room,
  type Firm,
  event,
} from "./district";
import { Field, Filter, ItemImage, Metrics, Empty } from "./controls";
import { Sheet, Seg, type Props } from "./ui";
export const logoIcons = [Landmark, Hexagon, Orbit, Boxes];
const w = (v: number) => money(v, 2) + " W";
export function Operations({
  g,
  act,
  go,
  property,
  objectId,
  business = false,
}: { property: boolean; objectId?: number; business?: boolean } & Props) {
  const [owned, setOwned] = useState(business && g.firms.length ? 1 : 0),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState(business && !g.firms.length ? 1 : 0),
    [offer, setOffer] = useState<number | null>(null),
    [name, setName] = useState(""),
    [lease, setLease] = useState(false),
    [logo, setLogo] = useState(0);
  const id = property ? "realty" : "firms",
    catalog = property ? realty : firms,
    art = property ? roomArt : firmArt;
  const cost = (k: number) =>
    property ? roomPrice(g.region, k, event(g) === 7) : firms[k][1];
  const rows = owned
    ? property
      ? g.rooms.map((r) => ({
          id: r.id,
          k: r.kind,
          name: realty[r.kind][0],
          v: roomValue(r),
          sub:
            regions[r.region].name +
            " · " +
            (r.tenant ? "В аренде" : "В собственности"),
        }))
      : g.firms.map((f) => ({
          id: f.id,
          k: f.kind,
          name: f.name,
          v: f.funds,
          sub:
            "Ур. " +
            f.level +
            " / " +
            firmMaxLevel +
            " · " +
            idle(g, f) +
            " · " +
            regions[f.region].name,
        }))
    : catalog.map((d, k) => ({
        id: k,
        k,
        name: d[0],
        v: cost(k),
        sub: property
          ? regions[g.region].name +
            " · " +
            floorArea({ kind: k, level: 1 } as Room) +
            " м²"
          : firms[k][3],
      }));
  const shown = rows
    .filter((x) => x.name.toLowerCase().includes(query.trim().toLowerCase()))
    .sort((a, b) => (sort ? (a.v - b.v) * (sort === 1 ? 1 : -1) : 0));
  const open = (i: number) => {
    if (owned) {
      go("world/" + id + "/" + i);
      return;
    }
    setName("");
    setLogo(0);
    setLease(false);
    setOffer(i);
  };
  const onBuy = () => {
    if (
      offer !== null &&
      act(
        property ? "buyRoom" : "newFirm",
        offer,
        lease ? 2 : 1,
        name + "|" + logo,
      )
    ) {
      setOffer(null);
      setOwned(1);
      setQuery("");
    }
  };
  const building = g.rooms.find((r) => r.id === objectId),
    company = g.firms.find((f) => f.id === objectId);
  if (property && building)
    return <RoomDetail {...{ g, go, act, r: building }} />;
  if (!property && company)
    return <CompanyDetail {...{ g, go, act, f: company }} />;
  return (
    <>
      {!business && <button className="textbtn back" onClick={() => go("world")}>
        <ArrowLeft size={16} /> Мир
      </button>}
      <div className="pageheading">
        <h1>{business ? "Бизнес" : property ? "Недвижимость" : "Предприятия"}</h1>
        <button className="outline" onClick={() => go("world/regions")}>
          {regions[g.region].name}
        </button>
      </div>
      <Seg
        items={[
          property ? "Рынок" : "Создать компанию",
          property ? "Мои объекты" : "Мои предприятия",
        ]}
        value={owned}
        set={setOwned}
      />
      {owned === 1 && (
        <div className="actions" style={{ margin: "10px 0" }}>
          {property ? (
            <button className="outline" onClick={() => act("repairAllRooms")}>
              Починить все здания
            </button>
          ) : (
            <>
              <button
                className="outline"
                onClick={() => act("sellAllProduction")}
              >
                Продать продукцию всех компаний
              </button>
              <button className="outline" onClick={() => act("withdrawAll")}>
                Забрать из всех касс
              </button>
            </>
          )}
        </div>
      )}
      <Filter {...{ query, setQuery, sort, setSort }} />
      <div className="asset-grid operation-list">
        {shown.map((x) => (
          <button className="asset-card" key={x.id} onClick={() => open(x.id)}>
            <ItemImage name={art[x.k]} />
            <small>{x.sub}</small>
            <h2>{x.name}</h2>
            <div className="assetfoot">
              <b>{w(x.v)}</b>
              <ChevronRight size={16} />
            </div>
          </button>
        ))}
      </div>
      {!shown.length && (
        <Empty title={query ? "Ничего не найдено" : "Список пока пуст"}>
          {query
            ? "Измените поисковый запрос."
            : "Выберите первый объект в каталоге."}
        </Empty>
      )}
      {offer !== null && (
        <Sheet title={catalog[offer][0]} close={() => setOffer(null)}>
          <ItemImage name={art[offer]} large />
          <Metrics
            rows={
              property
                ? [
                    ["Регион", regions[g.region].name],
                    ["Ставка рынка", w(realty[offer][2]) + "/ч"],
                    ["Вместимость", realty[offer][4] + " мест"],
                    ["Содержание", w(realty[offer][3]) + "/ч"],
                  ]
                : [
                    ["Выпуск", firms[offer][3]],
                    ["Входной ресурс", goods[inputs[offer]]],
                    ["Оборотный капитал", w(firmReserve(offer)) + " в цене"],
                    [
                      "Помещение",
                      firms[offer][2] < 0
                        ? "Свой участок"
                        : realty[Number(firms[offer][2])][0],
                    ],
                  ]
            }
          />
          {!property && (
            <>
              <Field title="Название компании">
                <input
                  value={name}
                  maxLength={32}
                  placeholder={firms[offer][0]}
                  onChange={(e) => setName(e.target.value)}
                />
              </Field>
              <div className="actions">
                {logoIcons.map((Icon, i) => (
                  <button
                    key={i}
                    className="outline"
                    aria-pressed={logo === i}
                    aria-label={"Эмблема " + (i + 1)}
                    onClick={() => setLogo(i)}
                  >
                    <Icon size={18} />
                  </button>
                ))}
              </div>
              {industrialPermits[offer] && (
                <p>
                  Репутация: {playerReputation(g)} / {industrialPermits[offer].reputation}.{" "}
                  {firmRequirements(g, offer).length
                    ? "Требования: " +
                      firmRequirements(g, offer).join(", ") +
                      "."
                    : "Все требования для открытия выполнены."}
                </p>
              )}
              {firms[offer][2] >= 0 && !industrialPermits[offer] && (
                <label className="check">
                  <input
                    type="checkbox"
                    checked={lease}
                    onChange={(e) => setLease(e.target.checked)}
                  />
                  Арендовать у NPC при отсутствии помещения (+8 W за цикл)
                </label>
              )}
            </>
          )}
          <button className="primary full" onClick={onBuy}>
            {property ? "Купить" : "Создать предприятие"} · {w(cost(offer))}
          </button>
        </Sheet>
      )}
    </>
  );
}
function RoomDetail({ g, act, go, r }: Props & { r: Room }) {
  const [panel, setPanel] = useState(""),
    [rate, setRate] = useState(String(r.rate || realty[r.kind][2])),
    [hours, setHours] = useState("6"),
    [target, setTarget] = useState(0);
  const apply = (type: string, q?: number, t?: string) => {
    if (act(type, r.id, q, t)) {
      setPanel("");
      if (type === "sellRoom") go("world/realty");
    }
  };
  const offers = tenantOffers(g, r, Number(rate), Number(hours)),
    title = realty[r.kind][0];
  return (
    <>
      <button className="textbtn back" onClick={() => go("world/realty")}>
        <ArrowLeft size={16} /> Недвижимость
      </button>
      <div className="objecthero panel">
        <div>
          <small>
            {regions[r.region].name} · участок №{r.id}
          </small>
          <h1>{title}</h1>
          <b>{w(roomValue(r))}</b>
        </div>
        <ItemImage name={roomArt[r.kind]} large />
      </div>
      <div className="dashboard">
        <section className="panel">
          <h2>Паспорт объекта</h2>
          <Metrics
            rows={[
              ["Площадь", floorArea(r) + " м²"],
              ["Уровень", r.level],
              ["Состояние", money(r.condition, 1) + "%"],
              ["Свободные места", capacity(g, r)],
              ["Содержание", w(upkeep(r)) + "/ч"],
              ["Чистый доход", w(rent(g, r) - upkeep(r)) + "/ч"],
            ]}
          />
          <div className="actions">
            <button
              className="outline"
              onClick={() => setPanel("Управление объектом")}
            >
              Управлять
            </button>
            {r.kind === 7 && (
              <button
                className="outline"
                disabled={r.tenant || r.nextExtraction > g.min}
                onClick={() => act("extract", r.id)}
              >
                {r.nextExtraction > g.min
                  ? "Запас до " + dayTime(r.nextExtraction)
                  : "Добыть сырьё · 24 W"}
              </button>
            )}
            {r.kind === 7 && (
              <button
                className="primary"
                onClick={() => setPanel("Строительство")}
              >
                Построить здание
              </button>
            )}
          </div>
        </section>
        <section className="panel">
          <h2>Договор аренды</h2>
          <p>
            {r.tenant
              ? people[r.npc].name + " · NPC · до " + dayTime(r.end)
              : roomBusy(g, r)
                ? "Помещение занимает ваш бизнес."
                : "Помещение доступно для аренды."}
          </p>
          <Metrics
            rows={[
              ["Ставка", w(r.rate) + "/ч"],
              ["Заполняемость", money(occupancy(g, r) * 100) + "%"],
              ["Получено", w(r.earned)],
              ["Обслуживание", w(r.paid)],
            ]}
          />
          <div className="actions">
            <button
              className="primary"
              disabled={roomBusy(g, r) || (r.tenant && r.rate === 0)}
              onClick={() => setPanel("Условия аренды")}
            >
              {r.tenant ? "Продлить" : "Предложить аренду"}
            </button>
            {r.tenant && r.rate > 0 && (
              <button className="outline" onClick={() => apply("rent")}>
                Завершить аренду
              </button>
            )}
          </div>
        </section>
      </div>
      <details className="panel fold">
        <summary>История объекта</summary>
        {r.trail.map((n, i) => (
          <div className="lineitem" key={i}>
            {n.label}
            <small>{dayTime(n.t)}</small>
          </div>
        ))}
      </details>
      {panel && (
        <Sheet title={panel} close={() => setPanel("")}>
          {panel === "Условия аренды" ? (
            <>
              <Field title="Ставка за игровой час, W">
                <input
                  type="number"
                  min="1"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                />
              </Field>
              <Field title="Срок">
                <select
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                >
                  {[6, 12, 24].map((h) => (
                    <option key={h} value={h}>
                      {h} ч
                    </option>
                  ))}
                </select>
              </Field>
              {offers
                .filter((o) => !r.tenant || o.i === r.npc)
                .map((o) => (
                  <div className="lineitem" key={o.i}>
                    <span>
                      {people[o.i].name}
                      <small>NPC · предел {w(o.max)}/ч</small>
                    </span>
                    <b>{o.accept ? "Согласен" : "Отказ"}</b>
                  </div>
                ))}
              <button
                className="primary full"
                onClick={() =>
                  apply(r.tenant ? "renew" : "lease", Number(rate), hours)
                }
              >
                {r.tenant ? "Продлить договор" : "Заключить договор"}
              </button>
            </>
          ) : panel === "Строительство" ? (
            <>
              <Field title="Проект">
                <select
                  value={target}
                  onChange={(e) => setTarget(+e.target.value)}
                >
                  {realty.map(
                    (r, k) =>
                      k !== 7 && (
                        <option key={k} value={k}>
                          {r[0]}
                        </option>
                      ),
                  )}
                </select>
              </Field>
              <p>
                Потребуется 4 строймодуля и {w(constructionPrice(g, r, target))}
                .
              </p>
              <button
                className="primary"
                onClick={() => apply("build", target)}
              >
                Построить
              </button>
            </>
          ) : (
            <div className="actionlist">
              <button className="outline" onClick={() => apply("roomRepair")}>
                Ремонт ·{" "}
                {w(
                  Math.ceil(
                    ((100 - r.condition) * roomPrice(r.region, r.kind)) / 600,
                  ),
                )}
              </button>
              <button
                className="outline"
                disabled={r.level >= 5}
                onClick={() => apply("upgradeRoom")}
              >
                Улучшить · {w(realty[r.kind][1] * 0.25 * r.level)}
              </button>
              <button
                className="outline"
                onClick={() => setPanel("Подтвердить продажу")}
              >
                {panel === "Подтвердить продажу"
                  ? "Объект будет передан покупателю"
                  : "Продать · " + w(roomValue(r))}
              </button>
              {panel === "Подтвердить продажу" && (
                <button className="primary" onClick={() => apply("sellRoom")}>
                  Подтвердить продажу
                </button>
              )}
            </div>
          )}
        </Sheet>
      )}
    </>
  );
}
function CompanyDetail({ g, act, go, f }: Props & { f: Firm }) {
  const [amount, setAmount] = useState("500"),
    [selection, setSelection] = useState(0);
  const Icon = logoIcons[f.logo] || Landmark;
  const report = f.report.map((r) => r.v),
    min = Math.min(0, ...report),
    max = Math.max(1, ...report);
  return (
    <>
      <button className="textbtn back" onClick={() => go("world/firms")}>
        <ArrowLeft size={16} /> Предприятия
      </button>
      <div className="objecthero panel">
        <div>
          <small>
            <Icon size={15} /> {firms[f.kind][0]} · {regions[f.region].name}
          </small>
          <h1>{f.name}</h1>
          <b>{idle(g, f)}</b>
        </div>
        <ItemImage name={firmArt[f.kind]} large />
      </div>
      <div className="dashboard">
        <section className="panel">
          <h2>Производственный цикл</h2>
          <div className="flow">
            <span>{goods[inputs[f.kind]]}</span>
            <ChevronRight />
            <b>{firms[f.kind][3]}</b>
          </div>
          <Metrics
            rows={[
              ["Вход", money(cycleRate(g, f), 1) + " ед./ч"],
              [
                "Мощность",
                money(cycleRate(g, f) * firms[f.kind][4], 1) + " ед./ч",
              ],
              ["Склад", money(f.stock, 2) + " / " + money(stockCap(f))],
              [
                "Помещение",
                f.leased
                  ? "Аренда у NPC"
                  : f.roomId
                    ? "Объект №" + f.roomId
                    : "Свой участок",
              ],
              ["Расходы за цикл", w(cycleCost(g, f))],
              ["Цена продукции", w(productPrice(g, f.kind))],
              [
                "Потенциал прибыли",
                w(
                  cycleRate(g, f) *
                    (firms[f.kind][4] *
                      productPrice(g, f.kind) *
                      (f.autoSell ? 0.88 : 1) -
                      cycleCost(g, f) -
                      tradePrice(g, inputs[f.kind])),
                ) + "/ч",
              ],
            ]}
          />
          <div className="lineitem">
            <span>
              Автосбыт{" "}
              <small>Раз в час · комиссия 12% · зависит от бюджета Марка</small>
            </span>
            <button
              type="button"
              className="outline"
              role="switch"
              aria-label="Автосбыт"
              aria-checked={f.autoSell}
              onClick={() => act("autoSell", f.id)}
            >
              {f.autoSell ? "Включён" : "Выключен"}
            </button>
          </div>
          <p>
            При наличии энергоблоков и поставок на общем складе компания
            использует их для снижения сетевых и транспортных расходов.
          </p>
          <div className="actions">
            <button
              className="primary"
              onClick={() => act("sellProduct", f.id)}
            >
              Продать Марку
            </button>
            <button
              className="outline"
              onClick={() => act("transferStock", f.id, f.stock)}
            >
              На общий склад
            </button>
            <button className="outline" onClick={() => go("world/market")}>
              Закупить материалы
            </button>
          </div>
        </section>
        <section className="panel">
          <h2>Финансовый отчёт</h2>
          <Metrics
            rows={[
              ["Касса", w(f.funds)],
              ["Выручка", w(f.earned)],
              ["Расходы", w(f.spent)],
              ["Прибыль", w(f.earned - f.spent)],
              [
                "Деловая репутация",
                Math.floor(f.earned / 100) + f.staff.length * 2 + f.branches,
              ],
              ["Всего выпущено", money(f.produced, 2) + " ед."],
            ]}
          />
          {report.length > 1 && (
            <svg
              viewBox="0 0 240 42"
              className="reportline"
              aria-label="Прибыль по игровым часам"
            >
              <polyline
                points={report
                  .map(
                    (v, i) =>
                      (i * 240) / (report.length - 1) +
                      "," +
                      (40 - (38 * (v - min)) / (max - min)),
                  )
                  .join(" ")}
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              />
            </svg>
          )}
          <Field title="Перевод между личным балансом и кассой, W">
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </Field>
          <div className="actions">
            <button
              className="outline"
              onClick={() => act("fund", f.id, +amount)}
            >
              Пополнить
            </button>
            <button
              className="outline"
              onClick={() => act("withdraw", f.id, +amount)}
            >
              Забрать
            </button>
          </div>
        </section>
        <section className="panel">
          <h2>Команда и филиалы</h2>
          <p>
            {f.staff.length
              ? f.staff.map((i) => people[i].name).join(", ")
              : "Работает базовая смена."}{" "}
            · филиалов {f.branches} · линий {f.equipment}
          </p>
          <Field title="Рынок труда">
            <select
              value={selection}
              onChange={(e) => setSelection(+e.target.value)}
            >
              {people.map((p, i) => (
                <option key={i} value={i}>
                  {p.name} · {p.role}
                </option>
              ))}
            </select>
          </Field>
          <div className="actions">
            <button
              className="outline"
              onClick={() => act("hire", f.id, selection)}
            >
              Нанять · 120 W
            </button>
            <button className="outline" onClick={() => act("branch", f.id)}>
              Филиал · {w(expansionCost(f, "branch"))}
            </button>
            <button className="outline" onClick={() => act("machine", f.id)}>
              Линия · {w(expansionCost(f, "machine"))}
            </button>
            <button
              className="outline"
              disabled={f.level >= firmMaxLevel}
              onClick={() => act("upgradeFirm", f.id)}
            >
              Улучшить · {w(firms[f.kind][1] * 0.3 * f.level)}
            </button>
          </div>
        </section>
      </div>
    </>
  );
}
