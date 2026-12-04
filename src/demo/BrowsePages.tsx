import { useState } from "react";
import { useDemo } from "./context";
import { contracts, products, cash, type ArtName } from "./data";
import { Icon, type IconName } from "./icons";
import { StreetMap } from "./GamePages";
import {
  Art,
  Button,
  Empty,
  Ledger,
  Note,
  Row,
  Search,
  Section,
  Sheet,
  Tabs,
  Title,
} from "./ui";

export function Market({
  selling = false,
  initialItem = "",
}: {
  selling?: boolean;
  initialItem?: string;
}) {
  const { go, openSheet, notify } = useDemo();
  const [tab, setTab] = useState(selling ? 1 : 0),
    [category, setCategory] = useState("Все"),
    [query, setQuery] = useState(""),
    [selected, setSelected] = useState(initialItem),
    [quantity, setQuantity] = useState("1");
  const items = products
    .filter((item) => category === "Все" || category === item.category)
    .filter((item) => item.name.toLowerCase().includes(query.toLowerCase()));
  const product = products.find((item) => item.id === selected);
  const amount = Math.max(1, Math.min(99, Number(quantity) || 1));
  return (
    <>
      <Title back>Рынок</Title>
      <Tabs
        items={["Купить", "Продать", "Заявки"]}
        value={tab}
        onChange={setTab}
      />
      {tab === 2 ? (
        <>
          <div className="group spaced">
            {contracts.map((contract) => (
              <Row
                key={contract.id}
                image={contract.art}
                title={contract.title}
                detail={contract.seller}
                end={cash(contract.payment)}
                onClick={() => go("order/" + contract.id)}
              />
            ))}
          </div>
          <Button secondary className="spaced" onClick={() => go("contracts")}>
            Все контракты
          </Button>
        </>
      ) : (
        <>
          <div className="filter-row">
            <label>
              <span className="sr-only">Категория товаров</span>
              <select
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                {["Все", "Техника", "Сырьё", "Продукция"].map((value) => (
                  <option key={value} value={value}>
                    {value === "Все" ? "Категория" : value}
                  </option>
                ))}
              </select>
              <Icon name="down" size={15} />
            </label>
            <button
              className="select-button"
              onClick={() => openSheet("filters")}
            >
              Регион
              <Icon name="down" size={15} />
            </button>
            <button
              className="filter-button"
              aria-label="Фильтры товаров"
              onClick={() => openSheet("filters")}
            >
              <Icon name="filter" size={20} />
            </button>
          </div>
          <Search value={query} onChange={setQuery} />
          <div className="item-grid">
            {items.map((item) => (
              <div key={item.id} className="item-card">
                <button
                  className="art-button"
                  aria-label={"Подробнее: " + item.name}
                  onClick={() => {
                    setSelected(item.id);
                    setQuantity("1");
                  }}
                >
                  <Art name={item.id} />
                </button>
                <div className="item-copy">
                  <h3>{item.name}</h3>
                  <small>
                    {tab === 1 ? item.quantity + " на складе" : item.detail}
                  </small>
                  <Button
                    className="card-button"
                    onClick={() => {
                      setSelected(item.id);
                      setQuantity("1");
                    }}
                  >
                    {tab === 1 ? "Выставить" : cash(item.price)}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          {!items.length && (
            <Empty
              title="Ничего не найдено"
              detail="Попробуй изменить поиск или категорию."
              action="Сбросить"
              onAction={() => {
                setQuery("");
                setCategory("Все");
              }}
            />
          )}
        </>
      )}
      {product && (
        <Sheet
          title={tab === 1 ? "Продать товар" : product.name}
          close={() => setSelected("")}
        >
          <div className="product-preview">
            <Art name={product.id} />
            <div>
              <h3>{product.name}</h3>
              <p>{product.detail}</p>
              <small>Поставщик · North Trade</small>
              <b>{cash(product.price)}</b>
            </div>
          </div>
          <Ledger
            items={[
              ["Регион", "Центральный"],
              ["Доставка", "8 минут"],
              ["Успешные поставки", "98%"],
            ]}
          />
          <label className="field-label">
            Количество
            <input
              type="number"
              min={1}
              max={99}
              inputMode="numeric"
              value={quantity}
              onChange={(event) => setQuantity(event.target.value)}
            />
          </label>
          <div className="progress-title total-line">
            <b>Итого</b>
            <strong>{cash(product.price * amount)}</strong>
          </div>
          <Button
            onClick={() => {
              setSelected("");
              notify(
                tab === 1
                  ? "Показано размещение объявления."
                  : "Показана покупка. Баланс и склад сохранены.",
              );
            }}
          >
            {tab === 1
              ? "Разместить объявление"
              : "Купить за " + cash(product.price * amount)}
          </Button>
          <p className="helper center">Тестовый товар · операции отключены</p>
        </Sheet>
      )}
    </>
  );
}

export function Contracts() {
  const { go } = useDemo();
  const [tab, setTab] = useState(0),
    [category, setCategory] = useState("Все");
  const shown = contracts.filter(
    (item) =>
      category === "Все" ||
      (category === "Доставка"
        ? item.id === "delivery"
        : item.id !== "delivery"),
  );
  return (
    <>
      <Title back>Контракты</Title>
      <Tabs
        items={["Доступные", "Мои", "Архив"]}
        value={tab}
        onChange={setTab}
      />
      <div className="filter-row">
        <label>
          <span className="sr-only">Категория контрактов</span>
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            {["Все", "Товары", "Доставка"].map((value) => (
              <option key={value} value={value}>
                {value === "Все" ? "Категория: все" : value}
              </option>
            ))}
          </select>
          <Icon name="down" size={15} />
        </label>
        <span className="select-static">Центральный район</span>
      </div>
      {tab === 2 ? (
        <Empty
          title="Завершённых контрактов пока нет"
          detail="Посмотри, как будет выглядеть результат сделки."
          action="Пример результата"
          onAction={() => go("result")}
        />
      ) : (
        <div className="contract-list">
          {(tab === 1 ? contracts.slice(0, 1) : shown).map((item) => (
            <article className="contract-card" key={item.id}>
              <div className="contract-top">
                <Art name={item.art} />
                <div>
                  <h3>{item.title}</h3>
                  <small>{item.detail}</small>
                  <span className="seller">{item.seller}</span>
                </div>
              </div>
              <div className="contract-bottom">
                <div>
                  <small>Оплата</small>
                  <b>{cash(item.payment)}</b>
                </div>
                <div>
                  <small>Расходы</small>
                  <span>≈ {cash(item.cost)}</span>
                </div>
                <button
                  className="small-button"
                  onClick={() => go("order/" + item.id)}
                >
                  Условия
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      <Note>
        <span>Пример безопасной сделки с резервом оплаты.</span>
      </Note>
    </>
  );
}

export function Order({ id }: { id: string }) {
  const order = contracts.find((item) => item.id === id) || contracts[0];
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0);
  return (
    <>
      <Title back>Условия заказа</Title>
      <div className="order-identity">
        <Art name={order.art} />
        <div>
          <h2>{order.title}</h2>
          <p>{order.detail}</p>
          <small>{order.seller} · 18 выполненных сделок</small>
        </div>
      </div>
      <Tabs items={["Условия", "Расходы"]} value={tab} onChange={setTab} />
      {tab === 0 ? (
        <Section title="О заказе">
          <p>
            Нужна аккуратная поставка в Центральный район. Количество и срок
            согласуются до принятия контракта.
          </p>
          <Ledger
            items={[
              ["Заказчик", order.seller],
              ["Оплата", cash(order.payment)],
              [
                "Срок",
                order.id === "delivery" ? "30 минут" : "Сегодня до 18:00",
              ],
              ["Доставка", "До склада заказчика"],
            ]}
          />
        </Section>
      ) : (
        <Section title="Посчитаем расходы">
          <Ledger
            items={
              order.id === "components"
                ? [
                    ["Материалы", "$800"],
                    ["Электроэнергия", "$40"],
                    ["Доставка", "$60"],
                    ["Всего", "$900"],
                  ]
                : [
                    ["Расходы", cash(order.cost)],
                    ["Оплата", cash(order.payment)],
                  ]
            }
          />
          <div className="profit-line">
            <span>Ожидаемая прибыль</span>
            <b>+{cash(order.payment - order.cost)}</b>
          </div>
        </Section>
      )}
      <Note>Тестовый контракт. Резервирование и оплата отключены.</Note>
      <div className="stack">
        <Button
          onClick={() => {
            notify("Показываем следующий экран. Контракт не заключён.");
            go(order.id === "delivery" ? "delivery" : "company/workshop");
          }}
        >
          Принять заказ
        </Button>
        <Button secondary onClick={() => go("negotiation")}>
          Обсудить условия
        </Button>
      </div>
    </>
  );
}

export function World() {
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0),
    [selected, setSelected] = useState("workshop");
  const place = {
    workshop: [
      "Сервисная мастерская",
      "Работа и производство",
      "company/workshop",
    ],
    warehouse: [
      "Распределительный склад",
      "100 мест · аренда $120/день",
      "warehouse",
    ],
    market: [
      "Рынок Центрального района",
      "Товары и предложения игроков",
      "market",
    ],
  }[selected]!;
  return (
    <>
      <Title>Город</Title>
      <Tabs
        items={["Карта", "Регионы", "События"]}
        value={tab}
        onChange={setTab}
        line
      />
      {tab === 0 ? (
        <>
          <StreetMap selected={selected} onSelect={setSelected} />
          <div className="map-selection">
            <b>{place[0]}</b>
            <span>{place[1]}</span>
            <button className="text-button" onClick={() => go(place[2])}>
              Открыть
            </button>
          </div>
          <Section title="Центральный район">
            <p className="section-description">Торговля и производство</p>
            <div className="region-facts">
              <span>
                <Icon name="energy" size={17} />
                Энергия $4/цикл
              </span>
              <span>
                <Icon name="truck" size={18} />
                Доставка 8 мин
              </span>
            </div>
          </Section>
          <Section title="Рядом">
            <div className="group">
              <Row
                image="warehouse"
                title="Свободный склад"
                detail="100 мест · аренда $120/день"
                onClick={() =>
                  notify(
                    "Карточка аренды появится после подключения игровой экономики.",
                  )
                }
              />
              <Row
                image="logistics"
                title="Заказы на доставку"
                detail="4 предложения в районе"
                onClick={() => go("contracts")}
              />
            </div>
          </Section>
        </>
      ) : tab === 1 ? (
        <div className="group spaced">
          {[
            ["Центральный район", "Торговля и производство", "workshop"],
            ["Северная долина", "Сырьё и переработка", "ore"],
            ["Восточный порт", "Склады и доставка", "logistics"],
          ].map(([title, detail, image]) => (
            <Row
              key={title}
              image={image as ArtName}
              title={title}
              detail={detail}
              onClick={() => {
                setTab(0);
                notify(
                  "Показан пример региона. Карта содержит тестовые объекты.",
                );
              }}
            />
          ))}
        </div>
      ) : (
        <>
          <Section title="Экономические события">
            <div className="group">
              <Row
                icon="chart"
                title="Рост спроса на компоненты"
                detail="В Центральном районе больше заказов"
                onClick={() => go("market")}
              />
              <Row
                icon="energy"
                title="Новый энерготариф"
                detail="Условия для промышленных площадок"
                onClick={() => go("research")}
              />
              <Row
                icon="truck"
                title="Открыт новый маршрут"
                detail="Доставка в Северную долину"
                onClick={() => go("delivery")}
              />
            </div>
          </Section>
          <Button secondary onClick={() => go("calendar")}>
            Игровой календарь
          </Button>
        </>
      )}
    </>
  );
}

const catalogGroups: {
  name: string;
  links: [IconName, string, string, string][];
}[] = [
  {
    name: "Экономика",
    links: [
      ["market", "Рынок", "Товары и оборудование", "market"],
      ["briefcase", "Работа", "Задания и профессии", "work"],
      ["box", "Склад", "Товары и материалы", "warehouse"],
      ["contract", "Контракты", "Заказы и поставки", "contracts"],
      ["wallet", "Кошелёк", "Игровой баланс и история", "wallet"],
    ],
  },
  {
    name: "Развитие",
    links: [
      ["business", "Предприятия", "Открытие и управление", "business"],
      ["research", "Исследования", "Технологии и улучшения", "research"],
      ["world", "Город", "Районы и возможности", "world"],
      ["truck", "Доставка", "Выбор маршрута", "delivery"],
      ["cap", "Путь предпринимателя", "Навыки и игровой диплом", "journey"],
    ],
  },
  {
    name: "Люди",
    links: [
      ["people", "Сообщество", "Люди и предложения", "community"],
      ["business", "Корпорация", "Совместные проекты", "corporation"],
      ["chat", "Переговоры", "Обсуждение поставок", "negotiation"],
      ["medal", "Рейтинг", "Компании и репутация", "rankings"],
      ["calendar", "События", "Игровой календарь", "calendar"],
    ],
  },
  {
    name: "Личное",
    links: [
      ["profile", "Профиль", "Твоя страница", "profile"],
      ["sun", "Оформление", "Светлая и тёмная темы", "appearance"],
      ["settings", "Настройки", "Режим демонстрации", "settings"],
    ],
  },
];

export function Catalog() {
  const { go } = useDemo();
  const [query, setQuery] = useState("");
  const groups = catalogGroups
    .map((group) => ({
      ...group,
      links: group.links.filter((link) =>
        (link[1] + " " + link[2])
          .toLocaleLowerCase()
          .includes(query.toLocaleLowerCase()),
      ),
    }))
    .filter((group) => group.links.length);
  return (
    <>
      <Title>Каталог</Title>
      <Search
        placeholder="Поиск по разделам"
        value={query}
        onChange={setQuery}
      />
      {groups.map((group) => (
        <Section
          key={group.name}
          title={group.name}
          className="catalog-section"
        >
          <div className="group">
            {group.links.map(([icon, title, detail, route]) => (
              <Row
                key={route}
                icon={icon}
                title={title}
                detail={detail}
                onClick={() => go(route)}
              />
            ))}
          </div>
        </Section>
      ))}
      {!groups.length && (
        <Empty
          title="Раздел не найден"
          detail="Попробуй другое название."
          action="Очистить поиск"
          onAction={() => setQuery("")}
        />
      )}
    </>
  );
}

export function Calendar() {
  const { go } = useDemo();
  const [day, setDay] = useState(12);
  return (
    <>
      <Title back>Календарь</Title>
      <div className="calendar-switch">
        <button
          className="icon-button"
          aria-label="Предыдущий день"
          disabled={day === 1}
          onClick={() => setDay(day - 1)}
        >
          <Icon name="back" />
        </button>
        <div>
          <small>Игровой день</small>
          <b>{day}</b>
        </div>
        <button
          className="icon-button"
          aria-label="Следующий день"
          onClick={() => setDay(day + 1)}
        >
          <Icon name="chevron" />
        </button>
      </div>
      <Section title="План на день">
        <div className="group">
          <Row
            icon="contract"
            title="Поставка для Atlas"
            detail="18:00 · 20 компонентов"
            onClick={() => go("order/components")}
          />
          <Row
            icon="truck"
            title="Доставка North Trade"
            detail="14:30 · оборудование"
            onClick={() => go("delivery")}
          />
          <Row
            icon="research"
            title="Точная пайка"
            detail="15:00 · завершение исследования"
            onClick={() => go("research")}
          />
        </div>
      </Section>
      <Note>Даты и события приведены для просмотра интерфейса.</Note>
    </>
  );
}
