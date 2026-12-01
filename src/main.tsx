import {
  Component,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import {
  Bell,
  BriefcaseBusiness,
  LayoutGrid,
  Layers3,
  ChevronLeft,
  Palette,
  Check,
  CircleAlert,
  Globe2,
  House,
  UserRound,
  X,
} from "lucide-react";
import { money } from "./catalog";
import { capital, hourly } from "./engine";
import { CapitalCard } from "./capitalCard";
import { History } from "./ui";
import { News } from "./overview";
import { Appearance, useApplyLook } from "./appearance";
import { ProfileEditor } from "./profileEditor";
import { Calendar, Catalog, Dashboard, Jobs } from "./hub";
import { type Action } from "./engine";
import { Economy } from "./economy";
import { Earn } from "./earn";
import { Market, RegionPage, OrderBook, Science } from "./exchangeWorld";
import { Exchange, Analytics, World } from "./finance";
import { Community, Profile } from "./social";
import { buzz, telegram, useGame, saveIssue } from "./state";
import { Mark } from "./visuals";
import "./style.css";
import "./expansion.css";
import "./earn.css";
import "./winter.css";

import { Snowfall } from "./winter";
import { Operations } from "./operations";
import "./interface.css";

class PageBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed)
      return (
        <section className="panel">
          <h1>Раздел не загрузился</h1>
          <p>Попробуй снова открыть раздел.</p>
          <button className="outline" onClick={() => window.location.reload()}>
            Перезагрузить
          </button>
        </section>
      );
    return this.props.children;
  }
}

