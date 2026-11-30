import { PriceTrail } from "./PriceTrail";
import { CustomCoins } from "./customCoins";
import { customCoinPrice, maximumBuy } from "./localMarket";
import { useState } from "react";
import { dayTime, events, firms, money } from "./catalog";
import { capital, hourly, price, type Game } from "./engine";
import { roomValue, sharePrice, orders } from "./district";
import { Field, Metrics } from "./controls";
import { Sheet, type Props } from "./ui";
export const quickOptions = [
  ["mining", "Майнинг"],
  ["realty", "Недвижимость"],
  ["firms", "Предприятия"],
  ["market", "Маркетплейс"],
  ["regions", "Карта"],
  ["orders", "Контракты"],
  ["science", "Наука"],
];
export function QuickSettings({
  g,
  act,
  close,
}: { close: () => void } & Pick<Props, "g" | "act">) {
  const [ids, setIds] = useState(g.shortcuts);
  return (
    <Sheet title="Быстрые действия" close={close}>
      <p>Выберите до четырёх разделов. Кнопки появятся в порядке выбора.</p>
      {quickOptions.map(([id, name]) => (
        <label key={id} className="check">
          <input
            type="checkbox"
            checked={ids.includes(id)}
            disabled={!ids.includes(id) && ids.length >= 4}
            onChange={() =>
              setIds(
                ids.includes(id) ? ids.filter((v) => v !== id) : [...ids, id],
              )
            }
          />
          {name}
        </label>
      ))}
      <button
        className="primary full"
        disabled={!ids.length}
        onClick={() => {
          if (act("quick", 0, 1, ids.join(","))) close();
        }}
      >
        Сохранить
      </button>
    </Sheet>
  );
}
export const portfolioValue = (g: Game) =>
  g.holdings.reduce((n, q, i) => n + q * price(g, i), 0) +
  g.shares.reduce((n, q, i) => n + q * sharePrice(g, i), 0) +
  g.customCoins.reduce(
    (sum, coin) => sum + coin.holding * customCoinPrice(coin, g.min),
    0,
  );
