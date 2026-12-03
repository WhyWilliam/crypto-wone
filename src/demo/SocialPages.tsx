import { useState } from "react";
import { useDemo, themes, type Theme } from "./context";
import { cash } from "./data";
import { Icon } from "./icons";
import {
  Art,
  Button,
  Coin,
  Empty,
  Ledger,
  Metrics,
  Note,
  Progress,
  PrototypeNote,
  Row,
  Section,
  Tabs,
  Title,
} from "./ui";

export function Negotiation() {
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0),
    [text, setText] = useState(""),
    [messages, setMessages] = useState<string[]>([]),
    [price, setPrice] = useState("1200"),
    [editing, setEditing] = useState(false);
  return (
    <>
      <Title back wallet={false}>
        Переговоры
      </Title>
      <div className="person-heading">
        <span className="initials">AM</span>
        <div>
          <h2>Atlas Mining</h2>
          <p>Покупатель · 18 завершённых сделок</p>
        </div>
      </div>
      <div className="group">
        <Row
          image="chip"
          title="20 компонентов"
          detail="Срок: сегодня до 18:00"
        />
      </div>
      <Tabs items={["Переписка", "Условия"]} value={tab} onChange={setTab} />
      {tab === 0 ? (
        <>
          <div className="chat">
            <div className="message">
              Готовы купить за $1 000.
              <br />
              Сможете доставить сегодня?<time>12:40</time>
            </div>
            <div className="message own">
              Предлагаю $1 200 с доставкой до 17:00.<time>12:42</time>
            </div>
            <div className="message">
              Подходит. Пришлите условия.<time>12:43</time>
            </div>
            {messages.map((message, index) => (
              <div className="message own" key={index}>
                {message}
                <time>Сейчас · пример</time>
              </div>
            ))}
          </div>
          <form
            className="composer"
            onSubmit={(event) => {
              event.preventDefault();
              if (!text.trim()) return;
              setMessages([...messages, text.trim()]);
              setText("");
            }}
          >
            <input
              aria-label="Тестовое сообщение"
              placeholder="Написать сообщение"
              value={text}
              maxLength={300}
              onChange={(event) => setText(event.target.value)}
            />
            <button
              type="submit"
              className="icon-button"
              disabled={!text.trim()}
              aria-label="Отправить тестовое сообщение"
            >
              <Icon name="send" size={21} />
            </button>
          </form>
        </>
      ) : (
        <Section title="Условия поставки">
          <Ledger
            items={[
              ["Заказчик", "Atlas Mining"],
              ["Количество", "20 шт."],
              ["Доставка", "До 17:00"],
              ["Цена заказа", cash(Number(price) || 0)],
            ]}
          />
        </Section>
      )}
      <Section title="Ваше предложение">
        {editing ? (
          <label className="field-label">
            Цена заказа
            <input
              type="number"
              min={1}
              value={price}
              onChange={(event) => setPrice(event.target.value)}
            />
          </label>
        ) : (
          <Ledger
            items={[
              ["Количество", "20 шт."],
              ["Цена заказа", cash(Number(price) || 0)],
              ["Доставка", "До 17:00"],
            ]}
          />
        )}
      </Section>
      <Button
        onClick={() => {
          notify(
            "Показываем условия. Сообщения и контракт существуют только в прототипе.",
          );
          go("order/components");
        }}
      >
        Создать игровой контракт
      </Button>
      <button
        className="text-button centered"
        onClick={() => setEditing(!editing)}
      >
        {editing ? "Готово" : "Изменить условия"}
      </button>
      <p className="helper center">
        Тестовая переписка · сообщения остаются на этом экране
      </p>
    </>
  );
}