const nav = [
  ["home", "Главная", House],
  ["business", "Бизнес", BriefcaseBusiness],
  ["world", "Мир", Globe2],
  ["catalog", "Каталог", LayoutGrid],
  ["profile", "Профиль", UserRound],
] as const;
const read = () => window.location.hash.slice(1).replace(/^\//, "") || "home";
function section(path: string) {
  const [root, sub] = path.split("/");
  if (root === "world" && sub === "firms") return "business";
  if (
    root === "world" &&
    ["market", "mining", "science", "orders", "realty"].includes(sub)
  )
    return "catalog";
  if (root === "wallet") return "profile";
  return nav.some(([id]) => id === root) ? root : "catalog";
}
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
function subscribeMotion(listener: () => void) {
  motionPreference.addEventListener("change", listener);
  return () => motionPreference.removeEventListener("change", listener);
}
function App() {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => motionPreference.matches,
  );
  const look = useApplyLook();
  const [feed, setFeed] = useState(false);
  const scroll = useRef(new Map<string, number>());
  const currentPath = useRef(read());
  const { g, act: dispatch } = useGame(),
    [path, setPath] = useState(read),
    [notice, setNotice] = useState<{
      msg: string;
      error: boolean;
      id: number;
    } | null>(null);
  const noticeId = useRef(0);
  const lastAction = useRef({ key: "", at: 0 });
  const lastNotice = useRef({ msg: "", at: -Infinity });
  function showNotice(msg: string, error: boolean) {
    if (!useGame.getState().g.notices) return;
    const now = performance.now();
    const prior = lastNotice.current;
    if (now - prior.at < (prior.msg === msg ? 6000 : error ? 550 : 2500))
      return;
    lastNotice.current = { msg, at: now };
    setNotice({ msg, error, id: ++noticeId.current });
  }
  const [root, sub, object] = path.split("/"),
    tab = section(path);
  useEffect(() => {
    const restoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const change = () => {
      scroll.current.set(currentPath.current, window.scrollY);
      currentPath.current = read();
      setFeed(false);
      setPath(currentPath.current);
      setNotice(null);
    };
    window.addEventListener("hashchange", change);
    if (!telegram())
      document
        .querySelector('script[src*="telegram.org/js"]')
        ?.addEventListener("load", telegram, { once: true });
    const collapse = () =>
      document.documentElement.classList.toggle("compact", window.scrollY > 80);
    window.addEventListener("scroll", collapse, { passive: true });
    const refreshModule = () => {
      if (document.visibilityState === "visible") useGame.getState().tick(0);
    };
    refreshModule();
    document.addEventListener("visibilitychange", refreshModule);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        const s = useGame.getState();
        s.tick(1);
      }
    }, 1000);
    return () => {
      history.scrollRestoration = restoration;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshModule);
      window.removeEventListener("scroll", collapse);
      document.documentElement.classList.remove("compact");
      window.removeEventListener("hashchange", change);
    };
  }, []);
  useEffect(() => {
    if (!notice) return;
    const id = setTimeout(() => setNotice(null), 3400);
    return () => clearTimeout(id);
  }, [notice]);
  useLayoutEffect(() => {
    if (path === "profile/awards")
      document.getElementById("awards")?.scrollIntoView();
    else window.scrollTo(0, scroll.current.get(path) || 0);
  }, [path]);
  function go(p: string, replace = false) {
    if (p === path) return;
    buzz();
    const depth = history.state?.woneDepth || 0;
    if (replace) history.replaceState({ woneDepth: depth }, "", "#/" + p);
    else
      history.pushState({ woneDepth: depth + 1, previous: path }, "", "#/" + p);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }
  function back() {
    if (history.state?.woneDepth) history.back();
    else go(path === tab ? "home" : tab);
  }
  useEffect(() => {
    let button: NonNullable<
      NonNullable<typeof window.Telegram>["WebApp"]
    >["BackButton"];
    const onBack = () => {
      const dialog = document.querySelector("dialog[open]");
      if (dialog)
        dialog.dispatchEvent(new Event("cancel", { cancelable: true }));
      else back();
    };
    function bind() {
      const app = window.Telegram?.WebApp;
      if (!app?.BackButton || !app.isVersionAtLeast("6.1")) return;
      button = app.BackButton;
      if (path === "home" && !feed) button.hide();
      else button.show();
      button.onClick(onBack);
    }
    const sdk = document.querySelector('script[src*="telegram.org/js"]');
    bind();
    if (!button) sdk?.addEventListener("load", bind, { once: true });
    return () => {
      sdk?.removeEventListener("load", bind);
      button?.offClick(onBack);
    };
  }, [path, feed]);
  function act(type: string, i = 0, q = 1, text = "") {
    try {
      const key = JSON.stringify([type, i, q, text]),
        now = performance.now();
      if (
        type !== "tap" &&
        lastAction.current.key === key &&
        now - lastAction.current.at < 320
      )
        return false;
      dispatch({
        type,
        i,
        q,
        text,
        requestId: crypto.randomUUID?.() ?? Date.now() + "-" + Math.random(),
      } as Action);
      lastAction.current = { key, at: now };
      buzz();
      if (type === "notices") setNotice(null);
      if (
        ["deliver", "newFirm", "build", "sellRoom", "collectiveOrder"].includes(
          type,
        )
      )
        showNotice(useGame.getState().g.history[0].label, false);
      return true;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Операция не выполнена.";
      if (!document.querySelector("dialog[open]")) showNotice(msg, true);
      window.dispatchEvent(new CustomEvent("game-error", { detail: msg }));
      return false;
    }
  }
  const props = { g, act, go };
  return (
    <MotionConfig reducedMotion={look.motion === "off" ? "always" : "user"}>
      <div className={g.frost ? undefined : "without-frost"}>
        {g.snow && !reduced && look.motion !== "off" && <Snowfall />}
        <header className="app-header">
          <div className="topbar">
            <div className="brand-group">
              <button
                onClick={() => go("home")}
                className="brand"
                aria-label="WONE — главная"
              >
                <span className="logo-tile">
                  <Mark size={24} />
                </span>
                <b>WONE</b>
              </button>
              <span className="brand-context">Экономический симулятор</span>
            </div>
            <div className="headerRight">
              <button
                className="balance-pill"
                onClick={() => go("wallet")}
                aria-label="Открыть кошелёк"
              >
                <Layers3 size={16} />
                {g.cashHidden ? "••••" : money(g.cash)} W
              </button>
              <button
                className="round-control"
                aria-label="События и уведомления"
                onClick={() => setFeed(true)}
              >
                <Bell size={18} />
              </button>
              <button
                className="round-control header-look"
                aria-label="Оформление приложения"
                onClick={() => go("profile/appearance")}
              >
                <Palette size={18} />
              </button>
            </div>
          </div>
        </header>
        <main>
          {saveIssue && (
            <div role="alert" className="panel">
              {saveIssue}
            </div>
          )}
          {path !== tab && (
            <button className="route-back" onClick={back}>
              <ChevronLeft size={17} />
              Назад
            </button>
          )}
          <PageBoundary key={path}>
            <motion.div
              initial={reduced || look.motion === "off" ? false : { y: 5 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
            >
              {root === "home" ? (
                <Dashboard {...props} />
              ) : root === "business" ? (
                <Operations {...props} business property={false} />
              ) : root === "catalog" ? (
                <Catalog go={go} />
              ) : root === "jobs" ? (
                <Jobs {...props} />
              ) : root === "analytics" ? (
                <Analytics {...props} />
              ) : root === "calendar" ? (
                <Calendar {...props} />
              ) : root === "wallet" ? (
                <div className="narrow-screen">
                  <h1>Кошелёк</h1>
                  <CapitalCard
                    cash={g.cash}
                    capital={capital(g)}
                    income={hourly(g).reduce((a, b) => a + b, 0)}
                    hidden={g.cashHidden}
                    duration="с начала игры"
                    changePercent={
                      g.initialCapital
                        ? (capital(g) / g.initialCapital - 1) * 100
                        : null
                    }
                    onPrivacy={() => act("privacy")}
                  />
                  <section className="settings-box">
                    <h2>История операций</h2>
                    <History g={g} />
                  </section>
                </div>
              ) : root === "earn" ? (
                <Earn {...props} />
              ) : root === "exchange" ? (
                <Exchange
                  {...props}
                  selected={sub !== undefined ? Number(sub) : 0}
                />
              ) : root === "world" ? (
                sub === "realty" || sub === "firms" ? (
                  <Operations
                    {...props}
                    property={sub === "realty"}
                    objectId={Number(object)}
                  />
                ) : sub === "regions" ? (
                  <RegionPage {...props} />
                ) : sub === "market" ? (
                  <Market {...props} />
                ) : sub === "orders" ? (
                  <OrderBook {...props} />
                ) : sub === "science" ? (
                  <Science {...props} />
                ) : sub === "mining" ? (
                  <Economy {...props} />
                ) : (
                  <World {...props} />
                )
              ) : root === "community" ? (
                <Community
                  {...props}
                  initialTab={sub === "friends" ? 1 : sub === "corp" ? 2 : 0}
                />
              ) : root === "profile" && sub === "appearance" ? (
                <Appearance />
              ) : root === "profile" && sub === "edit" ? (
                <ProfileEditor
                  close={() =>
                    history.state?.previous === "profile"
                      ? history.back()
                      : go("profile", true)
                  }
                />
              ) : (
                <Profile {...props} settings={sub === "settings"} />
              )}
            </motion.div>
          </PageBoundary>
          {(root === "exchange" || root === "analytics") && (
            <footer>
              <span>CRYPTO WONE · Игровая экономика</span>
              <a
                href="https://www.tradingview.com/"
                target="_blank"
                rel="noreferrer"
              >
                Lightweight Charts™ by TradingView
              </a>
            </footer>
          )}
        </main>
        <nav aria-label="Основная навигация">
          {nav.map(([id, name, Icon]) => (
            <button
              key={id}
              aria-current={tab === id ? "page" : undefined}
              onClick={() => go(id)}
              type="button"
            >
              {tab === id && (
                <motion.span
                  layoutId="current-tab"
                  className="navpill"
                  transition={
                    reduced
                      ? { duration: 0 }
                      : { type: "spring", stiffness: 350, damping: 31 }
                  }
                />
              )}
              <Icon size={18} />
              <span>{name}</span>
            </button>
          ))}
        </nav>
        {feed && <News g={g} close={() => setFeed(false)} />}
        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice.id}
              role="status"
              className="toast"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -9 }}
            >
              {notice.error ? <CircleAlert size={16} /> : <Check size={16} />}{" "}
              <span className="toast-message">{notice.msg}</span>
              <button
                className="iconbtn"
                aria-label="Скрыть"
                onClick={() => setNotice(null)}
              >
                <X size={15} />
              </button>
              <span className="toast-timer" aria-hidden="true" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
