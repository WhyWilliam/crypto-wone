import { useState } from "react";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { dayTime, rigs, realty, money, industrialRigs, coins } from "./catalog";
import {
  capacity,
  performance,
  rigCost,
  bulkRepairCost,
  canInstall,
  farmCoin,
  price,
  rigRepairCost,
} from "./engine";
import { regions } from "./district";
import { Empty, Field, Filter, Metrics, ItemImage } from "./controls";
import { Seg, Sheet, type Props } from "./ui";
const w = (n: number) => money(n, 2) + " W";
export function Economy({ g, act, go }: Props) {
  const [tab, setTab] = useState(0),
    [kind, setKind] = useState(0),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState(0),
    [catalog, setCatalog] = useState<number | null>(null),
    [selected, setSelected] = useState<number | null>(null),
    [room, setRoom] = useState(""),
    [farm, setFarm] = useState("all");
  const stock = rigs
    .map((d, i) => ({ d, i }))
    .filter(
      ({ d }) =>
        (kind === 0 || d[1] === (kind === 1 ? "GPU" : "ASIC")) &&
        d[0].toLowerCase().includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort ? (rigCost(g, a.i) - rigCost(g, b.i)) * (sort === 1 ? 1 : -1) : 0,
    );
  const r = g.rigs.find((x) => x.id === selected),
    p = r && performance(g, r),
    spaces = g.rooms.filter((x) => r && canInstall(g, r, x));
  const repairCost = bulkRepairCost(g);
  const repairWait = Math.max(
    0,
    Math.ceil((g.nextBulkRepair - Date.now()) / 1000),
  );
  const production = coins.map(() => 0);
  for (const rig of g.rigs) {
    const result = performance(g, rig);
    production[result.coin] += result.units;
  }
  const rates = production
    .map((units, index) =>
      units > 0 ? money(units, 3) + " " + coins[index][0] + "/ч" : "",
    )
    .filter(Boolean)
    .join(" · ");
  const fleetValue = production.reduce(
    (total, units, index) => total + units * price(g, index),
    0,
  );
  const farmRooms = g.rooms.filter(
    (site) =>
      !site.tenant &&
      realty[site.kind][4] > 0 &&
      g.rigs.some((rig) => rig.room === site.id),
  );
  return (
    <>
      <button className="textbtn back" onClick={() => go("world")}>
        <ArrowLeft size={16} /> Мир
      </button>
      <div className="pageheading">
        <h1>Майнинг</h1>
        <span className="walletmini">{w(g.cash)}</span>
      </div>
      <Seg
        items={["Магазин", "Мои фермы", "Аренда мощности"]}
        value={tab}
        set={setTab}
      />
      {tab === 0 ? (
        <>
          <Filter {...{ query, setQuery, sort, setSort }} />
          <Seg
            items={["Все модели", "GPU", "ASIC"]}
            value={kind}
            set={setKind}
          />
          <div className="asset-grid">
            {stock.map(({ d, i }) => (
              <button
                key={d[0]}
                className="asset-card"
                onClick={() => setCatalog(i)}
              >
                <ItemImage name={d[1].toLowerCase()} />
                <small>
                  {d[1]} · поколение{" "}
                  {i < 8 ? 1 : i < 12 ? 2 : i < 15 ? 3 : i < 18 ? 4 : 5}
                </small>
                <h2>{d[0]}</h2>
                <p>
                  {d[3]} MH/s · {money(d[4], 2)} кВт
                </p>
                <div className="assetfoot">
                  <b>{w(rigCost(g, i))}</b>
                  <ChevronRight size={16} />
                </div>
              </button>
            ))}
          </div>
          {!stock.length && <Empty title="Моделей не найдено" />}
        </>
      ) : tab === 1 ? (
        <>
          <div className="actions" style={{ margin: "10px 0" }}>
            <button
              className="outline"
              disabled={!repairCost || repairWait > 0 || g.cash < repairCost}
              onClick={() => act("repairAll")}
            >
              Починить всё оборудование · {w(repairCost)}
            </button>
            <small>
              {repairWait
                ? `Следующий массовый ремонт через ${Math.floor(repairWait / 60)} мин ${repairWait % 60} сек`
                : "Массовый ремонт доступен раз в реальный час"}
            </small>
          </div>
          <section className="panel fold">
            <div className="splitrow">
              <h2>Сводка ферм</h2>
              <button className="outline" onClick={() => act("deployRig")}>
                Собрать GPU · 3 модуля
              </button>
            </div>
            <Metrics
              rows={[
                [
                  "Хешрейт",
                  money(
                    g.rigs.reduce((n, r) => n + performance(g, r).hash, 0),
                    1,
                  ) + " MH/s",
                ],
                ["Добыча", rates || "Фермы не добывают"],
                [
                  "Электричество",
                  w(g.rigs.reduce((n, r) => n + performance(g, r).cost, 0)) +
                    "/ч",
                ],
                ["Доход за игру", w(g.income[1])],
                ["Стоимость добычи", w(fleetValue) + "/ч до расходов"],
                [
                  "Изношено устройств",
                  g.rigs.filter((rig) => rig.wear > 0.01).length,
                ],
              ]}
            />
            {farmRooms.map((site) => (
              <Field
                key={site.id}
                title={
                  realty[site.kind][0] + " №" + site.id + " · монета для добычи"
                }
              >
                <select
                  value={farmCoin(g, site.id)}
                  onChange={(e) => act("farmCoin", site.id, +e.target.value)}
                >
                  {coins.map(([symbol, name], index) => (
                    <option key={symbol} value={index}>
                      {name} · {symbol}
                    </option>
                  ))}
                </select>
              </Field>
            ))}
            <Field title="Площадка">
              <select value={farm} onChange={(e) => setFarm(e.target.value)}>
                <option value="all">Все площадки</option>
                <option value="stock">На складе</option>
                {g.rooms
                  .filter((x) => realty[x.kind][4] > 0)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {realty[x.kind][0]} №{x.id} · {regions[x.region].name}
                    </option>
                  ))}
              </select>
            </Field>
          </section>
          <div className="asset-grid">
            {g.rigs
              .filter(
                (x) =>
                  farm === "all" ||
                  (x.room === null ? "stock" : String(x.room)) === farm,
              )
              .map((x) => (
                <button
                  className="asset-card"
                  key={x.id}
                  onClick={() => {
                    setSelected(x.id);
                    setRoom("");
                  }}
                >
                  <ItemImage name={rigs[x.kind][1].toLowerCase()} />
                  <small>
                    {x.rentalUntil > g.min
                      ? "У инженера до " + dayTime(x.rentalUntil)
                      : x.room
                        ? "Площадка №" + x.room
                        : "На складе"}
                  </small>
                  <h2>{rigs[x.kind][0]}</h2>
                  <div className="assetfoot">
                    Уровень {x.level}
                    <ChevronRight size={16} />
                  </div>
                </button>
              ))}
          </div>
          {!g.rigs.length && (
            <Empty title="Ферма пока пуста">
              Купите оборудование и установите его в помещение.
            </Empty>
          )}
        </>
      ) : (
        <section className="panel fold">
          <ItemImage name="farm" />
          <h2>Резерв вычислений</h2>
          <p>
            Лев Орлов (NPC) сдаёт мощность на 3 игровых часа. Каждые 60 игровых
            минут вы получаете 0,08 VTX.
          </p>
          <button
            className="primary"
            disabled={g.powerUntil > g.min}
            onClick={() => act("cloud")}
          >
            {g.powerUntil > g.min
              ? "Действует до " + dayTime(g.powerUntil)
              : "Арендовать за 40 W"}
          </button>
        </section>
      )}
      <details className="panel fold">
        <summary>Производство и расходы по часам</summary>
        {g.flows.filter((n) => n.ore || n.elec || n.minedCoins).length ? (
          g.flows
            .filter((n) => n.ore || n.elec || n.minedCoins)
            .slice(-12)
            .reverse()
            .map((n) => (
              <div key={n.t} className="lineitem">
                <span>
                  {dayTime(n.t)}
                  <small>
                    {[
                      n.ore > 0 ? money(n.ore, 4) + " VTX" : "",
                      ...Object.entries(n.minedCoins ?? {}).map(
                        ([index, quantity]) =>
                          money(quantity, 4) + " " + coins[+index][0],
                      ),
                    ]
                      .filter(Boolean)
                      .join(" · ") || "Расходы на питание"}
                  </small>
                </span>
                <b>{w(n.elec)} за питание</b>
              </div>
            ))
        ) : (
          <p>После запуска фермы здесь появятся её показатели.</p>
        )}
      </details>
      {catalog !== null && (
        <Sheet title={rigs[catalog][0]} close={() => setCatalog(null)}>
          <ItemImage name={rigs[catalog][1].toLowerCase()} large />
          {industrialRigs[catalog] && (
            <p>
              Требуется {realty[industrialRigs[catalog].room][0]} и{" "}
              {industrialRigs[catalog].slots} свободных мест.
            </p>
          )}
          <p>
            {rigs[catalog][3]} MH/s · {rigs[catalog][4]} кВт. Для установки
            нужно свободное место в собственном помещении.
          </p>
          <button
            className="primary full"
            onClick={() => {
              if (act("buyRig", catalog)) {
                setCatalog(null);
                setTab(1);
              }
            }}
          >
            Купить · {w(rigCost(g, catalog))}
          </button>
        </Sheet>
      )}
      {r && p && (
        <Sheet title={rigs[r.kind][0]} close={() => setSelected(null)}>
          <Metrics
            rows={[
              [
                "Монета фермы",
                r.room === null ? "Не установлено" : coins[p.coin][0],
              ],
              ["Добыча", money(p.units, 4) + " " + coins[p.coin][0] + "/ч"],
              ["Хешрейт", money(p.hash, 1) + " MH/s"],
              ["Температура", money(p.temp) + " °C"],
              ["Износ", money(r.wear, 2) + "%"],
              ["Мощность", money(r.room ? p.power : 0, 2) + " кВт"],
              ["Охлаждение", r.cool],
              ["Уровень", r.level],
            ]}
          />
          {!r.room && (
            <Field title="Помещение">
              <select value={room} onChange={(e) => setRoom(e.target.value)}>
                <option value="">Первое свободное</option>
                {spaces.map((s) => (
                  <option key={s.id} value={s.id}>
                    {realty[s.kind][0]} №{s.id}
                  </option>
                ))}
              </select>
            </Field>
          )}
          <div className="actions">
            <button
              className="primary"
              disabled={r.rentalUntil > g.min}
              onClick={() => act(r.room ? "remove" : "install", r.id, 1, room)}
            >
              {r.room ? "Снять" : "Установить"}
            </button>
            <button
              className="outline"
              disabled={r.level >= 5}
              onClick={() => act("upgradeRig", r.id)}
            >
              Улучшить · {w(Math.ceil(rigs[r.kind][2] * 0.28 * r.level))}
            </button>
            <button
              className="outline"
              disabled={r.cool >= 5}
              onClick={() => act("cool", r.id)}
            >
              Охлаждение · {w(Math.ceil(rigs[r.kind][2] * 0.12 * (r.cool + 1)))}
            </button>
            <button
              className="outline"
              disabled={r.wear <= 0.01}
              onClick={() => act("repair", r.id)}
            >
              Ремонт · {w(rigRepairCost(r))}
            </button>
            <button
              className="outline"
              disabled={r.rentalUntil > g.min || r.room !== null}
              onClick={() => act("rigLease", r.id)}
            >
              Сдать на 6 ч · {w(Math.ceil(rigs[r.kind][2] * 0.025))}
            </button>
          </div>
        </Sheet>
      )}
    </>
  );
}