export function Corporation() {
  const { go, notify } = useDemo();
  const [tab, setTab] = useState(0);
  return (
    <>
      <Title back>Корпорация</Title>
      <div className="person-heading">
        <span className="initials large">N</span>
        <div>
          <h2>Northline Group</h2>
          <p>Производство и логистика</p>
          <small>6 участников</small>
        </div>
      </div>
      <Tabs
        items={["Обзор", "Участники", "Проекты"]}
        value={tab}
        onChange={setTab}
      />
      {tab !== 1 ? (
        <>
          <Metrics
            items={[
              ["Казна", "$12 400"],
              ["Общий доход", "+$920/ч"],
            ]}
          />
          <Section title="Совместный проект">
            <div className="project-preview">
              <Art name="warehouse" />
              <div>
                <h3>Распределительный склад</h3>
                <p>
                  Собрано <span className="text-link">$8 000</span> из $12 000
                </p>
                <Progress value={67} label="Финансирование склада" />
              </div>
            </div>
            <Button
              onClick={() =>
                notify(
                  "Это пример взноса. Казна и личный баланс не изменились.",
                )
              }
            >
              Внести в казну
            </Button>
            <p className="helper center">
              Распределение средств видно участникам.
            </p>
          </Section>
          {tab === 0 && (
            <Section title="Последние действия">
              <div className="plain-list">
                <Row icon="profile" title="Алекс внёс $500" end="12:40" />
                <Row
                  icon="profile"
                  title="Мира согласовала поставку"
                  end="11:25"
                />
                <Row icon="box" title="Закуплено 20 компонентов" end="$1 200" />
              </div>
            </Section>
          )}
        </>
      ) : (
        <Section title="Участники">
          <div className="group">
            {[
              ["Алекс Север", "Основатель"],
              ["Мира Север", "Снабжение"],
              ["Илья Орлов", "Производство"],
              ["Даниил Ким", "Логистика"],
              ["Анна Волкова", "Торговля"],
              ["Максим Юг", "Техник"],
            ].map(([name, role]) => (
              <Row
                key={name}
                icon="profile"
                title={name}
                detail={role}
                onClick={() => go("community")}
              />
            ))}
          </div>
          <Button
            secondary
            className="spaced"
            onClick={() =>
              notify("Приглашения появятся при подключении игроков.")
            }
          >
            Пригласить участника
          </Button>
        </Section>
      )}
    </>
  );
}

export function Community({ rankings = false }: { rankings?: boolean }) {
  const { go } = useDemo();
  const [tab, setTab] = useState(rankings ? 2 : 0);
  return (
    <>
      <Title back>{rankings ? "Рейтинг" : "Сообщество"}</Title>
      <Tabs
        items={["Лента", "Люди", "Рейтинг"]}
        value={tab}
        onChange={setTab}
      />
      {tab === 0 ? (
        <div className="feed">
          <article>
            <div className="feed-author">
              <span className="initials small">AM</span>
              <div>
                <b>Atlas Mining</b>
                <small>Контракты · 2 часа назад</small>
              </div>
            </div>
            <h3>Ищем поставщика компонентов</h3>
            <p>
              Нужна партия из 20 компонентов. Доставка в Центральный район.
              Готовы обсудить регулярные поставки.
            </p>
            <div className="feed-bottom">
              <b>$1 200</b>
              <button className="text-button" onClick={() => go("negotiation")}>
                Обсудить
              </button>
            </div>
          </article>
          <article>
            <div className="feed-author">
              <span className="initials small">NL</span>
              <div>
                <b>Northline</b>
                <small>Развитие · сегодня</small>
              </div>
            </div>
            <Art name="assembly" className="feed-art" />
            <h3>Открыли новую линию сборки</h3>
            <p>Теперь принимаем заказы на компоненты и оборудование.</p>
            <button
              className="text-button"
              onClick={() => go("company/assembly")}
            >
              О компании
            </button>
          </article>
        </div>
      ) : (
        <div className="group spaced">
          {[
            ["Atlas Mining", "$482 630", "Вычисления"],
            ["МеталлТрейд", "$421 000", "Материалы"],
            ["North Trade", "$318 400", "Торговля"],
            ["Northline", "$38 420", "Электроника"],
          ].map(([name, amount, role], index) => (
            <button
              className="row"
              key={name}
              onClick={() =>
                go(name === "Northline" ? "corporation" : "negotiation")
              }
            >
              <span className="rank-number">
                {tab === 2 ? index + 1 : name.slice(0, 1)}
              </span>
              <span className="row-copy">
                <b>{name}</b>
                <small>{role}</small>
              </span>
              <span className="row-end">{amount}</span>
              <Icon name="chevron" size={16} />
            </button>
          ))}
        </div>
      )}
      <PrototypeNote />
    </>
  );
}

