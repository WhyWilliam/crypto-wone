import { useState } from "react";
import {
  ArrowLeft,
  Box,
  Building2,
  Cpu,
  Factory,
  Package,
  Store,
  Zap,
} from "lucide-react";
import { dayTime, firms, money, people, realty, rigs } from "./catalog";
import {
  capacity,
  occupancy,
  performance,
  productPrice,
  rent,
  rigCost,
  upkeep,
} from "./engine";
import { Heading, Seg, Sheet, type Props } from "./ui";
import { sectors } from "./finance";
export function Economy({ g, act, go, id }: { id: string } & Props) {
  const [tab, setTab] = useState(0),
    [detail, setDetail] = useState<number | null>(null);
  const section = sectors.find((x) => x.id === id)!;
  const mine = id === "mining",
    property = id === "realty",
    business = id === "firms";
  const open = (i: number) => {
    setDetail(i);
  };
  const get = (action: string, i: number) => {
    if (act(action, i)) {
      setDetail(null);
      setTab(1);
    }
  };
  const machines = g.rigs,
    spaces = g.rooms,
    companies = g.firms;
  const owned = mine ? machines : property ? spaces : companies;
  const catalog = mine ? rigs : property ? realty : firms;
  const cost = (i: number) =>
    mine ? rigCost(g, i) : property ? realty[i][1] : firms[i][1];
  const desc = (i: number) =>
    mine
      ? rigs[i][1] +
        " · " +
        rigs[i][3] +
        " MH/s · " +
        money(rigs[i][4], 2) +
        " кВт"
      : property
        ? realty[i][4] + " мест для ферм · аренда до " + realty[i][2] + " W/ч"
        : (firms[i][2] >= 0
            ? "Требуется " + realty.at(firms[i][2])![0].toLowerCase()
            : "Свой участок включён") +
          " · " +
          firms[i][3];
  return (
    <>
      <button className="textbtn back" onClick={() => go("world")}>
        <ArrowLeft size={16} /> Мир
      </button>
      <div className="pageheading">
        <div>
          <div className="eyebrow">
            <span className="rule" /> ЭКОНОМИКА
          </div>
          <h1>{section.name}</h1>
        </div>
        <span className="walletmini">{money(g.cash)} W</span>
      </div>
      {id === "market" ? (
        <>
          <div className="panel intro">
            <Store />
            <div>
              <h2>Торговые предложения</h2>
              <p>
                Сделки с NPC используют их игровой бюджет. Бюджеты пополняются
                каждые 4 игровых часа.
              </p>
            </div>
          </div>
          <div className="worldgrid">
            <article className="panel">
              <span className="meta">АСЯ КИМ · ПОСТАВЩИК</span>
              <h2>Партия сырья</h2>
              <p>
                20 ед. для заводов, логистики и управляющих компаний. Ваш запас
                — {money(g.resources, 1)} ед.
              </p>
              <button className="primary" onClick={() => act("resources")}>
                Купить за 160 W
              </button>
            </article>
            <article className="panel">
              <span className="meta">МАРК ЛИН · ЛОГИСТИКА</span>
              <h2>Контракт на поставку</h2>
              <p>Надбавка 12% к цене продажи продукции на 6 игровых часов.</p>
              <button
                className="outline"
                disabled={g.contractUntil > g.min}
                onClick={() => act("contract")}
              >
                {g.contractUntil > g.min
                  ? "Действует до " + dayTime(g.contractUntil)
                  : "Заключить за 80 W"}
              </button>
            </article>
            <article className="panel">
              <span className="meta">МИРА ВОЛКОВА · АРЕНДАТОР</span>
              <h2>Аренда помещения</h2>
              <p>
                Мира ищет свободную площадь. Бюджет аренды —{" "}
                {money(g.budgets[0])} W.
              </p>
              <button className="outline" onClick={() => go("world/realty")}>
                Управлять объектами
              </button>
            </article>
            <article className="panel">
              <span className="meta">ЛЕВ ОРЛОВ · ИНЖЕНЕР</span>
              <h2>Выкуп оборудования</h2>
              <p>
                Лев покупает технику с учётом износа. Доступно{" "}
                {money(g.budgets[1])} W.
              </p>
              {g.rigs.length ? (
                g.rigs.map((r) => (
                  <button
                    key={r.id}
                    className="outline"
                    onClick={() => act("sellRig", r.id)}
                  >
                    Продать {rigs[r.kind][0]} ·{" "}
                    {money(rigs[r.kind][2] * 0.7 * (1 - r.wear / 150))} W
                  </button>
                ))
              ) : (
                <button className="outline" onClick={() => go("world/mining")}>
                  Магазин оборудования
                </button>
              )}
            </article>
          </div>
        </>
      ) : (
        <>
          <Seg
            items={[
              mine ? "Магазин" : property ? "Каталог" : "Создать",
              mine ? "Моя ферма" : property ? "Мои объекты" : "Мои предприятия",
            ]}
            value={tab}
            set={setTab}
          />
          {tab === 0 ? (
            <div className="worldgrid catalog">
              {catalog.map((item, i) => {
                const Icon = mine ? Cpu : property ? Building2 : Factory;
                return (
                  <article className="panel product" key={item[0]}>
                    <span className="largeicon">
                      <Icon />
                    </span>
                    <div>
                      <h3>{item[0]}</h3>
                      <p>{desc(i)}</p>
                    </div>
                    <button className="outline" onClick={() => open(i)}>
                      {money(cost(i))} W
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <>
              <div className="panel intro">
                <section.icon size={26} />
                <div>
                  <h2>
                    {mine
                      ? "Мощность фермы"
                      : property
                        ? "Арендный поток"
                        : "Запас сырья"}
                  </h2>
                  <p>
                    {mine
                      ? money(
                          machines.reduce(
                            (s, r) => s + performance(g, r).hash,
                            0,
                          ),
                          1,
                        ) +
                        " MH/s · " +
                        machines.filter((r) => r.room !== null).length +
                        " устройств в работе"
                      : property
                        ? money(
                            spaces.reduce(
                              (s, r) => s + rent(g, r) - upkeep(r),
                              0,
                            ),
                            2,
                          ) + " W/ч после обслуживания"
                        : money(g.resources, 2) +
                          " ед. · " +
                          companies.length +
                          " предприятий"}
                  </p>
                </div>
              </div>
              {!owned.length && (
                <div className="panel empty">
                  <Package />
                  <h3>
                    {mine
                      ? "Ферма пока пуста"
                      : property
                        ? "У вас пока нет недвижимости"
                        : "У вас пока нет предприятий"}
                  </h3>
                  <button className="outline" onClick={() => setTab(0)}>
                    Открыть каталог
                  </button>
                </div>
              )}
              <div className="worldgrid">
                {mine &&
                  machines.map((r) => {
                    const p = performance(g, r);
                    return (
                      <article className="panel" key={r.id}>
                        <span className="meta">
                          {rigs[r.kind][1]} · УРОВЕНЬ {r.level}
                        </span>
                        <h2>{rigs[r.kind][0]}</h2>
                        <p>
                          {r.room === null
                            ? "На складе"
                            : "Установлено · " +
                              realty[
                                spaces.find((x) => x.id === r.room)!.kind
                              ][0]}
                        </p>
                        <div className="metrics">
                          {[
                            ["Хешрейт", money(p.hash, 1) + " MH/s"],
                            ["Температура", money(p.temp) + " °C"],
                            [
                              "Мощность",
                              money(r.room === null ? 0 : p.power, 2) + " кВт",
                            ],
                            ["Износ", money(r.wear, 1) + "%"],
                            ["Добыча", money(p.units, 3) + " VTX/ч"],
                            ["Электричество", money(p.cost, 2) + " W/ч"],
                          ].map(([s, v]) => (
                            <div key={s}>
                              <small>{s}</small>
                              <b>{v}</b>
                            </div>
                          ))}
                        </div>
                        <div className="actions">
                          <button
                            className="primary"
                            onClick={() =>
                              act(r.room === null ? "install" : "remove", r.id)
                            }
                          >
                            {r.room === null ? "Установить" : "Снять"}
                          </button>
                          <button
                            className="outline"
                            disabled={r.level >= 5}
                            onClick={() => act("upgradeRig", r.id)}
                          >
                            Улучшить · {money(rigs[r.kind][2] * 0.28 * r.level)}{" "}
                            W
                          </button>
                          <button
                            className="outline"
                            disabled={r.cool >= 5}
                            onClick={() => act("cool", r.id)}
                          >
                            Охлаждение ·{" "}
                            {money(
                              Math.ceil(rigs[r.kind][2] * 0.12 * (r.cool + 1)),
                            )}{" "}
                            W
                          </button>
                          <button
                            className="outline"
                            disabled={r.wear <= 0.01}
                            onClick={() => act("repair", r.id)}
                          >
                            Ремонт ·{" "}
                            {money(Math.ceil((rigs[r.kind][2] * r.wear) / 250))}{" "}
                            W
                          </button>
                        </div>
                      </article>
                    );
                  })}
                {property &&
                  spaces.map((r) => (
                    <article className="panel" key={r.id}>
                      <span className="meta">УРОВЕНЬ {r.level}</span>
                      <h2>{realty[r.kind][0]}</h2>
                      <p>
                        {r.tenant
                          ? "Арендатор · " + people[0].name
                          : "Свободных мест для ферм · " + capacity(g, r)}
                      </p>
                      <div className="metrics">
                        {[
                          ["Заполняемость", money(occupancy(g, r) * 100) + "%"],
                          ["Аренда", money(rent(g, r), 2) + " W/ч"],
                          ["Обслуживание", money(upkeep(r)) + " W/ч"],
                          [
                            "Чистый доход",
                            money(rent(g, r) - upkeep(r), 2) + " W/ч",
                          ],
                        ].map(([n, v]) => (
                          <div key={n}>
                            <small>{n}</small>
                            <b>{v}</b>
                          </div>
                        ))}
                      </div>
                      <div className="actions">
                        <button
                          className="primary"
                          onClick={() => act("rent", r.id)}
                        >
                          {r.tenant ? "Завершить аренду" : "Сдать Мире"}
                        </button>
                        <button
                          className="outline"
                          disabled={r.level >= 5}
                          onClick={() => act("upgradeRoom", r.id)}
                        >
                          Улучшить · {money(realty[r.kind][1] * 0.25 * r.level)}{" "}
                          W
                        </button>
                        <button
                          className="outline"
                          onClick={() => act("sellRoom", r.id)}
                        >
                          Продать ·{" "}
                          {money(
                            realty[r.kind][1] * (0.8 + 0.15 * (r.level - 1)),
                          )}{" "}
                          W
                        </button>
                      </div>
                    </article>
                  ))}
                {business &&
                  companies.map((f) => {
                    const d = firms[f.kind];
                    return (
                      <article className="panel" key={f.id}>
                        <span className="meta">УРОВЕНЬ {f.level}</span>
                        <h2>{d[0]}</h2>
                        <p>
                          {d[3]} · {money(f.stock, 2)} ед. на складе
                        </p>
                        <div className="metrics">
                          <div>
                            <small>Выпуск</small>
                            <b>
                              {money(
                                d[4] * f.level * (g.partnership ? 1.15 : 1),
                                1,
                              )}{" "}
                              ед./ч
                            </b>
                          </div>
                          <div>
                            <small>Затраты</small>
                            <b>{d[6] * f.level} W/ч</b>
                          </div>
                          <div>
                            <small>Сырьё</small>
                            <b>{f.kind === 1 ? 0 : f.level} ед./ч</b>
                          </div>
                          <div>
                            <small>Цена продажи</small>
                            <b>{money(productPrice(g, f.kind), 2)} W</b>
                          </div>
                        </div>
                        <div className="actions">
                          <button
                            className="primary"
                            onClick={() => act("sellProduct", f.id)}
                          >
                            Продать Марку
                          </button>
                          <button
                            className="outline"
                            onClick={() => go("world/market")}
                          >
                            Закупить сырьё
                          </button>
                          <button
                            className="outline"
                            disabled={f.level >= 5}
                            onClick={() => act("upgradeFirm", f.id)}
                          >
                            Улучшить · {money(d[1] * 0.3 * f.level)} W
                          </button>
                        </div>
                      </article>
                    );
                  })}
              </div>
              {property && (
                <section className="panel">
                  <Heading title="История недвижимости" />
                  {g.history
                    .filter((h) => /объект|аренд|Аренд|Покупка ·/.test(h.label))
                    .slice(0, 10)
                    .map((h, i) => (
                      <div className="lineitem" key={i}>
                        <span>
                          {h.label}
                          <small>{dayTime(h.t)}</small>
                        </span>
                        <b>{money(h.value)} W</b>
                      </div>
                    ))}
                </section>
              )}
            </>
          )}
        </>
      )}
      {detail !== null && (
        <Sheet title={catalog[detail][0]} close={() => setDetail(null)}>
          <p>{desc(detail)}</p>
          {mine && (
            <p>
              Для установки потребуется место в собственном помещении. Добытые
              VTX поступают в портфель.
            </p>
          )}
          {business && (
            <p>
              {detail === 1
                ? "Электростанция снижает тариф вашей фермы на 30%."
                : "Для выпуска продукции закупите сырьё на маркетплейсе."}
            </p>
          )}
          <div className="lineitem">
            <span>Стоимость</span>
            <b>{money(cost(detail))} W</b>
          </div>
          <button
            className="primary full"
            onClick={() =>
              get(mine ? "buyRig" : property ? "buyRoom" : "newFirm", detail)
            }
          >
            {business ? "Создать предприятие" : "Купить"}
          </button>
        </Sheet>
      )}
    </>
  );
}
