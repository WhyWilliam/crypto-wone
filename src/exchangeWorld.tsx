import { useState } from "react";
import { ArrowLeft, ChevronRight, Star } from "lucide-react";
import { dayTime, people, realty, money, rigs, firms } from "./catalog";
import {
  regions,
  goods,
  tradePrice,
  quantity,
  orders,
  studies,
  requires,
  effects,
} from "./district";
import { RegionMap } from "./RegionMap";
import { Sheet, Seg, type Props } from "./ui";
import { Field, Metrics, ItemImage, Filter, Empty } from "./controls";
const w = (n: number) => money(n, 2) + " W";
const images = [
  "ore",
  "components",
  "power",
  "industrial",
  "gpu",
  "warehouse",
  "server",
  "server",
  "office",
  "farm",
  "mall",
];
export const worldLinks = [
  ["regions", "Карта регионов", "land"],
  ["orders", "Контракты", "warehouse"],
  ["science", "Наука и патенты", "components"],
] as const;
export function RegionPage({ g, act, go }: Props) {
  const r = regions[g.region];
  return (
    <>
      <Back go={go} />
      <h1>Карта регионов</h1>
      <RegionMap
        deltaOpen={g.min >= 1680}
        selected={g.region}
        onSelect={(i) => act("region", i)}
        buildings={g.rooms.map((r) => ({
          id: r.id,
          region: r.region,
          name: realty[r.kind][0],
        }))}
        onBuilding={(id) => go("world/realty/" + id)}
      />
      <section className="panel fold">
        <h2>{r.name}</h2>
        <Metrics
          rows={[
            ["Земля", money(r.land * 100) + "% рынка"],
            ["Электричество", money(r.energy * 100) + "% тарифа"],
            ["Цена сырья", money(r.ore * 100) + "% рынка"],
            ["Климат", r.climate + " °C к нагреву"],
            ["Доставка", money(r.transport * 100) + "% тарифа"],
            [
              "Мощность выпуска",
              money([1, 1.04, 1.12, 1.08][g.region] * 100) + "% базы",
            ],
            ["Площадки", g.rooms.filter((b) => b.region === g.region).length],
          ]}
        />
        <div className="actions">
          <button className="primary" onClick={() => go("world/realty")}>
            Выбрать участок
          </button>
          <button className="outline" onClick={() => go("world/firms")}>
            Открыть компанию
          </button>
        </div>
      </section>
    </>
  );
}
function Back({ go }: Pick<Props, "go">) {
  return (
    <button className="textbtn back" onClick={() => go("world")}>
      <ArrowLeft size={16} /> Мир
    </button>
  );
}
export function Science({ g, act, go }: Props) {
  return (
    <>
      <Back go={go} />
      <h1>Наука и технологии</h1>
      <div className="asset-grid">
        {studies.map((s, i) => (
          <article className="panel" key={s}>
            <small>
              {g.tech.includes(i)
                ? "Патент зарегистрирован"
                : requires[i] < 0
                  ? "Базовое исследование"
                  : "Требуется " + studies[requires[i]]}
            </small>
            <h3>{s}</h3>
            <p>{effects[i]}</p>
            {g.tech.includes(i) ? (
              <button
                className="outline"
                disabled={g.licensed.includes(i) || !g.tech.includes(6)}
                onClick={() => act("license", i)}
              >
                {g.licensed.includes(i)
                  ? "Лицензия выдана"
                  : "Выдать лицензию · 180 W"}
              </button>
            ) : (
              <button
                className="outline"
                disabled={requires[i] >= 0 && !g.tech.includes(requires[i])}
                onClick={() => act("study", i)}
              >
                Исследовать · 480 W + 8 сырья
              </button>
            )}
          </article>
        ))}
      </div>
    </>
  );
}
export function OrderBook({ g, act, go }: Props) {
  const [tab, setTab] = useState(0),
    [id, setId] = useState<number | null>(null),
    [bid, setBid] = useState(""),
    [tender, setTender] = useState(0);
  const epoch = Math.floor(g.min / 240),
    active = g.orders.filter((o) => o.status === "active"),
    closed = g.orders.filter((o) => o.status !== "active");
  const available = orders
    .map((d, k) => ({ ...d, k }))
    .filter((d) => !g.orders.some((o) => o.kind === d.k && o.epoch === epoch));
  return (
    <>
      <Back go={go} />
      <h1>Контракты</h1>
      <Seg
        items={["Заказы", "Активные · " + active.length, "Архив"]}
        value={tab}
        set={setTab}
      />
      {tab === 0 ? (
        <div className="asset-grid">
          {available.map((d) => (
            <button
              key={d.k}
              className="asset-card"
              onClick={() => {
                setId(d.k);
                setTender(0);
                setBid(String(d.reward));
              }}
            >
              <small>{people[d.npc].name} · NPC</small>
              <h2>{d.name}</h2>
              <p>
                {d.qty} × {goods[d.good] ?? "свободное помещение"}
              </p>
              <div className="assetfoot">
                <b>{w(d.reward)}</b>
                <ChevronRight size={15} />
              </div>
            </button>
          ))}
        </div>
      ) : (
        <section className="panel fold">
          {(tab === 1 ? active : closed).length === 0 ? (
            <Empty
              title={tab === 1 ? "Активных договоров пока нет" : "Архив пуст"}
            />
          ) : (
            (tab === 1 ? active : closed)
              .slice()
              .reverse()
              .map((o) => (
                <div className="contract-row" key={o.id}>
                  <small>
                    {people[orders[o.kind].npc].name} · NPC ·{" "}
                    {o.tender ? "тендер" : "договор"}
                  </small>
                  <h3>{orders[o.kind].name}</h3>
                  <p>
                    {w(o.pay)} · до {dayTime(o.due)} ·{" "}
                    {o.status === "active"
                      ? "принят"
                      : o.status === "done"
                        ? "выполнен"
                        : "истёк"}
                  </p>
                  <small>
                    Принят {dayTime(o.started)}
                    {o.closed !== null ? " · Закрыт " + dayTime(o.closed) : ""}
                  </small>
                  {o.status === "active" && (
                    <button
                      className="primary"
                      onClick={() => act("deliver", o.id)}
                    >
                      Передать и получить оплату
                    </button>
                  )}
                </div>
              ))
          )}
        </section>
      )}
      {id !== null && (
        <Sheet title={orders[id].name} close={() => setId(null)}>
          <Metrics
            rows={[
              ["Заказчик", people[orders[id].npc].name],
              ["Срок исполнения", "6 игровых часов"],
              [
                "Требуется",
                orders[id].qty +
                  " × " +
                  (goods[orders[id].good] ?? "помещение"),
              ],
              ["Бюджет заказчика", w(g.budgets[orders[id].npc])],
            ]}
          />
          <Seg
            items={["Переговоры", "Тендер"]}
            value={tender}
            set={(v) => {
              setTender(v);
              setBid(String(Math.floor(orders[id].reward * (v ? 0.95 : 1))));
            }}
          />
          <p>
            {tender
              ? "Конкурент предлагает " +
                w(orders[id].reward * 0.97) +
                ". Предложите эту сумму или меньше."
              : "Цена обсуждается в пределах 75–108% от базовой оплаты."}
          </p>
          <Field title="Оплата по договору, W">
            <input
              type="number"
              value={bid}
              onChange={(e) => setBid(e.target.value)}
            />
          </Field>
          <button
            className="primary full"
            onClick={() => {
              if (act("takeOrder", id, +bid, tender ? "tender" : "")) {
                setId(null);
                setTab(1);
              }
            }}
          >
            Согласовать условия
          </button>
        </Sheet>
      )}
    </>
  );
}
export function Market({ g, act, go }: Props) {
  const [tab, setTab] = useState(0),
    [category, setCategory] = useState("Все"),
    [query, setQuery] = useState(""),
    [sort, setSort] = useState(0),
    [id, setId] = useState<number | null>(null),
    [qty, setQty] = useState("1"),
    [ask, setAsk] = useState("8"),
    [side, setSide] = useState(0),
    [bid, setBid] = useState("180");
  const categories = [
    "Сырьё",
    "Комплектующие",
    "Электричество",
    "Готовая продукция",
    "Оборудование",
    "Логистика",
    "Технологии",
    "Оборудование",
    "Готовая продукция",
    "Готовая продукция",
    "Готовая продукция",
  ];
  const links = [
    ["Недвижимость", "Рынок объектов", "realty"],
    ["Аренда помещений", "Найти арендатора", "realty"],
    ["Аренда оборудования", "Сдать технику или арендовать мощности", "mining"],
    ["Предприятия", "Компании и производство", "firms"],
    ["Технологии", "Патенты и лицензии", "science"],
    ["Оборудование", "Магазин GPU и ASIC", "mining"],
  ];
  const products = goods
    .map((n, i) => ({ i, n }))
    .filter(
      ({ n, i }) =>
        n.toLowerCase().includes(query.toLowerCase()) &&
        (category === "Все" || categories[i] === category) &&
        (tab !== 1 || g.marketStars.includes(i)),
    )
    .sort((a, b) =>
      sort
        ? (tradePrice(g, a.i) - tradePrice(g, b.i)) * (sort === 1 ? 1 : -1)
        : 0,
    );
  return (
    <>
      <Back go={go} />
      <h1>Маркетплейс</h1>
      <Seg
        items={["Каталог", "Избранное", "Мои объявления", "Аукцион"]}
        value={tab}
        set={setTab}
      />
      {tab < 2 ? (
        <>
          <Filter {...{ query, setQuery, sort, setSort }} />
          <Field title="Категория">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {[
                "Все",
                ...new Set([...categories, ...links.map((l) => l[0])]),
              ].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <div className="asset-grid">
            {products.map(({ i, n }) => (
              <article className="asset-card" key={n}>
                <div className="splitrow">
                  <small>{categories[i]}</small>
                  <button
                    className="iconbtn"
                    aria-label={"В избранное · " + n}
                    aria-pressed={g.marketStars.includes(i)}
                    onClick={() => act("marketStar", i)}
                  >
                    <Star
                      size={16}
                      fill={g.marketStars.includes(i) ? "currentColor" : "none"}
                    />
                  </button>
                </div>
                <ItemImage name={images[i]} />
                <h2>{n}</h2>
                <small>Остаток {money(g.npcStock[i], 1)} ед.</small>
                <div className="assetfoot">
                  <b>{w(tradePrice(g, i))}</b>
                  <button
                    className="outline"
                    onClick={() => {
                      setId(i);
                      setQty("1");
                      setAsk(String(tradePrice(g, i)));
                      setSide(0);
                    }}
                  >
                    Сделка
                  </button>
                </div>
              </article>
            ))}
          </div>
          {tab === 1 && !products.length && (
            <Empty title="Избранное пусто">
              Отметьте товар звездой в каталоге.
            </Empty>
          )}
          {tab === 0 &&
            (category === "Все" || category === "Предприятия") &&
            ["Полярный ток", "Порт Транзит", "Бюро Спектр"].map((n, j) => {
              const k = [1, 2, 8][j];
              return (
                n.toLowerCase().includes(query.toLowerCase()) && (
                  <div className="lineitem" key={n}>
                    <span>
                      {n}
                      <small>
                        {firms[k][0]} · действующее предприятие Миры, NPC
                      </small>
                    </span>
                    <button
                      className="outline"
                      disabled={g.boughtCompanies.includes(k)}
                      onClick={() => act("buyCompany", k)}
                    >
                      {g.boughtCompanies.includes(k)
                        ? "Продано"
                        : "Купить · " + w(firms[k][1] + 1150)}
                    </button>
                  </div>
                )
              );
            })}
          {tab === 0 &&
            links
              .filter(
                (l) =>
                  (category === "Все" || category === l[0]) &&
                  l.join(" ").toLowerCase().includes(query.toLowerCase()),
              )
              .map((l) => (
                <button
                  key={l[1]}
                  className="lineitem wide"
                  onClick={() => go("world/" + l[2])}
                >
                  <span>
                    {l[1]}
                    <small>{l[0]}</small>
                  </span>
                  <ChevronRight size={16} />
                </button>
              ))}
        </>
      ) : tab === 2 ? (
        <section className="panel fold">
          <h2>Ваши предложения</h2>
          <p>
            Товар резервируется при размещении. Каждый игровой час Марк
            проверяет цену и свой бюджет.
          </p>
          {g.listings.length ? (
            g.listings
              .slice()
              .reverse()
              .map((l) => (
                <div className="lineitem" key={l.id}>
                  <span>
                    {goods[l.good]} × {l.qty}
                    <small>{w(l.ask)} за единицу</small>
                  </span>
                  {l.status === "open" ? (
                    <button
                      className="outline"
                      onClick={() => act("unlist", l.id)}
                    >
                      Снять
                    </button>
                  ) : (
                    <b>{l.status === "sold" ? "Продано" : "Снято"}</b>
                  )}
                </div>
              ))
          ) : (
            <Empty title="Объявлений пока нет">
              Откройте товар, выберите «Выставить» и укажите цену.
            </Empty>
          )}
        </section>
      ) : (
        <section className="panel fold">
          <ItemImage name="components" />
          <h2>Лот · 6 комплектующих</h2>
          <p>
            Продавец — Ася Ким (NPC). Побеждает наибольшее предложение к{" "}
            {dayTime((Math.floor(g.min / 240) + 1) * 240)}. Остальным участникам
            возвращается весь резерв.
          </p>
          <Field title="Ваше предложение, W">
            <input
              type="number"
              value={bid}
              onChange={(e) => setBid(e.target.value)}
            />
          </Field>
          <button className="primary" onClick={() => act("auction", 0, +bid)}>
            Предложить цену
          </button>
          {g.auctions
            .slice()
            .reverse()
            .map((a) => (
              <div className="lineitem" key={a.period}>
                <span>{w(a.bid)}</span>
                <b>
                  {a.status === "won"
                    ? "Товар получен"
                    : a.status === "lost"
                      ? "Средства возвращены"
                      : "Ожидает закрытия"}
                </b>
              </div>
            ))}
        </section>
      )}
      <details className="panel fold">
        <summary>Прямые предложения NPC и история сделок</summary>
        <p>
          Марк предлагает надбавку 12% к продажам продукции на 6 игровых часов.
        </p>
        <button
          className="outline"
          disabled={g.contractUntil > g.min}
          onClick={() => act("contract")}
        >
          {g.contractUntil > g.min ? "Договор действует" : "Заключить за 80 W"}
        </button>
        <h3>Выкуп оборудования · Лев Орлов</h3>
        {g.rigs.length ? (
          g.rigs.map((r) => (
            <button
              className="outline"
              key={r.id}
              onClick={() => act("sellRig", r.id)}
            >
              Продать {rigs[r.kind][0]} ·{" "}
              {w(rigs[r.kind][2] * 0.7 * (1 - r.wear / 150))}
            </button>
          ))
        ) : (
          <p>Предложения появятся после покупки техники.</p>
        )}
        {g.history
          .filter((h) =>
            /Закупка|Закуплено|Аукцион|Объявление|Поставка|заказ|оборудования инженеру/.test(
              h.label,
            ),
          )
          .slice(0, 12)
          .map((h, i) => (
            <div className="lineitem" key={i}>
              <span>
                {h.label}
                <small>{dayTime(h.t)}</small>
              </span>
              <b>{w(h.value)}</b>
            </div>
          ))}
      </details>
      {id !== null && (
        <Sheet title={goods[id]} close={() => setId(null)}>
          <p>Ася Ким · NPC-поставщик · бюджет {w(g.budgets[2])}</p>
          <Metrics
            rows={[
              ["Ваш склад", money(quantity(g, id), 2) + " ед."],
              ["Цена за единицу", w(tradePrice(g, id))],
            ]}
          />
          <Seg items={["Купить", "Выставить"]} value={side} set={setSide} />
          <Field title="Количество">
            <input
              type="number"
              min="1"
              value={qty}
              onChange={(e) => setQty(e.target.value)}
            />
          </Field>
          {side === 1 && (
            <Field title="Цена за единицу, W">
              <input
                type="number"
                min=".01"
                value={ask}
                onChange={(e) => setAsk(e.target.value)}
              />
            </Field>
          )}
          <button
            className="primary full"
            onClick={() => {
              if (act(side ? "list" : "supply", id, +qty, ask)) setId(null);
            }}
          >
            {side
              ? "Разместить объявление"
              : "Купить · " + w(+qty * tradePrice(g, id))}
          </button>
        </Sheet>
      )}
    </>
  );
}