export function Profile() {
  const { go, player } = useDemo();
  return (
    <>
      <Title
        wallet={false}
        action={
          <button
            className="icon-button"
            aria-label="Настройки"
            onClick={() => go("settings")}
          >
            <Icon name="settings" />
          </button>
        }
      >
        Профиль
      </Title>
      {player.banner && (
        <div className="profile-banner">
          <Art name="bench" className="wide-art" />
        </div>
      )}
      <div className="profile-identity">
        <span className={"initials avatar frame-" + player.frame}>
          {player.name.slice(0, 1)}С
        </span>
        <div>
          <h2>{player.name}</h2>
          <small>@alex_sever</small>
          <p>{player.bio}</p>
        </div>
      </div>
      <button className="edit-profile" onClick={() => go("profile/edit")}>
        <Icon name="edit" size={16} />
        Редактировать профиль
      </button>
      <Metrics
        items={[
          ["Уровень", "4"],
          ["Компании", "2"],
          ["Сделки", "18"],
        ]}
      />
      <Section title="Предпринимательские навыки">
        <div className="skill-bars">
          {[
            ["Расчёт прибыли", 3],
            ["Переговоры", 2],
            ["Управление запасами", 4],
          ].map(([label, value]) => (
            <div key={label}>
              <div className="progress-title">
                <span>{label}</span>
                <small>{value} / 6</small>
              </div>
              <Progress
                value={(Number(value) / 6) * 100}
                label={String(label)}
              />
            </div>
          ))}
        </div>
      </Section>
      <div className="group">
        <Row
          icon="cap"
          title="Игровой диплом"
          detail="Пройдено 2 из 6 глав"
          onClick={() => go("journey")}
        />
      </div>
      <Section title="Мои компании">
        <div className="group">
          <Row
            image="workshop"
            title="Сервисная мастерская"
            detail="Работает"
            onClick={() => go("company/workshop")}
          />
          <Row
            image="assembly"
            title="Northline"
            detail="Электроника"
            onClick={() => go("company/assembly")}
          />
        </div>
      </Section>
      <div className="group spaced">
        <Row icon="sun" title="Оформление" onClick={() => go("appearance")} />
        <Row icon="shield" title="Приватность" onClick={() => go("settings")} />
      </div>
    </>
  );
}

export function ProfileEditor() {
  const { player, setPlayer, go, notify } = useDemo();
  const [draft, setDraft] = useState({ ...player }),
    [tab, setTab] = useState(0);
  return (
    <>
      <Title back wallet={false}>
        Редактор профиля
      </Title>
      <Tabs
        items={["Текст", "Аватар", "Обложка"]}
        value={tab}
        onChange={setTab}
      />
      <div className="profile-editor-preview">
        <span className={"initials avatar frame-" + draft.frame}>
          {draft.name.slice(0, 1)}С
        </span>
        <h2>{draft.name || "Имя игрока"}</h2>
        <p>{draft.bio}</p>
      </div>
      {tab === 0 ? (
        <div className="form">
          <label className="field-label">
            Имя
            <input
              value={draft.name}
              maxLength={36}
              onChange={(event) =>
                setDraft({ ...draft, name: event.target.value })
              }
            />
          </label>
          <label className="field-label">
            О себе
            <textarea
              rows={3}
              value={draft.bio}
              maxLength={160}
              onChange={(event) =>
                setDraft({ ...draft, bio: event.target.value })
              }
            />
          </label>
        </div>
      ) : tab === 1 ? (
        <Section title="Рамка аватара">
          <div className="frame-options">
            {["plain", "silver", "gold"].map((frame) => (
              <button
                key={frame}
                className={draft.frame === frame ? "selected" : ""}
                aria-pressed={draft.frame === frame}
                onClick={() => setDraft({ ...draft, frame })}
              >
                <span className={"initials frame-" + frame}>АС</span>
                <small>
                  {
                    { plain: "Классика", silver: "Серебро", gold: "Золото" }[
                      frame
                    ]
                  }
                </small>
              </button>
            ))}
          </div>
        </Section>
      ) : (
        <Section title="Обложка">
          <button
            className={"cover-choice " + (draft.banner ? "selected" : "")}
            aria-pressed={draft.banner}
            onClick={() => setDraft({ ...draft, banner: !draft.banner })}
          >
            <Art name="bench" className="wide-art" />
            <span>
              {draft.banner ? "Обложка выбрана" : "Выбрать мастерскую"}
            </span>
          </button>
        </Section>
      )}
      <div className="actions spaced">
        <Button secondary onClick={() => go("profile")}>
          Отмена
        </Button>
        <Button
          disabled={!draft.name.trim()}
          onClick={() => {
            setPlayer({ ...draft, name: draft.name.trim() });
            notify("Изменения применены к демонстрационному профилю.");
            go("profile");
          }}
        >
          Сохранить
        </Button>
      </div>
    </>
  );
}

