import { useState } from "react";
import { useDemo } from "./context";
import { businesses, cash, jobs, products, type ArtName } from "./data";
import { Icon } from "./icons";
import {
  Art,
  Button,
  Empty,
  Ledger,
  Metrics,
  Note,
  Progress,
  Row,
  Section,
  Tabs,
  Title,
} from "./ui";

function Shortcuts() {
  const { go } = useDemo();
  return (
    <div className="shortcuts">
      {(
        [
          ["briefcase", "Работа", "work"],
          ["market", "Рынок", "market"],
          ["box", "Склад", "warehouse"],
        ] as const
      ).map(([icon, text, path]) => (
        <button key={path} onClick={() => go(path)}>
          <Icon name={icon} size={21} />
          <span>{text}</span>
        </button>
      ))}
    </div>
  );
}

export function BusinessCard({
  item,
  buying = false,
}: {
  item: (typeof businesses)[number];
  buying?: boolean;
}) {
  const { go } = useDemo();
  return (
    <button
      className="item-card business-card"
      onClick={() => go(buying ? "open/" + item.id : "company/" + item.id)}
    >
      <Art name={item.art} />
      <div className="item-copy">
        <h3>{item.name}</h3>
        <small>{buying ? item.category : "Работает · ур. " + item.level}</small>
        <div className="card-bottom">
          <b className={buying ? "" : "positive"}>
            {buying ? cash(item.price) : "+" + cash(item.income) + "/ч"}
          </b>
          <Icon name="chevron" size={17} />
        </div>
      </div>
    </button>
  );
}

export function Home() {
  const { go, scenario, openSheet } = useDemo();
  const beginner = scenario === "new";
  return (
    <>
      <Title>Главная</Title>
      <button className="assets-link" onClick={() => openSheet("assets")}>
        Мои активы {cash(beginner ? 5000 : 38420)}
        <Icon name="chevron" size={15} />
      </button>
      {beginner ? (
        <Section title="Твоё первое дело" className="first-task">
          <p className="section-description">Попробуй выполнить заказ.</p>
          <div className="hero-task">
            <Art name="bench" className="wide-art" />
            <div className="hero-task-copy">
              <h2>Собери 10 компонентов</h2>
              <p>$65 за заказ · 5–8 минут · игровая оплата</p>
              <Button onClick={() => go("assembly")}>Начать сборку</Button>
            </div>
          </div>
        </Section>
      ) : (
        <Section
          title="Мои предприятия"
          action={
            <div className="section-actions">
              <button className="text-button" onClick={() => go("business")}>
                Все
              </button>
              <b className="positive">+$680/ч</b>
            </div>
          }
        >
          <div className="item-grid">
            {businesses.slice(0, 2).map((item) => (
              <BusinessCard key={item.id} item={item} />
            ))}
          </div>
        </Section>
      )}
      <Shortcuts />
      {beginner ? (
        <>
          <div className="group compact-section">
            <Row
              image="workshop"
              title="Открыть свою мастерскую"
              detail="Для старта нужно $4 200"
              onClick={() => go("open/workshop")}
            />
          </div>
          <Section title="Игрокам нужны">
            <div className="group">
              <Row
                image="chip"
                title="20 компонентов"
                detail="Atlas Mining"
                end="$1 200"
                onClick={() => go("order/components")}
              />
            </div>
          </Section>
        </>
      ) : (
        <>
          <Section title="Для твоего бизнеса">
            <div className="opportunity">
              <Row
                image="chip"
                title="Заказ на 20 компонентов"
                detail="Atlas Mining"
                end="$1 200"
                onClick={() => go("order/components")}
              />
              <p className="opportunity-hint">Есть нужное производство</p>
              <Button onClick={() => go("order/components")}>
                Посмотреть заказ
              </Button>
            </div>
          </Section>
          <div className="group activity-group">
            <Row
              image="packages"
              title="Поставка прибыла"
              detail="12 деталей на складе"
              onClick={() => go("warehouse")}
            />
            <Row
              icon="chat"
              title="Сообщение от партнёра"
              detail="Обсудить следующий заказ"
              end={<span className="unread" aria-label="Непрочитанное" />}
              onClick={() => go("negotiation")}
            />
          </div>
        </>
      )}
      <button className="day-footer" onClick={() => go("calendar")}>
        День 12 · Центральный район
      </button>
    </>
  );
}

