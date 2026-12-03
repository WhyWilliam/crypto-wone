import {
  Component,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  Demo,
  themes,
  type Theme,
  type DemoContext,
  type Scenario,
  type SheetName,
} from "./context";
import { cash } from "./data";
import { Icon, type IconName } from "./icons";
import {
  Button,
  Coin,
  Ledger,
  Note,
  PrototypeNote,
  Row,
  Sheet,
  Tabs,
} from "./ui";
import {
  Assembly,
  Business,
  Company,
  Delivery,
  Home,
  OpenBusiness,
  Research,
  Result,
  Warehouse,
  Work,
} from "./GamePages";
import {
  Calendar,
  Catalog,
  Contracts,
  Market,
  Order,
  World,
} from "./BrowsePages";
import {
  Appearance,
  Community,
  Corporation,
  Journey,
  Negotiation,
  Profile,
  ProfileEditor,
  Settings,
  Wallet,
} from "./SocialPages";

type Preferences = { scenario: Scenario; theme: Theme; reducedMotion: boolean };
const preferenceKey = "wone-design-demo-preferences";
function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "{}");
    return {
      scenario: saved.scenario === "new" ? "new" : "owner",
      theme: Object.hasOwn(themes, saved.theme) ? saved.theme : "dark",
      reducedMotion: saved.reducedMotion === true,
    };
  } catch {
    return { scenario: "owner", theme: "dark", reducedMotion: false };
  }
}
const initialPreferences = readPreferences();
const readPath = () => window.location.hash.replace(/^#\/?/, "") || "home";
const navigation: { id: string; label: string; icon: IconName }[] = [
  { id: "home", label: "Главная", icon: "home" },
  { id: "business", label: "Бизнес", icon: "business" },
  { id: "world", label: "Мир", icon: "world" },
  { id: "catalog", label: "Каталог", icon: "catalog" },
  { id: "profile", label: "Профиль", icon: "profile" },
];
function activeTab(path: string) {
  const root = path.split("/")[0];
  if (["company", "open", "corporation"].includes(root)) return "business";
  if (["world", "delivery", "calendar"].includes(root)) return "world";
  if (["profile", "settings", "appearance", "journey", "wallet"].includes(root))
    return "profile";
  return ["home", "business"].includes(root) ? root : "catalog";
}
function page(path: string) {
  const [root, sub, object] = path.split("/");
  switch (root) {
    case "home":
      return <Home />;
    case "business":
      return <Business />;
    case "company":
      return <Company id={sub} />;
    case "open":
      return <OpenBusiness id={sub} />;
    case "market":
      return <Market selling={sub === "sell"} initialItem={object} />;
    case "work":
    case "earn":
      return <Work />;
    case "warehouse":
      return <Warehouse />;
    case "contracts":
      return <Contracts />;
    case "order":
      return <Order id={sub} />;
    case "assembly":
      return <Assembly />;
    case "world":
      if (sub === "market") return <Market />;
      if (sub === "firms")
        return object ? <Company id="workshop" /> : <Business />;
      return <World />;
    case "delivery":
      return <Delivery />;
    case "research":
      return <Research />;
    case "negotiation":
      return <Negotiation />;
    case "corporation":
      return <Corporation />;
    case "community":
      return <Community />;
    case "rankings":
      return <Community rankings />;
    case "catalog":
      return <Catalog />;
    case "calendar":
      return <Calendar />;
    case "result":
      return <Result />;
    case "wallet":
      return <Wallet />;
    case "profile":
      return sub === "edit" ? (
        <ProfileEditor />
      ) : sub === "settings" ? (
        <Settings />
      ) : (
        <Profile />
      );
    case "journey":
      return <Journey />;
    case "appearance":
      return <Appearance />;
    case "settings":
      return <Settings />;
    default:
      return <Catalog />;
  }
}

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="empty">
        <Icon name="info" size={30} />
        <h1>Не удалось открыть экран</h1>
        <p>Попробуй загрузить прототип ещё раз.</p>
        <Button onClick={() => location.reload()}>Обновить</Button>
      </div>
    ) : (
      this.props.children
    );
  }
}

type TelegramApp = {
  ready?: () => void;
  expand?: () => void;
  platform?: string;
  isVersionAtLeast?: (version: string) => boolean;
  setHeaderColor?: (color: string) => void;
  setBackgroundColor?: (color: string) => void;
  BackButton?: {
    show: () => void;
    hide: () => void;
    onClick: (handler: () => void) => void;
    offClick: (handler: () => void) => void;
  };
};