export function Journey() {
  const { go } = useDemo();
  return (
    <>
      <Title back wallet={false}>
        Мой путь
      </Title>
      <p className="section-description">От первой сделки к своей компании</p>
      <div className="journey-list">
        {[
          ["briefcase", "Первая сделка", "Пройдено", "work"],
          ["chart", "Цена и прибыль", "Задание 2 из 4", "result"],
          ["market", "Первое дело", "Открыть мастерскую", "open/workshop"],
          ["people", "Договорённости", "Поставки и партнёры", "negotiation"],
          [
            "box",
            "Оборотные средства",
            "Материалы и касса",
            "company/workshop",
          ],
          ["cap", "Игровой диплом", "Итоговый проект", "corporation"],
        ].map(([icon, title, detail, path], index) => (
          <button key={title} className="journey-step" onClick={() => go(path)}>
            <span
              className={
                "journey-node " +
                (index === 0 ? "done" : index === 1 ? "active" : "")
              }
            >
              <Icon name={icon as "briefcase"} />
            </span>
            <span>
              <b>{title}</b>
              <small>{detail}</small>
            </span>
            <Icon name="chevron" size={17} />
          </button>
        ))}
      </div>
      <Note>
        Диплом отмечает прохождение игры. Учебные главы здесь показаны как
        пример.
      </Note>
    </>
  );
}

export function Settings() {
  const { scenario, setScenario, go, reducedMotion, setReducedMotion, notify } =
    useDemo();
  const [publicProfile, setPublicProfile] = useState(true);
  return (
    <>
      <Title back wallet={false}>
        Настройки
      </Title>
      <Note>
        Это дизайн-прототип. Меню открываются, а балансы и экономика используют
        тестовые данные.
      </Note>
      <Section title="Состояние главной">
        <Tabs
          items={["Первый вход", "Есть бизнес"]}
          value={scenario === "new" ? 0 : 1}
          onChange={(index) => setScenario(index === 0 ? "new" : "owner")}
        />
        <Button secondary className="spaced" onClick={() => go("home")}>
          Посмотреть главную
        </Button>
      </Section>
      <Section title="Интерфейс">
        <div className="group">
          <Row
            icon="sun"
            title="Оформление"
            detail="Темы и акцентный цвет"
            onClick={() => go("appearance")}
          />
          <label className="toggle-row">
            <span>
              Минимальные анимации
              <small>Системная настройка тоже учитывается</small>
            </span>
            <input
              type="checkbox"
              checked={reducedMotion}
              onChange={(event) => setReducedMotion(event.target.checked)}
            />
          </label>
        </div>
      </Section>
      <Section title="Приватность">
        <div className="group">
          <label className="toggle-row">
            <span>
              Открытый профиль<small>Пример настройки видимости</small>
            </span>
            <input
              type="checkbox"
              checked={publicProfile}
              onChange={(event) => {
                setPublicProfile(event.target.checked);
                notify("Видимость изменена только в этом меню.");
              }}
            />
          </label>
        </div>
      </Section>
      <p className="helper">Версия интерфейса 0.2 · WONE</p>
    </>
  );
}