export function Business() {
  const { go, openSheet, scenario } = useDemo();
  const [tab, setTab] = useState(0),
    [category, setCategory] = useState("Все"),
    [sort, setSort] = useState("Доход");
  const available =
    tab === 0 ? businesses.slice(0, scenario === "new" ? 0 : 2) : businesses;
  const shown = available
    .filter((item) => category === "Все" || item.category === category)
    .slice()
    .sort((a, b) =>
      sort === "Дешевле" ? a.price - b.price : b.income - a.income,
    );
  return (
    <>
      <Title>Предприятия</Title>
      <Tabs
        items={["Мои", "Открыть", "Продажа"]}
        value={tab}
        onChange={setTab}
      />
      <div className="filter-row">
        <label>
          <span className="sr-only">Отрасль</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {["Все", "Услуги", "Производство", "Торговля"].map((value) => (
              <option key={value} value={value}>
                {value === "Все" ? "Отрасль: все" : value}
              </option>
            ))}
          </select>
          <Icon name="down" size={15} />
        </label>
        <label>
          <span className="sr-only">Порядок предприятий</span>
          <select
            value={sort}
            onChange={(event) => setSort(event.target.value)}
          >
            <option>Доход</option>
            <option>Дешевле</option>
          </select>
          <Icon name="down" size={15} />
        </label>
      </div>
      {tab === 2 ? (
        <Empty
          title="Компаний на продаже пока нет"
          detail="Здесь будет рынок готового бизнеса."
          action="Посмотреть предприятия"
          onAction={() => setTab(1)}
        />
      ) : !shown.length ? (
        <Empty
          title="Здесь пока нет предприятий"
          detail="Посмотри, сколько стоит открыть первое дело."
          action="Посмотреть варианты"
          onAction={() => {
            setCategory("Все");
            setTab(1);
          }}
        />
      ) : (
        <div className="item-grid">
          {shown.map((item) => (
            <BusinessCard key={item.id} item={item} buying={tab === 1} />
          ))}
        </div>
      )}
      <Button secondary className="spaced" onClick={() => go("open/workshop")}>
        <Icon name="plus" size={19} />
        Открыть предприятие
      </Button>
      <button
        className="text-button centered"
        onClick={() => openSheet("settings")}
      >
        Настроить демонстрацию
      </button>
    </>
  );
}

export function Company({ id }: { id: string }) {
  const item = businesses.find((value) => value.id === id) || businesses[0];
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0),
    [auto, setAuto] = useState(true);
  return (
    <>
      <Title back>{item.name}</Title>
      <div className="business-identity">
        <Art name={item.art} />
        <div>
          <h2>{item.id === "workshop" ? "Northline" : item.name}</h2>
          <p>
            {item.category} · уровень {item.level}
          </p>
          <small className="positive">
            <span className="status-dot" />
            Работает
          </small>
        </div>
      </div>
      <Metrics
        items={[
          ["Касса", "$2 400"],
          ["Прибыль", "+" + cash(item.income) + "/ч"],
          ["Команда", String(item.staff)],
        ]}
      />
      <Tabs
        items={["Выпуск", "Команда", "Финансы"]}
        value={tab}
        onChange={setTab}
      />
      {tab === 0 ? (
        <>
          <Section title="Производство">
            <div className="recipe">
              <div>
                <Art name="steel" />
                <span>Сырьё</span>
                <small>10 кг</small>
              </div>
              <span className="recipe-symbol">+</span>
              <div>
                <Art name="chip" />
                <span>Сборка</span>
                <small>10 шт.</small>
              </div>
              <span className="recipe-symbol">→</span>
              <div>
                <Art name="packages" />
                <span>Готово</span>
                <small>20 шт.</small>
              </div>
            </div>
          </Section>
          <div className="progress-title">
            <b>Партия компонентов</b>
            <span>12 / 20</span>
          </div>
          <Progress value={60} label="Готовность партии" />
          <small className="progress-caption">Готово через 8 минут</small>
          <Note warning>
            Сырья хватит на 2 партии{" "}
            <button className="text-button" onClick={() => go("market")}>
              Закупить
            </button>
          </Note>
          <div className="stack">
            <Button
              onClick={() =>
                notify(
                  "Пример получения продукции. Склад и баланс не изменились.",
                )
              }
            >
              Забрать продукцию
            </Button>
            <Button secondary onClick={() => go("research")}>
              Улучшить мастерскую
            </Button>
          </div>
          <div className="group spaced">
            <Row
              icon="contract"
              title="Заказы"
              end="3"
              onClick={() => go("contracts")}
            />
            <Row
              icon="settings"
              title="Настройки предприятия"
              onClick={() =>
                notify("Параметры производства появятся на следующем этапе.")
              }
            />
          </div>
          <button className="text-button centered" onClick={() => go("result")}>
            Посмотреть пример результата заказа
          </button>
        </>
      ) : tab === 1 ? (
        <>
          <Section title="Команда">
            <div className="group">
              <Row
                icon="profile"
                title="Мира Север"
                detail="Сборщик · уровень 3"
                end="$24/день"
              />
              <Row
                icon="profile"
                title="Илья Орлов"
                detail="Техник · уровень 2"
                end="$18/день"
              />
            </div>
          </Section>
          <Button onClick={() => go("community")}>Найти сотрудника</Button>
        </>
      ) : (
        <>
          <Section title="Отчёт за день">
            <Ledger
              items={[
                ["Выручка", "$1 200"],
                ["Материалы", "−$800"],
                ["Энергия", "−$40"],
                ["Доставка", "−$60"],
                ["Чистая прибыль", "+$300"],
              ]}
            />
          </Section>
          <label className="toggle-row">
            <span>
              Автосбыт<small>Комиссия 12% с продажи</small>
            </span>
            <input
              type="checkbox"
              checked={auto}
              onChange={(event) => setAuto(event.target.checked)}
            />
          </label>
          <Button
            onClick={() =>
              notify(
                "Пример перевода из кассы. Игровые деньги не перемещались.",
              )
            }
          >
            Перевести из кассы
          </Button>
        </>
      )}
    </>
  );
}