export function Empire({ g, go }: Pick<Props, "g" | "go">) {
  const total = capital(g),
    port = portfolioValue(g),
    estate = g.rooms.reduce((n, r) => n + roomValue(r), 0),
    segments = [
      ["Свободный баланс", g.cash],
      ["Недвижимость", estate],
      ["Портфель", port],
      ["Бизнес, товары и резервы", Math.max(0, total - g.cash - estate - port)],
    ] as const;
  const val = (n: number) => (g.cashHidden ? "••••" : money(n, 2) + " W");
  const rates = hourly(g);
  const active = g.orders.filter((o) => o.status === "active");
  return (
    <>
      <details className="panel fold" open>
        <summary>Распределение капитала</summary>
        <div className="allocation">
          {segments.map(
            ([n, v], i) =>
              v > 0 && (
                <span
                  key={n}
                  style={{
                    flex: v,
                    background: ["#eee", "#aaa", "#737373", "#414141"][i],
                  }}
                />
              ),
          )}
        </div>
        <Metrics rows={segments.map(([s, n]) => [s, val(n)])} />
      </details>
      <details className="panel fold">
        <summary>Доходы и расходы с обновления</summary>
        <Metrics
          rows={[
            ["Операционный доход", val(g.gross)],
            ["Предприятия · в час", val(rates[0])],
            ["Майнинг · в час", val(rates[1])],
            ["Недвижимость · в час", val(rates[2])],
            ["Модуль · получено", val(g.tap.earned + g.tap.automated)],
            ["Расходы", val(g.expenses)],
            ["Чистый результат", val(g.gross - g.expenses)],
          ]}
        />
      </details>
      <details className="panel fold">
        <summary>
          Действующие договоры ·{" "}
          {active.length +
            g.rooms.filter((r) => r.tenant).length +
            Number(g.contractUntil > g.min)}
        </summary>
        {active.map((o) => (
          <button
            key={o.id}
            className="lineitem wide"
            onClick={() => go("world/orders")}
          >
            <span>{orders[o.kind].name}</span>
            <small>{dayTime(o.due)}</small>
          </button>
        ))}
        {g.rooms
          .filter((r) => r.tenant)
          .map((r) => (
            <button
              className="lineitem wide"
              key={r.id}
              onClick={() => go("world/realty/" + r.id)}
            >
              Аренда объекта №{r.id}
              <small>{dayTime(r.end)}</small>
            </button>
          ))}
        {g.contractUntil > g.min && (
          <p>Договор поставки · до {dayTime(g.contractUntil)}</p>
        )}
        <button className="textbtn" onClick={() => go("world/orders")}>
          Открыть доску заказов
        </button>
      </details>
      <details className="panel fold">
        <summary>Последние операции</summary>
        {g.history.slice(0, 6).map((h, i) => (
          <div key={i} className="lineitem">
            <span>
              {h.label}
              <small>{dayTime(h.t)}</small>
            </span>
            <b>{val(h.value)}</b>
          </div>
        ))}
      </details>
    </>
  );
}
export function News({ g, close }: { g: Game; close: () => void }) {
  const [category, setCategory] = useState("Все");
  const period = Math.floor(g.min / 240);
  return (
    <Sheet title="Мировые события" close={close}>
      <Field title="Категория">
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          {["Все", ...new Set(events.map((e) => e[2]))].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </Field>
      <div className="newslist">
        {Array.from({ length: Math.min(period + 1, 24) }, (_, j) => period - j)
          .filter(
            (n) =>
              category === "Все" || events[n % events.length][2] === category,
          )
          .map((n) => (
            <article key={n}>
              <small>
                {events[n % events.length][2]} · {dayTime(n * 240)}
              </small>
              <h3>{events[n % events.length][0]}</h3>
              <p>{events[n % events.length][1]}</p>
            </article>
          ))}
        {category !== "Все" &&
          !events.slice(0, period + 1).some((e) => e[2] === category) && (
            <p>В этой категории пока нет событий.</p>
          )}
      </div>
    </Sheet>
  );
}
export function Equities({ g, act }: Props) {
  const [k, setK] = useState(0),
    [q, setQ] = useState("1");
  const price = sharePrice(g, k);
  const maxShares = maximumBuy(g.cash, price);
  const sharesTotal = g.shares.reduce(
    (sum, quantity, index) => sum + quantity * sharePrice(g, index),
    0,
  );
  return (
    <>
      <div className="panel fold">
        <h2>Акции игровых предприятий</h2>
        <p>
          На цену влияют выпуск компаний выбранной отрасли, промышленный спрос и
          фаза игрового цикла. Дивиденды начисляются раз в игровые сутки из
          бюджета Марка.
        </p>
        <Field title="Эмитент">
          <select value={k} onChange={(e) => setK(+e.target.value)}>
            {firms.map((f, i) => (
              <option key={i} value={i}>
                {f[0]}
              </option>
            ))}
          </select>
        </Field>
        <PriceTrail
          title="Цена акции · история"
          points={[
            ...g.shareHistory
              .map((sample) => sample.prices[k])
              .filter(Number.isFinite),
            price,
          ]}
        />
        <Metrics
          rows={[
            ["Цена акции", money(sharePrice(g, k), 2) + " W"],
            ["В портфеле", g.shares[k] + " шт."],
            ["Получено дивидендов", money(g.dividends) + " W"],
            [
              "Выпуск отрасли",
              money(
                g.firms
                  .filter((f) => f.kind === k)
                  .reduce((n, f) => n + f.produced, 0),
                2,
              ) + " ед.",
            ],
            [
              "Стоимость пакета",
              money(g.shares[k] * sharePrice(g, k), 2) + " W",
            ],
          ]}
        />
        <Field title="Количество акций">
          <input
            value={q}
            type="number"
            min="1"
            step="1"
            onChange={(e) => setQ(e.target.value)}
          />
        </Field>
        <div className="actions">
          <button className="primary" onClick={() => act("sharesBuy", k, +q)}>
            Купить акции
          </button>
          <button className="outline" onClick={() => act("sharesSell", k, +q)}>
            Продать акции
          </button>
        </div>
        <div className="actions trade-shortcuts" style={{ marginTop: 8 }}>
          <button
            className="outline"
            disabled={!maxShares}
            aria-label="Купить макс"
            onClick={() => act("sharesBuy", k, 1, "all")}
          >
            Купить макс <small>{money(maxShares)} шт.</small>
          </button>
          <button
            className="outline"
            disabled={!g.shares[k]}
            aria-label="Продать всё"
            onClick={() => act("sharesSell", k, 1, "all")}
          >
            Продать всё <small>{money(g.shares[k] * price, 2)} W</small>
          </button>
          <button
            className="outline"
            disabled={!g.shares.some(Boolean)}
            aria-label="Продать весь портфель акций"
            onClick={() => act("liquidateShares")}
          >
            Продать весь портфель акций <small>{money(sharesTotal, 2)} W</small>
          </button>
        </div>
      </div>
      <CustomCoins g={g} act={act} />
    </>
  );
}