export function Appearance() {
  const { theme, setTheme, go, notify } = useDemo();
  const [accent, setAccent] = useState(
    () =>
      document.documentElement.style.getPropertyValue("--accent") || "#248ef2",
  );
  function chooseAccent(value: string) {
    setAccent(value);
    document.documentElement.style.setProperty("--accent", value);
  }
  return (
    <>
      <Title back wallet={false}>
        Оформление
      </Title>
      <div className="appearance-preview">
        <span className="preview-label">Предпросмотр</span>
        <div className="preview-balance">
          $24 580 <Coin />
          350
        </div>
        <div className="preview-row">
          <Art name="workshop" />
          <div>
            <h3>Мастерская</h3>
            <small>Работает · уровень 3</small>
            <b className="positive">+$84/ч</b>
          </div>
        </div>
        <Button onClick={() => go("home")}>Открыть главную</Button>
      </div>
      <Section title="Тема">
        <div className="theme-choices">
          {(Object.keys(themes) as Theme[]).map((value) => (
            <button
              key={value}
              className={
                "theme-choice theme-" +
                value +
                (theme === value ? " selected" : "")
              }
              aria-pressed={theme === value}
              onClick={() => setTheme(value)}
            >
              <span className="theme-mini">
                <i />
                <i />
                <i />
              </span>
              <b>{themes[value]}</b>
              {theme === value && <Icon name="check" size={17} />}
            </button>
          ))}
        </div>
      </Section>
      <Section title="Акцент">
        <div className="accent-choices">
          {[
            ["#248ef2", "Синий"],
            ["#7bb7a4", "Шалфей"],
            ["#c59f70", "Песочный"],
            ["#a9b5c8", "Серебристый"],
          ].map(([value, name]) => (
            <button
              key={value}
              aria-label={name}
              aria-pressed={accent === value}
              style={{ background: value }}
              onClick={() => chooseAccent(value)}
            >
              {accent === value && <Icon name="check" size={18} />}
            </button>
          ))}
        </div>
      </Section>
      <button
        className="text-button"
        onClick={() => {
          chooseAccent("#248ef2");
          setTheme("dark");
          notify("Оформление возвращено к выбранному макету.");
        }}
      >
        Сбросить оформление
      </button>
    </>
  );
}

export function Wallet() {
  const { scenario, notify } = useDemo();
  const [tab, setTab] = useState(0);
  return (
    <>
      <Title back wallet={false}>
        Кошелёк
      </Title>
      <div className="wallet-summary">
        <small>Игровые доллары</small>
        <strong>{cash(scenario === "new" ? 5000 : 24580)}</strong>
        <span>Тестовый баланс</span>
      </div>
      <Tabs items={["История", "Активы"]} value={tab} onChange={setTab} />
      {tab === 0 ? (
        <div className="plain-list spaced">
          <Row
            icon="contract"
            title="Заказ для Atlas"
            detail="Сегодня · 12:40"
            end={<span className="positive">+$1 200</span>}
          />
          <Row
            icon="box"
            title="Закупка компонентов"
            detail="Сегодня · 11:15"
            end="−$800"
          />
          <Row
            icon="truck"
            title="Доставка"
            detail="Вчера · 18:20"
            end="−$60"
          />
        </div>
      ) : (
        <Ledger
          items={[
            ["Свободные средства", cash(scenario === "new" ? 5000 : 24580)],
            ["Предприятия", scenario === "new" ? "$0" : "$10 600"],
            ["Товары", scenario === "new" ? "$0" : "$3 240"],
            ["Всего активов", scenario === "new" ? "$5 000" : "$38 420"],
          ]}
        />
      )}
      <Button
        secondary
        className="spaced"
        onClick={() => notify("Переводы отключены в дизайн-прототипе.")}
      >
        Перевести
      </Button>
    </>
  );
}