export function OpenBusiness({ id }: { id: string }) {
  const { go, notify } = useDemo();
  const [selected, setSelected] = useState(id);
  const item =
    businesses.find((value) => value.id === selected) || businesses[0];
  return (
    <>
      <Title back>Открыть бизнес</Title>
      <Tabs
        items={["Услуги", "Производство", "Торговля"]}
        value={
          item.category === "Производство"
            ? 1
            : item.category === "Торговля"
              ? 2
              : 0
        }
        onChange={(index) =>
          setSelected(["workshop", "assembly", "cafe"][index])
        }
      />
      <div className="new-business">
        <Art name={item.art} />
        <div>
          <h2>{item.name}</h2>
          <p>
            {item.id === "workshop"
              ? "Ремонт и сборка электроники"
              : item.category}
          </p>
          <small>Небольшое предприятие для первых заказов.</small>
        </div>
      </div>
      <Section title="Как работает">
        <div className="recipe">
          <div>
            <Art name="memory" />
            <span>Детали</span>
          </div>
          <span className="recipe-symbol">→</span>
          <div>
            <Art name="supply" />
            <span>Работа</span>
          </div>
          <span className="recipe-symbol">→</span>
          <div>
            <Art name="packages" />
            <span>Заказы</span>
          </div>
        </div>
      </Section>
      <Section title="На открытие">
        <Ledger
          items={[
            ["Оборудование", cash(item.price - 1400)],
            ["Подготовка помещения", "$1 000"],
            ["Первый запас деталей", "$400"],
            ["Всего", cash(item.price)],
          ]}
        />
      </Section>
      <Note>Для работы нужны материалы и заказы.</Note>
      <Button
        onClick={() => {
          notify("Это пример открытия компании. Показываем её меню.");
          go("company/" + item.id);
        }}
      >
        Открыть за {cash(item.price)}
      </Button>
      <button className="text-button centered" onClick={() => go("business")}>
        Другие варианты
      </button>
    </>
  );
}

