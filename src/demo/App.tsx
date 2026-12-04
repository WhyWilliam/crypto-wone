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
import { cash, workplace } from "./data";
import { Icon, type IconName } from "./icons";
import {
  Balance,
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
  OpenBusiness,
  Research,
  Result,
  Warehouse,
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

import { Dashboard } from "./Dashboard";
import { BrandMark, Guide, useWelcomeGuide } from "./Guide";
import { Workstation } from "./Workstation";

type Preferences = { scenario: Scenario; theme: Theme; reducedMotion: boolean };
const preferenceKey = "wone-workplace-demo-v1";
function readPreferences(): Preferences {
  try {
    const saved = JSON.parse(localStorage.getItem(preferenceKey) || "{}");
    return {
      scenario: saved.scenario === "owner" ? "owner" : "new",
      theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
      reducedMotion: saved.reducedMotion === true,
    };
  } catch {
    return { scenario: "new", theme: document.documentElement.dataset.theme === "light" ? "light" : "dark", reducedMotion: false };
  }
}
const initialPreferences = readPreferences();
const readPath = () => window.location.hash.startsWith("#/") ? window.location.hash.slice(2) || "home" : "home";
const navigation: { id: string; label: string; icon: IconName }[] = [
  { id: "home", label: "Главная", icon: "home" },
  { id: "business", label: "Бизнес", icon: "business" },
  { id: "world", label: "Мир", icon: "world" },
  { id: "catalog", label: "Каталог", icon: "catalog" },
  { id: "profile", label: "Профиль", icon: "profile" },
];
function activeTab(path: string) {
  const root = path.split("/")[0];
  if (["work", "earn"].includes(root)) return "home";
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
      return <Dashboard />;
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
      return <Workstation />;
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
  colorScheme?: Theme;
  themeParams?: { bg_color?: string };
  onEvent?: (event: string, handler: () => void) => void;
  offEvent?: (event: string, handler: () => void) => void;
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
  const guide = useWelcomeGuide();
  const [path, setPath] = useState(readPath);
  const [scenario, setScenario] = useState<Scenario>(
    initialPreferences.scenario,
  );
  const [theme, applyTheme] = useState<Theme>(initialPreferences.theme);
  const ownTheme = useRef(false);
  function setTheme(value: Theme) {
    ownTheme.current = true;
    try { localStorage.setItem("wone-theme", value); } catch {}
    applyTheme(value);
  }
  const [day, setDay] = useState(() => new Date().toDateString());
  useEffect(() => {
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
    const refresh = () => setDay(new Date().toDateString());
    const timer = setTimeout(refresh, midnight.getTime() - Date.now());
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [day]);
  const [shift, setShift] = useState(() => {
    const initial = { payouts: [] as { time: number; balance: number }[], employer: 0, task: 0, progress: 0, assembling: false, earned: 0, dailyEarned: 0, day };
    try {
      const saved = JSON.parse(localStorage.getItem(preferenceKey) || "{}").shift;
      if (saved && Number.isInteger(saved.employer) && workplace.employers[saved.employer] &&
          Number.isInteger(saved.task) && saved.task >= 0 && saved.task <= workplace.tasks.length &&
          Number.isInteger(saved.progress) && saved.progress >= 0 && saved.progress < workplace.steps &&
          Number.isSafeInteger(saved.earned) && saved.earned >= 0 && typeof saved.assembling === "boolean")
        return { ...initial, ...saved,
          payouts: Array.isArray(saved.payouts) ? saved.payouts.filter((entry: {time: number; balance: number} | null) =>
            entry && Number.isFinite(entry.time) && Number.isSafeInteger(entry.balance) && entry.balance >= 0) : [],
          dailyEarned: Number.isSafeInteger(saved.dailyEarned) ? saved.dailyEarned : saved.earned,
        } as typeof initial;
    } catch {}
    return initial;
  });
  useLayoutEffect(() => {
    setShift(previous => previous.day === day ? previous :
      { ...previous, day, task: 0, progress: 0, assembling: false, dailyEarned: 0 });
  }, [day]);
  function assemble() {
    const time = Date.now();
    setShift(previous => {
      const task = workplace.tasks[previous.task];
      if (scenario !== "owner" || !task) return previous;
      if (!previous.assembling) return { ...previous, assembling: true };
      const progress = previous.progress + 1;
      if (progress < workplace.steps) return { ...previous, progress };
      const reward = workplace.employers[previous.employer].reward + task.extra;
      return { ...previous, task: previous.task + 1, progress: 0, assembling: false,
        payouts: [...previous.payouts.filter(entry => entry.time >= time - 32 * 86400000), { time, balance: workplace.balance + previous.earned + reward }],
        earned: previous.earned + reward, dailyEarned: previous.dailyEarned + reward };
    });
  }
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
  useLayoutEffect(() => {
    document.documentElement.style.colorScheme = theme;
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
        JSON.stringify({ scenario, reducedMotion, shift }),
      );
    } catch {
      /* The preview remains usable when storage is disabled. */
    }
  }, [theme, scenario, reducedMotion, shift]);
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
    if (guide.state === "open") { guide.close(); return; }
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
    function syncTheme() {
      if (ownTheme.current || !app || app.platform === "unknown") return;
      try { if (["dark", "light"].includes(localStorage.getItem("wone-theme") || "")) return; } catch {}
      if (app.colorScheme === "dark" || app.colorScheme === "light") applyTheme(app.colorScheme);
    }
    function initialize() {
      app = window.Telegram?.WebApp as TelegramApp | undefined;
      if (!app) return;
      syncTheme();
      app.onEvent?.("themeChanged", syncTheme);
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
      app?.offEvent?.("themeChanged", syncTheme);
      app?.BackButton?.offClick(handleBack);
    };
  }, [path, sheet, theme, guide.state]);

  if (guide.state === "checking") return <div className="guide-loading" role="status" aria-label="Загрузка"><BrandMark /></div>;
  if (guide.state === "open") return <Guide close={guide.close} />;

  const context: DemoContext = {
    go,
    openGuide: guide.open,
    back,
    shift,
    assemble,
    selectEmployer: (employer) => setShift(previous => employer === previous.employer ? previous :
      { ...previous, employer, task: 0, progress: 0, assembling: false }),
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
          <div className="chrome-inner">
            <button className="brand" aria-label="WONE · Главная" onClick={() => go("home")}>
              <BrandMark />
            </button>
            <div className="header-controls">
              <Balance />
              <button className="theme-toggle" aria-label="Сменить тему" aria-pressed={theme === "light"}
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}>
                <Icon name="sun" size={20} /><Icon name="moon" size={20} />
              </button>
            </div>
          </div>
        </header>
        <main id="main-content" className={["home", "work", "earn"].includes(path) ? "work-main" : "inner-main"}>
          <Boundary key={path}>
            <div className="page-enter" key={path}>
              {page(path)}
            </div>
          </Boundary>
        </main>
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
                  <strong>{workplace.coins}</strong>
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
                  <small className={sheet === "assets" ? "pixel-label" : undefined}>
                    {sheet === "assets" ? "АКТИВЫ" : "Доступно"}
                  </small>
                  <strong>
                    {cash(workplace.balance + shift.earned)}
                  </strong>
                </div>
                <Ledger items={[
                  ["Стартовый баланс", cash(workplace.balance)],
                  ["Выплаты за заказы", cash(shift.earned)],
                ]} />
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
        items={["Без работы", "Устроен"]}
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
