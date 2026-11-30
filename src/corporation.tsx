import { useState } from "react";
import { dayTime, firms, people, money, realty, rigs } from "./catalog";
import { goods, orders, professionNames } from "./district";
import { Field, Metrics } from "./controls";
import { Box, Hexagon, Landmark, Orbit } from "lucide-react";
import type { Props } from "./ui";
import { Chart } from "./visuals";
const emblems = [Landmark, Hexagon, Orbit, Box];
const projects = [
  "Дата-центр",
  "Промышленный комплекс",
  "Энергетический центр",
];
export function Corporation({ g, act }: Pick<Props, "g" | "act">) {
  const [sum, setSum] = useState("500"),
    [selected, setSelected] = useState(g.firms[0]?.id ?? 0);
  const Emblem = emblems[g.corpLogo] ?? Landmark,
    firm = g.firms.find((f) => f.id === g.corpFirm),
    room = g.rooms.find((r) => r.id === g.corpRoom);
  return (
    <>
      <div className="splitrow">
        <h3>
          <Emblem size={17} /> {g.corp}
        </h3>
        <small>Вы · основатель</small>
      </div>
      <div className="actions">
        {emblems.map((Icon, i) => (
          <button
            key={i}
            className="outline"
            aria-pressed={i === g.corpLogo}
            aria-label={"Эмблема " + (i + 1)}
            onClick={() => act("corpBadge", i)}
          >
            <Icon size={15} />
          </button>
        ))}
      </div>
      <Metrics
        rows={[
          ["Казна", money(g.treasury) + " W"],
          ["Участники", 1 + g.members.length],
          ["Доли участия", g.participation + " ед."],
          ["Деловая репутация", g.projects.length * 20 + (g.corpOrder ? 3 : 0)],
        ]}
      />
      <details className="fold">
        <summary>Казна, должности и имущество</summary>
        <Field title="Взнос в казну, W">
          <input
            value={sum}
            type="number"
            onChange={(e) => setSum(e.target.value)}
          />
        </Field>
        <button className="outline" onClick={() => act("corpFund", 0, +sum)}>
          Внести в казну
        </button>
        <h3>Участники и полномочия</h3>
        <p>
          Основатель назначает роли. Снабженец исполняет коллективный заказ,
          директор участвует в финансировании производства.
        </p>
        {g.friends
          .filter((i) => !g.members.includes(i))
          .map((i) => (
            <button
              key={i}
              className="outline"
              onClick={() => act("invite", i)}
            >
              Пригласить · {people[i].name}
            </button>
          ))}
        {!g.friends.length && <p>Добавьте NPC в друзья из рейтинга.</p>}
        {g.members.map((i) => (
          <Field key={i} title={people[i].name + " · NPC"}>
            <select
              value={g.corpRoles[i]}
              onChange={(e) => act("role", i, 1, e.target.value)}
            >
              {["Участник", "Снабженец", "Директор"].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </Field>
        ))}
        <h3>Совместное предприятие</h3>
        {firm ? (
          <>
            <p>
              {firm.name} · на складе {money(firm.stock, 1)} ед.
            </p>
            <button className="outline" onClick={() => act("corpTransfer")}>
              Передать 100 W из казны в кассу
            </button>
            <button
              className="outline"
              disabled={g.corpOrder}
              onClick={() => act("collectiveOrder")}
            >
              {g.corpOrder
                ? "Коллективный заказ выполнен"
                : "Поставить 5 ед. продукции · 250 W"}
            </button>
          </>
        ) : (
          <>
            <Field title="Компания">
              <select
                value={selected}
                onChange={(e) => setSelected(+e.target.value)}
              >
                <option value={0}>Выбрать предприятие</option>
                {g.firms.map((f) => (
                  <option value={f.id} key={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            </Field>
            <button
              className="outline"
              onClick={() => act("poolFirm", selected)}
            >
              Передать в совместное управление
            </button>
          </>
        )}
        {room && (
          <p>
            Корпоративный объект · {realty[room.kind][0]} №{room.id}
          </p>
        )}
      </details>
      <details className="fold">
        <summary>Коллективный проект · {projects[g.projectKind]}</summary>
        <p>
          Сначала участники голосуют, затем корпорация передаёт материалы со
          склада и оплачивает бригаду из казны. Каждая поставка учитывается
          одной бесплатной долей участия.
        </p>
        {!g.votes.length ? (
          <div className="actions">
            <button className="outline" onClick={() => act("vote", 0, 1)}>
              Голосовать за
            </button>
            <button className="outline" onClick={() => act("vote", 0, 0)}>
              Голосовать против
            </button>
          </div>
        ) : (
          <p>
            За · {g.votes.length} из {g.members.length + 1}. Председатель и NPC
            имеют по одному голосу.
          </p>
        )}
        <progress max={23} value={g.contribution.reduce((a, b) => a + b, 0)} />
        {[
          "Строймодули",
          "Модули GPU",
          "Логистика",
          "Энергоблоки",
          "Бригада",
        ].map((s, i) => (
          <div className="lineitem" key={s}>
            <span>
              {s}
              <small>
                {g.contribution[i]} / {[6, 3, 4, 8, 2][i]}
              </small>
            </span>
            <button
              className="outline"
              disabled={
                g.projectDone || g.contribution[i] >= [6, 3, 4, 8, 2][i]
              }
              onClick={() => act("project", i)}
            >
              {i === 4 ? "Оплатить · 100 W" : "Передать 1 ед."}
            </button>
          </div>
        ))}
        {g.projectDone &&
          projects.map(
            (p, i) =>
              !g.projects.includes(i) && (
                <button
                  key={p}
                  className="outline"
                  onClick={() => act("newProject", i)}
                >
                  {p}
                </button>
              ),
          )}
      </details>
    </>
  );
}
export function Careers({ g, go }: Pick<Props, "g" | "go">) {
  const [capitalOpen, setCapitalOpen] = useState(false);
  return (
    <>
      <details className="panel fold">
        <summary>Профессии и коллекции</summary>
        {professionNames.map((n, i) => (
          <div className="lineitem" key={n}>
            <span>{n}</span>
            <b>
              {g.professions[i]} действий · ур.{" "}
              {1 + Math.floor(g.professions[i] / 5)}
            </b>
          </div>
        ))}
        <Metrics
          rows={[
            [
              "Модели оборудования",
              new Set(g.rigs.map((r) => r.kind)).size + " / " + rigs.length,
            ],
            [
              "Виды недвижимости",
              new Set(g.rooms.map((r) => r.kind)).size + " / " + realty.length,
            ],
            [
              "Специализации",
              new Set(g.firms.map((f) => f.kind)).size + " / " + firms.length,
            ],
            ["Патенты", g.tech.length + " / 7"],
          ]}
        />
      </details>
      <details
        className="panel fold"
        onToggle={(event) => setCapitalOpen(event.currentTarget.open)}
      >
        <summary>Капитал и история развития</summary>
        {capitalOpen && <Chart kind="equity" interval={1440} g={g} />}
        {g.history.slice(0, 10).map((h, i) => (
          <div key={i} className="lineitem">
            <span>{h.label}</span>
            <small>{dayTime(h.t)}</small>
          </div>
        ))}
      </details>
      <details className="panel fold">
        <summary>Договоры и предприятия</summary>
        {g.firms.map((f) => (
          <button
            key={f.id}
            className="lineitem wide"
            onClick={() => go("world/firms/" + f.id)}
          >
            {f.name}
            <small>Уровень {f.level}</small>
          </button>
        ))}
        {g.orders.map((o) => (
          <div key={o.id} className="lineitem">
            <span>{orders[o.kind].name}</span>
            <small>
              {o.status === "done"
                ? "Выполнен"
                : o.status === "active"
                  ? "Активен"
                  : "Истёк"}
            </small>
          </div>
        ))}
        {!g.orders.length && !g.firms.length && (
          <p>Здесь появятся ваши предприятия и контракты.</p>
        )}
      </details>
    </>
  );
}