export function App() {
  const [path, setPath] = useState(readPath);
  const [scenario, setScenario] = useState<Scenario>(
    initialPreferences.scenario,
  );
  const [theme, setTheme] = useState<Theme>(initialPreferences.theme);
  const [reducedMotion, setReducedMotion] = useState(
    initialPreferences.reducedMotion,
  );
  const [sheet, openSheet] = useState<SheetName>(null);
  const [notice, setNotice] = useState("");
  const [player, setPlayer] = useState({
    name: "Алекс Север",
    bio: "Производство электроники и поставки",
    frame: "plain",
    banner: false,
  });
  const scrollPositions = useRef(new Map<string, number>());
  const currentPath = useRef(path);
  const [images, setImages] = useState("loading");
  const tab = activeTab(path);
  const focused = [
    "assembly",
    "delivery",
    "order",
    "negotiation",
    "result",
  ].includes(path.split("/")[0]);

  useEffect(() => {
    const image = new Image();
    image.onload = () => setImages("ready");
    image.onerror = () => setImages("error");
    image.src = new URL("demo/objects.webp", document.baseURI).href;
    return () => {
      image.onload = null;
      image.onerror = null;
    };
  }, []);
  useEffect(() => {
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const change = () => {
      scrollPositions.current.set(currentPath.current, scrollY);
      currentPath.current = readPath();
      setPath(currentPath.current);
      openSheet(null);
    };
    addEventListener("hashchange", change);
    return () => {
      removeEventListener("hashchange", change);
      history.scrollRestoration = previousRestoration;
    };
  }, []);
  useLayoutEffect(() => {
    window.scrollTo(0, scrollPositions.current.get(path) || 0);
  }, [path]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.dataset.motion = reducedMotion
      ? "reduced"
      : "system";
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute(
        "content",
        getComputedStyle(document.documentElement)
          .getPropertyValue("--bg")
          .trim(),
      );
    try {
      localStorage.setItem(
        preferenceKey,
        JSON.stringify({ scenario, theme, reducedMotion }),
      );
    } catch {
      /* The preview remains usable when storage is disabled. */
    }
  }, [theme, scenario, reducedMotion]);
  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 3800);
    return () => clearTimeout(timeout);
  }, [notice]);

  function go(target: string) {
    if (target === path) {
      openSheet(null);
      return;
    }
    history.pushState(
      { demoDepth: (history.state?.demoDepth || 0) + 1 },
      "",
      "#/" + target,
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  function back() {
    if (sheet) {
      openSheet(null);
      return;
    }
    if (history.state?.demoDepth) history.back();
    else go(navigation.some((item) => item.id === path) ? "home" : tab);
  }
  useEffect(() => {
    let app: TelegramApp | undefined;
    const handleBack = () => back();
    function initialize() {
      app = window.Telegram?.WebApp as TelegramApp | undefined;
      if (!app) return;
      app.ready?.();
      if (app.platform && app.platform !== "unknown") {
        app.expand?.();
        if (app.isVersionAtLeast?.("6.1")) {
          const color = getComputedStyle(document.documentElement)
            .getPropertyValue("--bg")
            .trim();
          app.setHeaderColor?.(
            app.isVersionAtLeast("6.9") ? color : "bg_color",
          );
          app.setBackgroundColor?.(color);
          if (path === "home" && !sheet) app.BackButton?.hide();
          else app.BackButton?.show();
          app.BackButton?.onClick(handleBack);
        }
      }
    }
    const sdk = document.querySelector('script[src*="telegram.org/js"]');
    initialize();
    if (!app) sdk?.addEventListener("load", initialize, { once: true });
    return () => {
      sdk?.removeEventListener("load", initialize);
      app?.BackButton?.offClick(handleBack);
    };
  }, [path, sheet, theme]);

  const context: DemoContext = {
    go,
    back,
    scenario,
    setScenario,
    sheet,
    openSheet,
    theme,
    setTheme,
    reducedMotion,
    setReducedMotion,
    player,
    setPlayer,
    notify: (message) =>
      setNotice(
        message ||
          "Это демонстрация интерфейса. Игровая операция не выполнялась.",
      ),
  };
  return (
    <Demo.Provider value={context}>
      <div
        className={"app-shell " + (focused ? "focused" : "")}
        data-images={images}
      >
        <header className="app-chrome">
          <button
            className="icon-button"
            aria-label="О демонстрации"
            onClick={() => openSheet("settings")}
          >
            <Icon name="info" size={20} />
          </button>
          <button className="wordmark" onClick={() => go("home")}>
            WONE<span>Дизайн-прототип</span>
          </button>
          <button
            className="icon-button"
            aria-label="Настройки демонстрации"
            onClick={() => openSheet("settings")}
          >
            <Icon name="more" size={22} />
          </button>
        </header>
        <main id="main-content">
          <Boundary key={path}>
            <div className="page-enter" key={path}>
              {page(path)}
            </div>
          </Boundary>
        </main>
        {!focused && (
          <nav className="bottom-nav" aria-label="Основная навигация">
            {navigation.map((item) => (
              <button
                key={item.id}
                aria-current={tab === item.id ? "page" : undefined}
                onClick={() => go(item.id)}
              >
                <Icon name={item.icon} size={24} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        )}
        {sheet && (
          <Sheet
            title={
              {
                wallet: "Игровой кошелёк",
                premium: "Премиум-монеты",
                settings: "Демонстрация",
                assets: "Мои активы",
                filters: "Фильтры",
                notifications: "Уведомления",
              }[sheet]
            }
            close={() => openSheet(null)}
          >
            {sheet === "settings" ? (
              <>
                <Note>
                  Просмотр нового оформления WONE. Данные и игровые операции
                  тестовые.
                </Note>
                <SectionlessScenario scenario={scenario} change={setScenario} />
                <div className="group spaced">
                  <Row
                    icon="sun"
                    title="Оформление"
                    detail={themes[theme]}
                    onClick={() => go("appearance")}
                  />
                  <Row
                    icon="settings"
                    title="Все настройки"
                    onClick={() => go("settings")}
                  />
                  <Row
                    icon="bell"
                    title="Пример уведомлений"
                    onClick={() => openSheet("notifications")}
                  />
                </div>
                <PrototypeNote />
              </>
            ) : sheet === "premium" ? (
              <>
                <div className="premium-total">
                  <Coin />
                  <strong>{scenario === "new" ? "120" : "350"}</strong>
                </div>
                <p>Монеты для оформления профиля и компании.</p>
                <div className="group">
                  <Row
                    icon="edit"
                    title="Оформление профиля"
                    detail="Рамки и обложка"
                    onClick={() => go("profile/edit")}
                  />
                  <Row
                    icon="sun"
                    title="Темы интерфейса"
                    onClick={() => go("appearance")}
                  />
                </div>
                <Note>
                  Показан пример кошелька. Покупки и списание монет отключены.
                </Note>
              </>
            ) : sheet === "assets" || sheet === "wallet" ? (
              <>
                <div className="wallet-summary">
                  <small>
                    {sheet === "assets" ? "Общий капитал" : "Доступно"}
                  </small>
                  <strong>
                    {cash(
                      scenario === "new"
                        ? 5000
                        : sheet === "assets"
                          ? 38420
                          : 24580,
                    )}
                  </strong>
                </div>
                <Ledger
                  items={
                    scenario === "new"
                      ? [
                          ["Свободные средства", "$5 000"],
                          ["Предприятия и товары", "$0"],
                        ]
                      : [
                          ["Свободные средства", "$24 580"],
                          ["Предприятия", "$10 600"],
                          ["Товары", "$3 240"],
                        ]
                  }
                />
                <Button onClick={() => go("wallet")}>История операций</Button>
                <p className="helper center">
                  Игровые доллары · тестовый баланс
                </p>
              </>
            ) : sheet === "filters" ? (
              <FilterForm close={() => openSheet(null)} />
            ) : (
              <div className="group">
                <Row
                  image="packages"
                  title="Поставка прибыла"
                  detail="12 деталей на складе"
                  onClick={() => go("warehouse")}
                />
                <Row
                  icon="chat"
                  title="Предложение от Atlas"
                  detail="Обсудить регулярные поставки"
                  onClick={() => go("negotiation")}
                />
                <Row
                  icon="research"
                  title="Открыто исследование"
                  detail="Точная пайка"
                  onClick={() => go("research")}
                />
              </div>
            )}
          </Sheet>
        )}
        {notice && (
          <div className="toast" role="status">
            <Icon name="info" size={19} />
            <span>{notice}</span>
            <button
              aria-label="Скрыть уведомление"
              className="icon-button"
              onClick={() => setNotice("")}
            >
              <Icon name="close" size={17} />
            </button>
          </div>
        )}
      </div>
    </Demo.Provider>
  );
}
function SectionlessScenario({
  scenario,
  change,
}: {
  scenario: Scenario;
  change: (scenario: Scenario) => void;
}) {
  return (
    <div className="scenario-setting">
      <h3>Состояние главной</h3>
      <Tabs
        items={["Первый вход", "Есть бизнес"]}
        value={scenario === "new" ? 0 : 1}
        onChange={(value) => change(value === 0 ? "new" : "owner")}
      />
    </div>
  );
}
function FilterForm({ close }: { close: () => void }) {
  const [region, setRegion] = useState("Центральный район"),
    [availability, setAvailability] = useState(true);
  return (
    <>
      <label className="field-label">
        Регион
        <select
          value={region}
          onChange={(event) => setRegion(event.target.value)}
        >
          <option>Центральный район</option>
          <option>Северная долина</option>
          <option>Восточный порт</option>
        </select>
      </label>
      <label className="toggle-row">
        <span>В наличии</span>
        <input
          type="checkbox"
          checked={availability}
          onChange={(event) => setAvailability(event.target.checked)}
        />
      </label>
      <Note>
        Предпросмотр фильтров. Витрина использует один тестовый набор товаров.
      </Note>
      <Button onClick={close}>Готово</Button>
    </>
  );
}
