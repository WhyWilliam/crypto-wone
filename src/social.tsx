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
  UserRound,
  UsersRound,
} from "lucide-react";
import { coins, dayTime, firms, money, people, realty, rigs } from "./catalog";
import { capital } from "./engine";
import { Heading, History, Seg, Sheet, type Props } from "./ui";
import { useGame } from "./state";
export function Community({ g, act }: Props) {
  const [tab, setTab] = useState(0),
    [who, setWho] = useState<number | null>(null),
    [name, setName] = useState("");
  const ranking = [
    ...people.map((p, i) => ({ name: p.name, v: p.worth, i })),
    { name: "Вы", v: capital(g), i: -1 },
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
          <Heading title={["Рейтинг капитала", "Друзья", "Корпорации"][tab]} />
          {tab < 2 ? (
            <>
              {ranking
                .filter((r) => tab === 0 || g.friends.includes(r.i))
                .map((r, k) => (
                  <div key={r.i} className="lineitem">
                    <span className="inline">
                      <span className="rank">{tab === 0 ? k + 1 : "·"}</span>
                      {r.i === -1 ? (
                        <b>Вы</b>
                      ) : (
                        <button className="textbtn" onClick={() => setWho(r.i)}>
                          {r.name}
                        </button>
                      )}
                    </span>
                    <b>{money(r.v)} W</b>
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
                <h3>{g.corp} · ваша корпорация</h3>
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
          <p>Тестовый профиль NPC</p>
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
export function Profile({ g, act, settings }: { settings: boolean } & Props) {
  const [tab, setTab] = useState(settings ? 2 : 0),
    [modal, setModal] = useState("");
  const level = Math.floor(g.xp / 100) + 1,
    reputation =
      Math.floor(g.count / 3) + g.friends.length * 2 + (g.partnership ? 10 : 0);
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
    ["Сырьё", money(g.resources, 2) + " ед."],
  ];
  return (
    <>
      <div className="eyebrow">
        <span className="rule" /> ЛИЧНЫЙ КАБИНЕТ
      </div>
      <h1>Профиль</h1>
      <div className="profiletop panel">
        <span className="avatar">
          <UserRound size={30} />
        </span>
        <div>
          <h2>Управляющий</h2>
          <p>
            Уровень {level} · {g.xp} XP · Репутация {reputation}
          </p>
          <progress max="100" value={g.xp % 100} />
        </div>
      </div>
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
              ["Изменение капитала", money(capital(g) - 100000, 2) + " W"],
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
          <h3>Скорость времени</h3>
          <p>
            При скорости ×1 одна реальная секунда равна игровой минуте.
            Симуляция работает, пока приложение открыто.
          </p>
          <Seg
            items={["×1", "×5", "×30"]}
            value={[1, 5, 30].indexOf(g.speed)}
            set={(i) => act("speed", 0, [1, 5, 30][i])}
          />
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
      {modal && (
        <Sheet title={modal} close={() => setModal("")}>
          {modal === "История операций" ? (
            <History g={g} />
          ) : (
            <>
              <p>
                Все покупки, предприятия и история на этом устройстве будут
                удалены. Вы начнёте с 100 000 W.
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