export function Work() {
  const { go } = useDemo();
  const [tab, setTab] = useState(0);
  return (
    <>
      <Title back>Работа</Title>
      <Tabs
        items={["Задания", "Профессии", "История"]}
        value={tab}
        onChange={setTab}
      />
      {tab === 0 ? (
        <>
          <p className="section-description spaced">
            Начни с задания и получи первый опыт.
          </p>
          <div className="item-grid">
            {jobs.map((job) => (
              <div key={job.id} className="item-card">
                <button
                  className="art-button"
                  disabled={job.locked}
                  aria-label={job.title}
                  onClick={() =>
                    go(job.id === "packages" ? "delivery" : "assembly")
                  }
                >
                  <Art name={job.id} />
                </button>
                <div className="item-copy">
                  <h3>{job.title}</h3>
                  <small>{job.detail}</small>
                  <Button
                    className="card-button"
                    disabled={job.locked}
                    secondary={job.locked}
                    onClick={() =>
                      go(job.id === "packages" ? "delivery" : "assembly")
                    }
                  >
                    {job.locked
                      ? "Нужен уровень 2"
                      : cash(job.pay) + " · Начать"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <Section title="Мой прогресс">
            <div className="skill-summary">
              <Art name="bench" />
              <div>
                <div className="progress-title">
                  <b>Техник · уровень 1</b>
                  <span>120 / 200</span>
                </div>
                <Progress label="Опыт техника" value={60} />
              </div>
            </div>
          </Section>
        </>
      ) : tab === 1 ? (
        <div className="group spaced">
          {[
            ["bench", "Техник", "Сборка, ремонт и обслуживание"],
            ["logistics", "Логист", "Доставка и планирование маршрутов"],
            ["workshop", "Управляющий", "Команда и организация производства"],
            ["ore", "Добытчик", "Сырьё и переработка"],
          ].map(([image, title, detail]) => (
            <Row
              key={title}
              image={image as ArtName}
              title={title}
              detail={detail}
              onClick={() => go("research")}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="Ты ещё не выполнял задания"
          detail="В прототипе можно посмотреть процесс сборки и доставки."
          action="Выбрать задание"
          onAction={() => setTab(0)}
        />
      )}
    </>
  );
}

export function Assembly() {
  const { notify, go } = useDemo();
  const [selected, setSelected] = useState<ArtName>("supply"),
    [placed, setPlaced] = useState(false);
  return (
    <>
      <Title back wallet={false}>
        Сборка компонентов
      </Title>
      <p className="section-description">Заказ Atlas · 10 деталей</p>
      <div className="progress-title spaced">
        <span>Собрано {placed ? 5 : 4} / 10</span>
        <small>Предпросмотр задания</small>
      </div>
      <Progress label="Собрано компонентов" value={placed ? 50 : 40} />
      <div className="assembly-board">
        <Art name="board" />
        <button
          className={"board-slot " + (placed ? "filled" : "")}
          aria-label="Место для модуля питания"
          onClick={() => {
            if (selected === "supply") setPlaced(true);
            else notify("В этом примере нужно выбрать модуль питания.");
          }}
        >
          {placed ? <Art name="supply" /> : <Icon name="plus" size={30} />}
        </button>
      </div>
      <h2 className="centered-heading">
        {placed ? "Модуль установлен" : "Установи модуль питания"}
      </h2>
      <div className="component-tray">
        {(
          [
            ["memory", "Память"],
            ["supply", "Питание"],
            ["chip", "Контроллер"],
          ] as const
        ).map(([image, label]) => (
          <button
            key={image}
            aria-pressed={selected === image}
            onClick={() => setSelected(image)}
          >
            <Art name={image} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      <p className="helper">Выбери деталь, затем место на плате.</p>
      <details className="disclosure">
        <summary>Как это работает</summary>
        <p>
          Это пример мини-игры. Выбор детали и установка показывают будущий
          процесс сборки. Награда и прогресс игрока не начисляются.
        </p>
      </details>
      <div className="task-footer">
        <div className="progress-title">
          <span>Оплата за заказ</span>
          <b>$65</b>
        </div>
        <Button
          onClick={() => {
            if (!placed && selected === "supply") setPlaced(true);
            else if (!placed) notify("Сначала выбери модуль питания.");
            else go("result");
          }}
        >
          {placed ? "Посмотреть результат" : "Установить деталь"}
        </Button>
      </div>
    </>
  );
}

export function Warehouse() {
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0),
    [query, setQuery] = useState("");
  const inventory = products
    .filter((item) => ["steel", "chip", "gpu", "packages"].includes(item.id))
    .filter(
      (item) =>
        tab === 0 ||
        (tab === 1 ? item.category === "Сырьё" : item.category !== "Сырьё"),
    )
    .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <Title back>Склад</Title>
      <div className="capacity">
        <Art name="packages" />
        <div>
          <div className="progress-title">
            <span>Занято 64 / 100</span>
            <small>64%</small>
          </div>
          <Progress label="Занятость склада" value={64} />
        </div>
      </div>
      <Tabs
        items={["Всё", "Сырьё", "Продукция"]}
        value={tab}
        onChange={setTab}
      />
      <label className="search">
        <Icon name="search" size={19} />
        <input
          aria-label="Поиск на складе"
          type="search"
          placeholder="Поиск на складе"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <div className="item-grid">
        {inventory.map((item) => (
          <div className="item-card" key={item.id}>
            <Art name={item.id} />
            <div className="item-copy">
              <h3>{item.name}</h3>
              <small>{item.quantity}</small>
              <Button
                className="card-button"
                onClick={() => go("market/sell/" + item.id)}
              >
                Продать
              </Button>
            </div>
          </div>
        ))}
      </div>
      {!inventory.length && (
        <Empty
          title="Ничего не найдено"
          detail="Попробуй другое название."
          action="Сбросить поиск"
          onAction={() => {
            setTab(0);
            setQuery("");
          }}
        />
      )}
      <Button
        secondary
        className="spaced"
        onClick={() =>
          notify(
            "Расширение склада будет доступно после подключения экономики.",
          )
        }
      >
        <Icon name="plus" size={18} />
        Увеличить склад
      </Button>
    </>
  );
}

export function Delivery() {
  const [route, setRoute] = useState(0);
  const { notify, go } = useDemo();
  return (
    <>
      <Title back wallet={false}>
        Доставка
      </Title>
      <Row
        image="packages"
        title="Заказ North Trade"
        detail="Комплектующие · 1 груз"
      />
      <StreetMap delivery alternate={route === 1} />
      <Section title="Выбери маршрут">
        <div className="route-options">
          {[
            ["Короткий", "8 минут · платная дорога · $12"],
            ["Объездной", "12 минут · расходы $8"],
          ].map(([name, detail], i) => (
            <button
              key={name}
              className={route === i ? "selected" : ""}
              aria-pressed={route === i}
              onClick={() => setRoute(i)}
            >
              <span>
                <b>{name}</b>
                <small>{detail}</small>
              </span>
              <span className="radio-dot">
                {route === i && <Icon name="check" size={15} />}
              </span>
            </button>
          ))}
        </div>
      </Section>
      <Ledger
        items={[
          ["Оплата", "$80"],
          ["Расходы", route === 0 ? "−$12" : "−$8"],
          ["Останется", route === 0 ? "$68" : "$72"],
        ]}
      />
      <p className="helper center">Срок заказа — 20 минут</p>
      <Button
        onClick={() => {
          notify(
            "Маршрут выбран для просмотра. Доставка и оплата не выполнялись.",
          );
          go("world");
        }}
      >
        Начать доставку
      </Button>
    </>
  );
}

export function StreetMap({
  delivery = false,
  alternate = false,
  selected = "workshop",
  onSelect,
}: {
  delivery?: boolean;
  alternate?: boolean;
  selected?: string;
  onSelect?: (place: string) => void;
}) {
  return (
    <div className={"street-map " + (delivery ? "delivery-map" : "")}>
      <div className="river" />
      <div className="park park-one" />
      <div className="park park-two" />
      <div className="street street-one" />
      <div className="street street-two" />
      <div className="street street-three" />
      <div className="street street-four" />
      <div className="street street-five" />
      <svg className="map-route" viewBox="0 0 400 320" aria-hidden="true">
        <path className="route-ghost" d="M92 104 92 213 303 213 303 167" />
        <path
          className="route-active"
          d={
            alternate
              ? "M92 104 92 213 303 213 303 167"
              : "M92 104 187 104 187 167 303 167"
          }
        />
      </svg>
      {delivery ? (
        <>
          <span className="map-label start">
            <span />
            Склад
          </span>
          <span className="map-label destination">
            <Icon name="pin" size={17} />
            Atlas
          </span>
          <span className="map-van">
            <Icon name="truck" size={25} />
          </span>
        </>
      ) : (
        (
          [
            ["workshop", "Мастерская", "workshop"],
            ["warehouse", "Склад", "warehouse"],
            ["market", "Рынок", "cafe"],
          ] as const
        ).map(([id, name, image]) => (
          <button
            key={id}
            className={
              "map-place place-" + id + (id === selected ? " selected" : "")
            }
            onClick={() => onSelect?.(id)}
            aria-pressed={selected === id}
          >
            <Art name={image} />
            <span>{name}</span>
          </button>
        ))
      )}
      <span className="map-caption">Центральный район</span>
    </div>
  );
}

export function Research() {
  const { notify } = useDemo();
  const [category, setCategory] = useState(0),
    [selected, setSelected] = useState(1);
  const content = [
    [
      ["Базовая сборка", "Освоено", "chip"],
      ["Точная пайка", "Меньше брака при сборке", "bench"],
      ["Автоматическая линия", "Требуется точная пайка", "assembly"],
    ],
    [
      ["Городская доставка", "Освоено", "packages"],
      ["Планирование маршрутов", "Меньше расходов на доставку", "logistics"],
      ["Распределительный склад", "Требуется планирование", "warehouse"],
    ],
    [
      ["Первый заказ", "Освоено", "workshop"],
      ["Планирование запасов", "Контроль материалов", "steel"],
      ["Командная работа", "Требуется планирование", "supply"],
    ],
  ][category];
  return (
    <>
      <Title back>Исследования</Title>
      <Tabs
        items={["Производство", "Логистика", "Управление"]}
        value={category}
        onChange={(value) => {
          setCategory(value);
          setSelected(1);
        }}
      />
      <p className="helper spaced">Освоено 2 из 8 технологий</p>
      <div className="technology-path">
        {content.map(([title, detail, image], index) => (
          <button
            key={title}
            className={"tech-row " + (selected === index ? "selected" : "")}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            <Art name={image as ArtName} />
            <span>
              <b>{title}</b>
              <small>{detail}</small>
            </span>
            {index === 0 ? (
              <Icon name="check" className="positive" />
            ) : index === 2 ? (
              <Icon name="lock" size={19} />
            ) : (
              <span className="text-link">Изучить</span>
            )}
          </button>
        ))}
      </div>
      <Section title={content[selected][0]}>
        <p>
          {selected === 0
            ? "Первый этап уже пройден в этом демонстрационном сценарии."
            : selected === 2
              ? "Следующая технология откроется после завершения предыдущей."
              : "Открывает новые возможности и помогает лучше организовать работу компании."}
        </p>
        {selected === 1 && (
          <>
            <Ledger
              items={[
                ["Стоимость", "$600"],
                ["Время", "20 минут"],
              ]}
            />
            <Button
              onClick={() =>
                notify(
                  "Предпросмотр исследования. Деньги не списаны, таймер не запущен.",
                )
              }
            >
              Начать исследование
            </Button>
            <p className="helper center">Можно продолжать другие дела.</p>
          </>
        )}
      </Section>
    </>
  );
}

export function Result() {
  const { go, notify } = useDemo();
  const [answer, setAnswer] = useState<number | null>(null);
  return (
    <>
      <Title back wallet={false}>
        Заказ завершён
      </Title>
      <div className="result-heading">
        <span className="result-check">
          <Icon name="check" size={31} />
        </span>
        <h2>Atlas получил заказ</h2>
        <p>20 компонентов · доставлено вовремя</p>
      </div>
      <Ledger
        items={[
          ["Выручка", "$1 200"],
          ["Материалы", "−$800"],
          ["Электроэнергия", "−$40"],
          ["Доставка", "−$60"],
          ["Чистая прибыль", "+$300"],
        ]}
      />
      <Section title="Что повлияло на результат">
        <p>
          Материалы составили основную часть расходов. Более выгодная закупка
          увеличила бы прибыль.
        </p>
      </Section>
      <Section title="Попробуй посчитать">
        <p>А если материалы подорожают на $100?</p>
        <div className="answer-options">
          {[200, 300, 400].map((value) => (
            <button
              key={value}
              aria-pressed={answer === value}
              onClick={() => setAnswer(value)}
            >
              {cash(value)}
            </button>
          ))}
        </div>
        {answer !== null && (
          <Note>
            {answer === 200
              ? "Верно. Расходы вырастут до $1 000, прибыль составит $200."
              : "Выручка остаётся $1 200. Вычти новые расходы — $1 000."}
          </Note>
        )}
      </Section>
      <Button
        onClick={() => {
          notify("Открываем список демонстрационных заказов.");
          go("contracts");
        }}
      >
        Найти следующий заказ
      </Button>
      <p className="helper center">Пример результата · баланс не изменён</p>
    </>
  );
}
