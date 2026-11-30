import {
  Empire,
  News,
  quickOptions,
  QuickSettings,
  Equities,
  portfolioValue,
} from "./overview";
import { roomValue } from "./district";
import { ItemImage, Field, Filter, Metrics } from "./controls";
import { useState } from "react";
import {
  Eye,
  EyeOff,
  Map,
  ClipboardList,
  FlaskConical,
  ArrowDownUp,
  Building2,
  ChartNoAxesCombined,
  ChevronRight,
  Cpu,
  Factory,
  Globe2,
  Layers3,
  Newspaper,
  SlidersHorizontal,
  Zap,
  Nfc,
} from "lucide-react";
import { coins, dayTime, events, money } from "./catalog";
import { capital, eventId, hourly, price, quote } from "./engine";
import { AnimatedMoney, Chart, Mark } from "./visuals";
import {
  CoinIcon,
  CoinRow,
  Heading,
  History,
  Seg,
  Sheet,
  type Props,
} from "./ui";
export const sectors = [
  { id: "mining", name: "Майнинг", icon: Cpu },
  { id: "realty", name: "Недвижимость", icon: Building2 },
  { id: "firms", name: "Предприятия", icon: Factory },
  { id: "market", name: "Маркетплейс", icon: Layers3 },
];
export function Home({ g, go, act }: Props) {
  const [mode, setMode] = useState(0),
    [range, setRange] = useState(0),
    [sheet, setSheet] = useState("");
  const net = capital(g),
    rates = hourly(g),
    event = events[eventId(g)],
    step = Math.floor(g.min / 5);
  const idx = (n: number) =>
    coins.reduce((s, _, i) => s + (100 * quote(i, n)) / quote(i, -288), 0) / 8;
  return (
    <>
      <div className="pageheading">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            ПОРТФЕЛЬ
          </div>
          <h1>Обзор капитала</h1>
        </div>
        <button
          className="outline headingaction"
          onClick={() => setSheet("Настройки времени")}
        >
          <SlidersHorizontal size={16} /> Режим симуляции
        </button>
      </div>
      <div className="capital-row">
        <section className="capital-card" aria-label="Карточка капитала">
          <div className="capital-card-brand">
            <Mark size={24} />
            <span>
              CRYPTO <b>WONE</b>
            </span>
          </div>
          <Nfc className="capital-card-nfc" size={25} aria-hidden="true" />
          <span className="capital-card-chip" aria-hidden="true" />
          <div className="capital-card-bottom">
            <div>
              <div className="capital-card-label">Общий капитал</div>
              <div className="capital-card-amount">
                {g.cashHidden ? "••••" : <AnimatedMoney value={net} />}{" "}
                <small>W</small>
              </div>
            </div>
            <button
              className="iconbtn"
              type="button"
              aria-label={g.cashHidden ? "Показать баланс" : "Скрыть баланс"}
              onClick={() => act("privacy")}
            >
              {g.cashHidden ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </section>
        <button className="earn-shortcut" onClick={() => go("earn")}>
          <Zap size={20} />
          <span>Заработать W</span>
          <ChevronRight size={17} />
        </button>
      </div>
      <div className="hero-panels">
        {[
          ["Недвижимость", g.rooms.reduce((n, r) => n + roomValue(r), 0)],
          ["Портфель", portfolioValue(g)],
          ["Чистая прибыль", g.gross - g.expenses],
        ].map(([name, v]) => (
          <div key={name}>
            <small>{name}</small>
            <b>{g.cashHidden ? "••••" : money(Number(v), 2) + " W"}</b>
          </div>
        ))}
      </div>
      <div className="splitrow">
        <h2>Быстрые действия</h2>
        <button className="textbtn" onClick={() => setSheet("quick")}>
          Настроить
        </button>
      </div>
      <div className="quick">
        {g.shortcuts.map((id) => {
          const name = quickOptions.find((x) => x[0] === id)?.[1] ?? id;
          const Icon =
            sectors.find((s) => s.id === id)?.icon ??
            ({ regions: Map, orders: ClipboardList, science: FlaskConical }[
              id
            ] ||
              Globe2);
          return (
            <button key={id} onClick={() => go("world/" + id)}>
              <span className="quickicon">
                <Icon size={20} />
              </span>
              <span>{name}</span>
              <ChevronRight size={15} />
            </button>
          );
        })}
      </div>
      <div className="dashboard">
        <section className="panel chartpanel">
          <Heading title={mode ? "График капитала" : "Индекс рынка"}>
            <button
              className="iconbtn"
              aria-label="Выбрать график"
              onClick={() => setSheet("Источник графика")}
            >
              <SlidersHorizontal size={17} />
            </button>
          </Heading>
          <div className="chartsub">
            {mode
              ? "Стоимость ваших активов и свободный баланс"
              : "Корзина из 8 игровых валют"}
          </div>
          <div className="chartbar">
            <strong>
              {mode && g.cashHidden ? "••••" : money(mode ? net : idx(step), 2)}{" "}
              <small>{mode ? "W" : "п."}</small>
            </strong>
            <Seg
              items={mode ? ["1ч", "6ч", "1д"] : ["5м", "15м", "1ч"]}
              value={range}
              set={setRange}
            />
          </div>
          {mode && g.cashHidden ? (
            <p>Баланс скрыт</p>
          ) : (
            <Chart
              g={g}
              kind={mode ? "equity" : "index"}
              interval={(mode ? [60, 360, 1440] : [1, 3, 12])[range]}
            />
          )}
          <button className="charttoggle" onClick={() => setMode(1 - mode)}>
            <ChartNoAxesCombined size={15} />
            {mode ? "Показать индекс рынка" : "Показать мой капитал"}
            <ChevronRight size={14} />
          </button>
        </section>
        <section className="panel">
          <Heading title="Обзор рынка">
            <button className="textbtn" onClick={() => go("exchange")}>
              Все активы <ChevronRight size={15} />
            </button>
          </Heading>
          {coins.slice(0, 4).map((_, i) => (
            <CoinRow key={i} g={g} i={i} go={go} />
          ))}
        </section>
        <section className="panel">
          <Heading title="Доход по секторам" />
          {[2, 0, 1].map((s, i) => {
            const Icon = sectors[s].icon;
            return (
              <button
                className="lineitem wide"
                key={s}
                onClick={() => go("world/" + sectors[s].id)}
              >
                <span className="inline">
                  <Icon size={18} />
                  {sectors[s].name}
                </span>
                <b className={rates[i] > 0 ? "pos" : rates[i] < 0 ? "neg" : ""}>
                  {money(rates[i], 2)} W/ч
                </b>
              </button>
            );
          })}
        </section>
        <section className="panel">
          <Heading title="Мировые новости">
            <Newspaper size={18} />
          </Heading>
          <span className="meta">
            {event[2]} · {dayTime(Math.floor(g.min / 240) * 240)}
          </span>
          <h3>{event[0]}</h3>
          <p>{event[1]}</p>
          <button className="textbtn" onClick={() => setSheet("news")}>
            Лента событий <ChevronRight size={14} />
          </button>
        </section>
      </div>
      <Empire g={g} go={go} />
      <details className="panel holdings">
        <summary>Состав активов</summary>

        <div className="lineitem">
          <span>Свободный баланс</span>
          <b>{g.cashHidden ? "••••" : money(g.cash, 2) + " W"}</b>
        </div>
        {g.holdings.map(
          (q, i) =>
            q > 0 && (
              <button
                className="lineitem wide"
                key={i}
                onClick={() => go("exchange/" + i)}
              >
                <span>
                  {coins[i][1]} · {money(q, 4)} {coins[i][0]}
                </span>
                <b>
                  {g.cashHidden ? "••••" : money(q * price(g, i), 2) + " W"}
                </b>
              </button>
            ),
        )}
        {[
          [g.rigs.length, "Оборудование", "mining"],
          [g.rooms.length, "Объекты недвижимости", "realty"],
          [g.firms.length, "Предприятия", "firms"],
        ].map(
          ([n, label, id]) =>
            Number(n) > 0 && (
              <button
                className="lineitem wide"
                key={id}
                onClick={() => go("world/" + id)}
              >
                <span>{label}</span>
                <b>{n} ед.</b>
              </button>
            ),
        )}
      </details>
      {sheet === "quick" ? (
        <QuickSettings g={g} act={act} close={() => setSheet("")} />
      ) : sheet === "news" ? (
        <News g={g} close={() => setSheet("")} />
      ) : (
        sheet && (
          <Sheet title={sheet} close={() => setSheet("")}>
            {sheet === "Источник графика" ? (
              <Seg
                items={["Индекс рынка", "Мой капитал"]}
                value={mode}
                set={(i) => {
                  setMode(i);
                  setSheet("");
                }}
              />
            ) : (
              <>
                <p>
                  Одна реальная секунда соответствует одной игровой минуте.
                  Ускорение меняет темп всего мира.
                </p>
                <button
                  className="primary"
                  onClick={() => go("profile/settings")}
                >
                  Настроить скорость
                </button>
              </>
            )}
          </Sheet>
        )
      )}
    </>
  );
}
export function Exchange({
  g,
  act,
  go,
  selected,
}: { selected?: number } & Props) {
  const [query, setQuery] = useState(""),
    [sort, setSort] = useState(0),
    [line, setLine] = useState(0),
    [compare, setCompare] = useState(-1),
    [vol, setVol] = useState(false),
    [market, setMarket] = useState(0);
  const [filter, setFilter] = useState(0),
    [interval, setInterval] = useState(0),
    [side, setSide] = useState(0),
    [amount, setAmount] = useState("1"),
    [history, setHistory] = useState(false);
  const i =
      Number.isInteger(selected) && selected! >= 0 && selected! < 8
        ? selected!
        : 0,
    p = price(g, i),
    qty = Number(amount.replace(",", ".")),
    listed = coins
      .map((_, i) => i)
      .filter(
        (i) =>
          filter === 0 ||
          (filter === 1 && g.stars.includes(i)) ||
          (filter === 2 && g.holdings[i] > 0),
      )
      .filter((j) =>
        coins[j]
          .slice(0, 2)
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase()),
      )
      .sort((a, b) =>
        sort ? (price(g, a) - price(g, b)) * (sort === 1 ? 1 : -1) : 0,
      );
  return (
    <>
      <div className="pageheading">
        <div>
          <div className="eyebrow">
            <span className="rule" />
            ТОРГОВЫЙ ТЕРМИНАЛ
          </div>
          <h1>Биржа</h1>
        </div>
        <button className="outline" onClick={() => setHistory(true)}>
          История
        </button>
      </div>
      <Seg
        items={["Монеты", "Акции компаний"]}
        value={market}
        set={setMarket}
      />
      {market ? (
        <Equities {...{ g, go, act }} />
      ) : (
        <div className="dashboard exchange">
          <section className="panel">
            <Heading title="Активы" />
            <Filter {...{ query, setQuery, sort, setSort }} />
            <Seg
              items={["Все", "Избранные", "Портфель"]}
              value={filter}
              set={setFilter}
            />
            {listed.map((j) => (
              <div key={j} className={j === i ? "selectedCoin" : ""}>
                <CoinRow g={g} i={j} go={go} act={act} star />
                {filter === 2 && (
                  <small className="held">
                    {money(g.holdings[j], 4)} {coins[j][0]} ·{" "}
                    {money(g.holdings[j] * price(g, j), 2)} W
                  </small>
                )}
              </div>
            ))}
            {!listed.length && (
              <p>
                {filter === 1
                  ? "Добавьте актив звёздочкой."
                  : "Купленные и добытые монеты появятся здесь."}
              </p>
            )}
          </section>
          <section className="panel">
            <div className="sectionhead">
              <div className="inline">
                <CoinIcon i={i} />
                <h2>
                  {coins[i][1]} <small>/ W</small>
                </h2>
              </div>
              <ArrowDownUp size={18} />
            </div>
            <div className="chartbar">
              <strong>{money(p, 2)} W</strong>
              <Seg
                items={["5м", "15м", "1ч"]}
                value={interval}
                set={setInterval}
              />
            </div>
            <Seg items={["Свечи", "Линия"]} value={line} set={setLine} />
            <Chart
              g={g}
              i={i}
              kind={line ? "line" : "coin"}
              interval={[1, 3, 12][interval]}
              volume={vol}
              compare={compare === -1 || compare === i ? undefined : compare}
            />
            <details className="fold">
              <summary>Параметры графика и позиция</summary>
              <Field title="Сравнение">
                <select
                  value={compare}
                  onChange={(e) => setCompare(+e.target.value)}
                >
                  <option value={-1}>Без сравнения</option>
                  {coins.map(
                    (c, j) =>
                      j !== i && (
                        <option key={j} value={j}>
                          {c[1]}
                        </option>
                      ),
                  )}
                </select>
              </Field>
              <label className="check">
                <input
                  type="checkbox"
                  checked={vol}
                  onChange={(e) => setVol(e.target.checked)}
                />
                Модельный объём торгов
              </label>
              <Metrics
                rows={[
                  [
                    "Средняя цена учтённых покупок",
                    g.basisUnits[i] > 0
                      ? money(g.basis[i] / g.basisUnits[i], 2) + " W"
                      : "Нет новых покупок",
                  ],
                  [
                    "Ваш оборот с обновления",
                    money(g.volume[i], 4) + " " + coins[i][0],
                  ],
                  [
                    "Доля в портфеле",
                    money(
                      ((g.holdings[i] * p) / (portfolioValue(g) || 1)) * 100,
                      1,
                    ) + "%",
                  ],
                  [
                    "Изменение за сутки",
                    money(
                      (p / quote(i, Math.floor(g.min / 5) - 288) - 1) * 100,
                      2,
                    ) + "%",
                  ],
                ]}
              />
            </details>
            <hr />
            <Seg items={["Купить", "Продать"]} value={side} set={setSide} />
            <div className="lineitem">
              <span>Доступно</span>
              <b>
                {side
                  ? money(g.holdings[i], 4) + " " + coins[i][0]
                  : money(g.cash, 2) + " W"}
              </b>
            </div>
            <label>
              Количество {coins[i][0]}
              <input
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </label>
            <div className="lineitem">
              <span>Сумма сделки</span>
              <b>{money(Number.isFinite(qty) ? qty * p : 0, 2)} W</b>
            </div>
            <button
              className="primary full"
              onClick={() => act(side ? "sell" : "buy", i, qty)}
            >
              {side ? "Продать" : "Купить"} {coins[i][0]}
            </button>
          </section>
        </div>
      )}
      {history && (
        <Sheet title="История операций" close={() => setHistory(false)}>
          <History g={g} />
        </Sheet>
      )}
    </>
  );
}
export function World({ go }: Pick<Props, "go">) {
  const descriptions = [
    "Соберите ферму и добывайте Vertex.",
    "Покупайте помещения и находите арендаторов.",
    "Откройте производство и продавайте продукцию.",
    "Закупайте сырьё и заключайте контракты с NPC.",
  ];
  return (
    <>
      <div className="eyebrow">
        <Globe2 size={14} /> ИГРОВАЯ ЭКОНОМИКА
      </div>
      <h1>Мир</h1>
      <div className="asset-grid">
        {[
          ...sectors.map((s, i) => ({
            id: s.id,
            name: s.name,
            art: ["farm", "business-center", "factory", "components"][i],
            description: descriptions[i],
          })),
          {
            id: "regions",
            name: "Карта регионов",
            art: "land",
            description: "Земля, тарифы и транспортная сеть.",
          },
          {
            id: "orders",
            name: "Контракты",
            art: "warehouse",
            description: "Заказы, тендеры и история поставок.",
          },
          {
            id: "science",
            name: "Наука и патенты",
            art: "server",
            description: "Исследования, технологии и лицензии.",
          },
        ].map((s) => (
          <button
            className="asset-card"
            key={s.id}
            onClick={() => go("world/" + s.id)}
          >
            <ItemImage name={s.art} />
            <h2>{s.name}</h2>
            <p>{s.description}</p>
          </button>
        ))}
      </div>
    </>
  );
}
