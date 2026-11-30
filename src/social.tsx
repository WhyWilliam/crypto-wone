import { startingCash } from "./catalog";
import { PlayerAvatar, useTelegramIdentity } from "./identity";
import { Empire } from "./overview";
import { Careers, Corporation } from "./corporation";
import { professionNames, goods } from "./district";
import { Field, Metrics } from "./controls";
import { useState } from "react";
import {
  Award,
  BriefcaseBusiness,
  Check,
  Clock3,
  Handshake,
  Medal,
  MessageCircle,
  Settings2,
  UsersRound,
} from "lucide-react";
import { coins, dayTime, firms, money, people, realty, rigs } from "./catalog";
import { capital } from "./engine";
import { Heading, History, Seg, Sheet, type Props } from "./ui";
import { useGame } from "./state";
export function Community({ g, act, go }: Props) {
  const [tab, setTab] = useState(0),
    [who, setWho] = useState<number | null>(null),
    [name, setName] = useState(""),
    [metric, setMetric] = useState(0),
    [profession, setProfession] = useState(0);
  const companies = [
      "Север Эстейт",
      "Орлов Техника",
      "Бюро ресурсов",
      "Порт Логистик",
    ],
    regions = [
      "Северная гряда",
      "Индустриальный пояс",
      "Торговая бухта",
      "Торговая бухта",
    ];
  const jobs = [
    "Офис, земля и площадки",
    "GPU, серверы и комплектующие",
    "Сырьё и строймодули",
    "Склад и поставки",
  ];
  const npcScores = people.map((p, i) => [
    p.worth - p.budget + g.budgets[i],
    (i + 1) * 8 + g.npcOutput[i],
    12 + i * 3 + g.npcHistory[i].length,
    [8, 14, 6, 12][i] + (profession === i ? 10 : 0),
  ]);
  const me = [
    capital(g),
    g.firms.reduce((n, f) => n + f.produced, 0),
    g.rep + Math.floor(g.count / 3),
    g.professions[profession],
  ];
  const ranking =
    metric < 4
      ? [
          ...people.map((p, i) => ({
            name: p.name,
            v: npcScores[i][metric],
            i,
          })),
          { name: "Вы", v: me[metric], i: -1 },
        ].sort((a, b) => b.v - a.v)
      : metric === 4
        ? [
            ...g.firms.map((f) => ({
              name: f.name,
              v: f.earned - f.spent,
              i: -1,
            })),
            ...people.map((_, i) => ({
              name: companies[i] + " · NPC",
              v: g.budgets[i] * 0.04,
              i,
            })),
          ].sort((a, b) => b.v - a.v)
        : [
            { name: "Портовый союз · NPC", v: 18, i: 3 },
            ...(g.corp
              ? [
                  {
                    name: g.corp,
                    v: g.projects.length * 20 + (g.corpOrder ? 3 : 0),
                    i: -1,
                  },
                ]
              : []),
          ].sort((a, b) => b.v - a.v);
  return (
    <>
      <div className="eyebrow">
        <span className="rule" /> ТЕСТОВЫЕ ПРОФИЛИ NPC
      </div>
      <h1>Сообщество</h1>
      <Seg
        items={["Рейтинг", "Друзья", "Объединения"]}
        value={tab}
        set={setTab}
      />
      <div className="dashboard">
        <section className="panel">
          <Heading title={["Рейтинги", "Друзья", "Корпорации"][tab]} />
          {tab === 0 && (
            <>
              <Field title="Показатель">
                <select
                  value={metric}
                  onChange={(e) => setMetric(+e.target.value)}
                >
                  {[
                    "Капитал",
                    "Производство",
                    "Репутация",
                    "Профессия",
                    "Предприятия · прибыль",
                    "Корпорации · репутация",
                  ].map((n, i) => (
                    <option key={n} value={i}>
                      {n}
                    </option>
                  ))}
                </select>
              </Field>
              {metric === 3 && (
                <Field title="Профессия">
                  <select
                    value={profession}
                    onChange={(e) => setProfession(+e.target.value)}
                  >
                    {professionNames.map((n, i) => (
                      <option key={n} value={i}>
                        {n}
                      </option>
                    ))}
                  </select>
                </Field>
              )}
            </>
          )}
          {tab < 2 ? (
            <>
              {(tab === 1
                ? people.map((p, i) => ({ name: p.name, v: p.worth, i }))
                : ranking
              )
                .filter((r) => tab === 0 || g.friends.includes(r.i))
                .map((r, k) => (
                  <div key={r.i} className="lineitem">
                    <span className="inline">
                      <span className="rank">{tab === 0 ? k + 1 : "·"}</span>
                      {r.i === -1 ? (
                        <b>{r.name}</b>
                      ) : (
                        <button className="textbtn" onClick={() => setWho(r.i)}>
                          {r.name}
                        </button>
                      )}
                    </span>
                    <b>
                      {money(r.v)}{" "}
                      {tab === 1 || metric === 0 || metric === 4
                        ? "W"
                        : metric === 1
                          ? "ед."
                          : "очк."}
                    </b>
                  </div>
                ))}
              {tab === 1 && !g.friends.length && (
                <p>Откройте профиль в рейтинге и добавьте первого друга.</p>
              )}
            </>
          ) : (
            <>
              <p>Для основания корпорации нужен собственный офис и 1 000 W.</p>
              {g.corp ? (
                <Corporation {...{ g, act }} />
              ) : (
                <>
                  <label>
                    Название
                    <input
                      maxLength={32}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Название корпорации"
                    />
                  </label>
                  <button
                    className="primary"
                    onClick={() => act("corp", 0, 1, name)}
                  >
                    Основать · 1 000 W
                  </button>
                </>
              )}
              <hr />
              <h3>Telegram-сообщества</h3>
              <p>Демо-группы внутри игры.</p>
              {["Клуб управляющих", "Гильдия инженеров"].map((n, i) => (
                <div key={n} className="lineitem">
                  <span>{n}</span>
                  <button className="outline" onClick={() => act("group", i)}>
                    {g.groups.includes(i) ? "Выйти" : "Вступить"}
                  </button>
                </div>
              ))}
            </>
          )}
        </section>
        <section className="panel">
          <span className="largeicon">
            <Handshake />
          </span>
          <h2>Совместное предприятие</h2>
          <p>
            Марк Лин предлагает расширить выпуск ваших предприятий на 15%. Для
            участия нужно хотя бы одно предприятие.
          </p>
          <button
            className="outline"
            disabled={g.partnership}
            onClick={() => act("partner")}
          >
            {g.partnership ? "Партнёрство действует" : "Внести 1 000 W"}
          </button>
        </section>
      </div>
      {who !== null && (
        <Sheet title={people[who].name} close={() => setWho(null)}>
          <div className="avatar">{people[who].initials}</div>
          <h3>{people[who].role}</h3>
          <p>Тестовый профиль NPC · {regions[who]}</p>
          <Metrics
            rows={[
              ["Компания", companies[who]],
              ["Имущество и спрос", jobs[who]],
              ["Репутация", npcScores[who][2]],
              ["Внешние заказы", "До 12% бюджета каждые 4 ч"],
            ]}
          />
          <p>
            Товарные запасы:{" "}
            {g.npcAssets[who]
              .map((v, i) => (v > 0 ? goods[i] + " × " + money(v, 1) : ""))
              .filter(Boolean)
              .join(", ") || "нет поступлений"}
            .
          </p>
          <details className="fold">
            <summary>История взаимодействий</summary>
            {g.npcHistory[who].length ? (
              g.npcHistory[who].map((n, i) => <p key={i}>{n}</p>)
            ) : (
              <p>Совместных сделок пока нет.</p>
            )}
          </details>
          <div className="actions">
            <button
              className="outline"
              onClick={() => act("work", who)}
              disabled={g.min - g.lastJob < 240}
            >
              Отработать смену · 85 W
            </button>
            <button
              className="outline"
              onClick={() =>
                go(
                  who === 0
                    ? "world/realty"
                    : who === 1
                      ? "world/mining"
                      : who === 2
                        ? "world/market"
                        : "world/orders",
                )
              }
            >
              Торговые предложения
            </button>
          </div>
          <div className="lineitem">
            <span>Бюджет сделок</span>
            <b>{money(g.budgets[who])} W</b>
          </div>
          <button className="primary full" onClick={() => act("friend", who)}>
            {g.friends.includes(who)
              ? "Удалить из друзей"
              : "Добавить в друзья"}
          </button>
        </Sheet>
      )}
    </>
  );
}
export function Profile({
  g,
  act,
  go,
  settings,
}: { settings: boolean } & Props) {
  const identity = useTelegramIdentity();
  const [tab, setTab] = useState(settings ? 2 : 0),
    [modal, setModal] = useState("");
  const level = Math.floor(g.xp / 100) + 1,
    reputation =
      g.rep +
      Math.floor(g.count / 3) +
      g.friends.length * 2 +
      (g.partnership ? 10 : 0);
  const inventory = [
    ...g.holdings.flatMap((q, i) =>
      q > 0 ? [[coins[i][1], money(q, 4) + " " + coins[i][0]]] : [],
    ),
    ...g.rooms.map((r) => [realty[r.kind][0], "Ур. " + r.level]),
    ...g.rigs.map((r) => [
      rigs[r.kind][0],
      r.room === null ? "На складе" : "На ферме",
    ]),
    ...g.firms.map((f) => [firms[f.kind][0], money(f.stock, 2) + " ед."]),
    ...g.goods.flatMap((q, i) =>
      q > 0 ? [[goods[i], money(q, 2) + " ед."]] : [],
    ),
    ...g.shares.flatMap((q, i) => (q > 0 ? [[firms[i][0], q + " акций"]] : [])),
    ["Сырьё", money(g.resources, 2) + " ед."],
  ];
  return (
    <>
      <div className="eyebrow">
        <span className="rule" /> ЛИЧНЫЙ КАБИНЕТ
      </div>
      <h1>Профиль</h1>
      <section className="player-card" aria-label="Карточка игрока">
        <div className="player-card-identity">
          <PlayerAvatar identity={identity} />
          <div className="player-card-names">
            <h2>{identity.name}</h2>
            {identity.username && <p>@{identity.username}</p>}
          </div>
          <span className="player-title">
            {level < 3
              ? "Управляющий"
              : level < 6
                ? "Предприниматель"
                : "Промышленный магнат"}
          </span>
        </div>
        <div className="player-metrics">
          <div>
            <small>Уровень</small>
            <b>{level}</b>
          </div>
          <div>
            <small>Опыт</small>
            <b>{money(g.xp)} XP</b>
          </div>
          <div>
            <small>Репутация</small>
            <b>{money(reputation)}</b>
          </div>
        </div>
        <progress
          aria-label="Прогресс до следующего уровня"
          max={100}
          value={g.xp % 100}
        />
      </section>
      <Seg
        items={["Статистика", "Инвентарь", "Настройки"]}
        value={tab}
        set={setTab}
      />
      {tab === 0 ? (
        <div className="dashboard">
          <div className="panel">
            <Heading title="Статистика" />
            {[
              ["Капитал", money(capital(g)) + " W"],
              [
                "Изменение капитала",
                money(capital(g) - g.initialCapital, 2) + " W",
              ],
              ["Биржевые сделки", g.trades],
              ["Игровое время", dayTime(g.min)],
              ["Доход предприятий", money(g.income[0], 2) + " W"],
              ["Доход майнинга", money(g.income[1], 2) + " W"],
              ["Доход недвижимости", money(g.income[2], 2) + " W"],
            ].map(([k, v]) => (
              <div className="lineitem" key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
            <button
              className="outline"
              onClick={() => setModal("История операций")}
            >
              История операций
            </button>
          </div>
          <div className="panel">
            <Heading title="Достижения" />
            {[
              ["Первая сделка", g.badges.includes("trade")],
              ["Владелец земли", g.badges.includes("land")],
              ["Первая ферма", g.badges.includes("farm")],
              ["Промышленник", g.badges.includes("factory")],
              ["Основатель", g.badges.includes("founder")],
            ].map(([n, on]) => (
              <div className="lineitem" key={String(n)}>
                <span className="inline">
                  <Award size={17} />
                  {n}
                </span>
                <small>{on ? "Получено" : "Закрыто"}</small>
              </div>
            ))}
          </div>
        </div>
      ) : tab === 1 ? (
        <div className="panel">
          <Heading title="Инвентарь" />
          {inventory.map(([n, v], i) => (
            <div key={i} className="lineitem">
              <span>{n}</span>
              <b>{v}</b>
            </div>
          ))}
        </div>
      ) : (
        <div className="panel">
          <Heading title="Настройки симуляции" />
          <div className="lineitem">
            <span>
              Падающий снег<small>Управляет анимацией снега в игре</small>
            </span>
            <button
              type="button"
              className="outline"
              role="switch"
              aria-label="Падающий снег"
              aria-checked={g.snow}
              onClick={() => act("snow")}
            >
              {g.snow ? "Включён" : "Выключен"}
            </button>
          </div>
          <div className="lineitem">
            <span>Уведомления</span>
            <button
              className="outline"
              role="switch"
              aria-label="Уведомления"
              aria-checked={g.notices}
              onClick={() => act("notices")}
            >
              {g.notices ? "Включены" : "Выключены"}
            </button>
          </div>
          <div className="lineitem">
            <span>Иней на кнопках</span>
            <button
              className="outline"
              role="switch"
              aria-label="Иней на кнопках"
              aria-checked={g.frost}
              onClick={() => act("frost")}
            >
              {g.frost ? "Включён" : "Выключен"}
            </button>
          </div>
          <p>
            Одна реальная секунда равна одной игровой минуте, пока игра открыта.
          </p>
          <div className="lineitem">
            <span>Виброотклик Telegram</span>
            <button className="outline" onClick={() => act("haptic")}>
              {g.haptic ? "Включён" : "Выключен"}
            </button>
          </div>
          <h3>Прогресс на этом устройстве</h3>
          <button
            className="outline"
            onClick={() => setModal("Сбросить прогресс?")}
          >
            Сбросить прогресс
          </button>
        </div>
      )}
      {tab === 0 && (
        <>
          <Empire g={g} go={go} />
          <Careers g={g} go={go} />
        </>
      )}
      <div className="panel fold">
        <button className="outline full" onClick={() => setModal("Как играть")}>
          Инструкция по игре
        </button>
      </div>
      {modal && (
        <Sheet title={modal} close={() => setModal("")}>
          {modal === "История операций" ? (
            <History g={g} />
          ) : modal === "Как играть" ? (
            <ol
              className="lineitem"
              style={{
                display: "block",
                paddingInlineStart: "1.5rem",
                lineHeight: 1.7,
              }}
            >
              <li>
                Начни с 5 000 игровых W. Если хочешь сохранить запас, заработай
                ещё немного во вкладке «Заработок» или возьми смену у NPC.
              </li>
              <li>
                Первая компания — сервисная мастерская за 4 200 W. Помещение
                покупать не нужно. Купи сырьё на рынке, открой предприятие и
                следи за запасом и кассой.
              </li>
              <li>
                Продай продукцию Марку вручную или включи автосбыт в карточке
                бизнеса. Автосбыт работает раз в игровой час, берёт 12% и
                ограничен бюджетом покупателя. Выручка поступает в кассу
                предприятия.
              </li>
              <li>
                Выполняй заказы для репутации, улучшай компанию и копи на
                собственную площадку. Эти условия откроют крупные промышленные
                проекты.
              </li>
            </ol>
          ) : (
            <>
              <p>
                Все покупки, предприятия и история на этом устройстве будут
                удалены. Вы начнёте с {money(startingCash)} W.
              </p>
              <div className="actions">
                <button className="outline" onClick={() => setModal("")}>
                  Отмена
                </button>
                <button
                  className="primary"
                  onClick={() => {
                    useGame.getState().reset();
                    setModal("");
                  }}
                >
                  Да, начать заново
                </button>
              </div>
            </>
          )}
        </Sheet>
      )}
    </>
  );
}
