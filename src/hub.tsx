import { useState } from "react";
import {
  ArrowUpRight,
  Award,
  BarChart3,
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  ChartCandlestick,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Factory,
  FlaskConical,
  Layers3,
  ListChecks,
  Map,
  MapPin,
  Search,
  ShoppingBag,
  TrendingUp,
  Trophy,
  UsersRound,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { dayTime, events, money, people } from "./catalog";
import { regions } from "./district";
import { capital, eventId, hourly } from "./engine";
import { useTelegramIdentity } from "./identity";
import { News } from "./overview";
import { usePlayer } from "./profileEditor";
import { type Props } from "./ui";

type Destination = [string, string, string, LucideIcon, string];
const groups: [string, Destination[]][] = [
  [
    "Экономика",
    [
      [
        "world/market",
        "Маркетплейс",
        "Товары, сырьё и оборудование",
        ShoppingBag,
        "blue",
      ],
      [
        "exchange",
        "Игровая биржа",
        "Монеты и акции компаний",
        ChartCandlestick,
        "mint",
      ],
      ["jobs", "Работа", "Смены у работодателей", UsersRound, "sand"],
      ["earn", "Тапалка", "Производственный модуль и улучшения", Zap, "violet"],
      [
        "analytics",
        "Обзор рынка",
        "Графики и быстрые действия",
        BarChart3,
        "blue",
      ],
    ],
  ],
  [
    "Предприятия и мир",
    [
      [
        "business",
        "Мой бизнес",
        "Создание и управление компаниями",
        BriefcaseBusiness,
        "violet",
      ],
      ["world/mining", "Майнинг", "Оборудование и фермы", Cpu, "blue"],
      [
        "world/realty",
        "Недвижимость",
        "Участки и помещения",
        Building2,
        "sand",
      ],
      ["world/regions", "Карта регионов", "Тарифы и площадки", Map, "mint"],
      ["world/orders", "Контракты", "Заказы и поставки", ListChecks, "blue"],
      [
        "world/science",
        "Наука и патенты",
        "Исследования и технологии",
        FlaskConical,
        "violet",
      ],
    ],
  ],
  [
    "Сообщество",
    [
      ["community", "Рейтинг игроков", "Капитал и репутация", Trophy, "sand"],
      [
        "community/friends",
        "Сообщество",
        "Друзья и знакомства",
        UsersRound,
        "blue",
      ],
      [
        "community/corp",
        "Корпорации",
        "Объединения и проекты",
        Factory,
        "mint",
      ],
      [
        "calendar",
        "События",
        "Игровой календарь и новости",
        CalendarDays,
        "violet",
      ],
      ["profile/awards", "Достижения", "Награды игрока", Award, "sand"],
    ],
  ],
];
export function IconTile({
  icon: Icon,
  tone = "",
}: {
  icon: LucideIcon;
  tone?: string;
}) {
  return (
    <span aria-hidden="true" className={"icon-tile " + tone}>
      <Icon size={22} strokeWidth={1.65} />
    </span>
  );
}
export function Catalog({ go }: { go: Props["go"] }) {
  const [query, setQuery] = useState(
    () => sessionStorage.getItem("wone-catalog-query") || "",
  );
  const matches = groups
    .map(([group, items]) => ({
      group,
      items: items.filter((i) =>
        (group + " " + i[1] + " " + i[2])
          .toLocaleLowerCase()
          .includes(query.trim().toLocaleLowerCase()),
      ),
    }))
    .filter((g) => g.items.length);
  return (
    <div className="narrow-screen">
      <h1>Каталог</h1>
      <label className="section-search">
        <Search size={20} />
        <input
          aria-label="Поиск по разделам"
          type="search"
          value={query}
          placeholder="Поиск по разделам"
          onChange={(e) => {
            setQuery(e.target.value);
            sessionStorage.setItem("wone-catalog-query", e.target.value);
          }}
        />
      </label>
      {matches.map(({ group, items }) => (
        <section className="directory" key={group}>
          <h2>{group}</h2>
          <div className="list-group">
            {items.map(([path, name, sub, Icon, tone]) => (
              <button key={path} className="hub-row" onClick={() => go(path)}>
                <IconTile icon={Icon} tone={tone} />
                <span>
                  <b>{name}</b>
                  <small>{sub}</small>
                </span>
                <ChevronRight size={17} />
              </button>
            ))}
          </div>
        </section>
      ))}
      {!matches.length && (
        <div className="empty">
          <h2>Разделов не найдено</h2>
          <button
            className="textbtn"
            onClick={() => {
              setQuery("");
              sessionStorage.removeItem("wone-catalog-query");
            }}
          >
            Очистить поиск
          </button>
        </div>
      )}
    </div>
  );
}
export function Jobs({ g, act }: Props) {
  return (
    <div className="narrow-screen">
      <h1>Работа</h1>
      <div className="list-group">
        {people.map((p, i) => (
          <div className="hub-row" key={p.name}>
            <IconTile icon={UsersRound} tone="sand" />
            <span>
              <b>{p.name}</b>
              <small>{p.role}</small>
            </span>
            <button
              className="outline"
              disabled={g.min - g.lastJob < 240}
              onClick={() => act("work", i)}
            >
              Смена · 85 W
            </button>
          </div>
        ))}
      </div>
      {g.min - g.lastJob < 240 && (
        <p>Следующая смена доступна в {dayTime(g.lastJob + 240)}.</p>
      )}
    </div>
  );
}
export function Calendar({ g }: Props) {
  const today = Math.floor(g.min / 1440);
  const [offset, setOffset] = useState(0),
    [news, setNews] = useState(false);
  const day = Math.max(0, today + offset);
  return (
    <div className="narrow-screen">
      <h1>Игровой календарь</h1>
      <div className="calendar-head">
        <button
          className="round-control"
          aria-label="Предыдущий день"
          disabled={!day}
          onClick={() => setOffset(offset - 1)}
        >
          <ChevronLeft />
        </button>
        <b>День {day + 1}</b>
        <button
          className="round-control"
          aria-label="Следующий день"
          onClick={() => setOffset(offset + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      <div className="list-group">
        {Array.from({ length: 6 }, (_, i) => {
          const slot = day * 6 + i,
            e = events[slot % events.length];
          return (
            <div className="hub-row" key={i}>
              <span className="time-chip">
                {String(i * 4).padStart(2, "0")}:00
              </span>
              <span>
                <b>{e[0]}</b>
                <small>{e[1]}</small>
              </span>
              {Math.floor(g.min / 240) === slot && (
                <Check size={17} aria-label="Сейчас" />
              )}
            </div>
          );
        })}
      </div>
      <button className="outline" onClick={() => setNews(true)}>
        Лента событий
      </button>
      {news && <News g={g} close={() => setNews(false)} />}
    </div>
  );
}
export function Dashboard({ g, go }: Props) {
  const identity = useTelegramIdentity();
  const name = usePlayer((s) => s.card.name) || identity.firstName;
  const event = events[eventId(g)],
    rates = hourly(g);
  const val = (v: number) => (g.cashHidden ? "••••" : money(v));
  return (
    <div className="overview-page">
      <section className="overview-hero scene">
        <div className="welcome-copy">
          <div className="hero-kicker">
            <span />
            Экономический симулятор
          </div>
          <h1>{name ? "Привет, " + name : "Добро пожаловать"}</h1>
          <p>
            Развивай бизнес, исследуй мир
            <br />и строй свою экономику.
          </p>
        </div>
        <button className="region-chip" onClick={() => go("world/regions")}>
          <MapPin size={14} />
          {regions[g.region].name}
        </button>
        <div className="hero-stats">
          <div>
            <Layers3 />
            <span>
              <small>Общий капитал</small>
              <b>
                {val(capital(g))} <em>W</em>
              </b>
            </span>
          </div>
          <div>
            <BarChart3 />
            <span>
              <small>Доход в час</small>
              <b>
                {val(rates.reduce((a, b) => a + b, 0))} <em>W/ч</em>
              </b>
            </span>
          </div>
        </div>
      </section>
      <div className="overview-columns">
        <section>
          <div className="block-heading">
            <h2>Управление</h2>
          </div>
          <div className="action-grid">
            <button className="business-action" onClick={() => go("business")}>
              <IconTile icon={BriefcaseBusiness} tone="violet" />
              <span>
                <b>Мой бизнес</b>
                <small>Предприятия и развитие</small>
              </span>
              <ChevronRight size={19} />
            </button>
            {(
              [
                [UsersRound, "Работа", "Смены и заработок", "jobs", "sand"],
                [
                  ShoppingBag,
                  "Маркетплейс",
                  "Товары и ресурсы",
                  "world/market",
                  "blue",
                ],
              ] as const
            ).map(([Icon, title, sub, id, tone]) => (
              <button key={id} onClick={() => go(id)}>
                <IconTile icon={Icon} tone={tone} />
                <ArrowUpRight size={15} />
                <span>
                  <b>{title}</b>
                  <small>{sub}</small>
                </span>
              </button>
            ))}
          </div>
        </section>
        <section>
          <div className="block-heading">
            <h2>События мира</h2>
            <button className="subtle-link" onClick={() => go("calendar")}>
              Все события <ChevronRight size={14} />
            </button>
          </div>
          <button className="event-card" onClick={() => go("calendar")}>
            <span className="event-meta">
              <i />
              Сейчас · {event[2]}
            </span>
            <b>{event[0]}</b>
            <small>{event[1]}</small>
            <TrendingUp className="event-glyph" size={40} strokeWidth={1.2} />
          </button>
          <button className="day-row" onClick={() => go("calendar")}>
            <IconTile icon={CalendarDays} />
            <span>
              <small>Игровой календарь</small>
              <b>{dayTime(g.min)}</b>
            </span>
            <ChevronRight size={17} />
          </button>
        </section>
      </div>
    </div>
  );
}
