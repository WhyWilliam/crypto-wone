import {
  Component,
  type ReactNode,
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
} from "motion/react";
import {
  Activity,
  ArrowRightLeft,
  Check,
  CircleAlert,
  Clock3,
  Globe2,
  House,
  UserRound,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import { dayTime } from "./catalog";
import { type Action } from "./engine";
const Economy = lazy(() =>
  import("./economy").then((m) => ({ default: m.Economy })),
);
const Market = lazy(() =>
  import("./exchangeWorld").then((m) => ({ default: m.Market })),
);
const RegionPage = lazy(() =>
  import("./exchangeWorld").then((m) => ({ default: m.RegionPage })),
);
const OrderBook = lazy(() =>
  import("./exchangeWorld").then((m) => ({ default: m.OrderBook })),
);
const Science = lazy(() =>
  import("./exchangeWorld").then((m) => ({ default: m.Science })),
);
import { Exchange, Home, World } from "./finance";
const Community = lazy(() =>
  import("./social").then((m) => ({ default: m.Community })),
);
const Profile = lazy(() =>
  import("./social").then((m) => ({ default: m.Profile })),
);
import { buzz, telegram, useGame, saveIssue } from "./state";
import { Mark } from "./visuals";
import "./style.css";
import "./expansion.css";
import "./earn.css";
import "./winter.css";
import { PlayerAvatar, useTelegramIdentity } from "./identity";
import { Snowfall } from "./winter";
const Earn = lazy(() => import("./earn").then((m) => ({ default: m.Earn })));
import { Operations } from "./operations";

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
  ["earn", "Заработок", Zap],
  ["exchange", "Биржа", ArrowRightLeft],
  ["world", "Мир", Globe2],
  ["community", "Сообщество", UsersRound],
  ["profile", "Профиль", UserRound],
] as const;
const read = () => window.location.hash.slice(1).replace(/^\//, "") || "home";
function App() {
  const reduced = useReducedMotion();
  const identity = useTelegramIdentity();
  const { g, act: dispatch } = useGame(),
    [path, setPath] = useState(read),
    [notice, setNotice] = useState<{ msg: string; error: boolean } | null>(
      null,
    );
  const lastAction = useRef({ key: "", at: 0 });
  const lastNotice = useRef({ msg: "", at: -Infinity });
  function showNotice(msg: string, error: boolean) {
    if (!useGame.getState().g.notices) return;
    const now = performance.now();
    const prior = lastNotice.current;
    if (now - prior.at < (prior.msg === msg ? 6000 : error ? 550 : 2500))
      return;
    lastNotice.current = { msg, at: now };
    setNotice({ msg, error });
  }
  const [root, sub, object] = path.split("/"),
    tab = nav.some((a) => a[0] === root) ? root : "home";
  useEffect(() => {
    const change = () => {
      setPath(read());
      setNotice(null);
      window.scrollTo(0, 0);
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
  function go(p: string) {
    buzz();
    window.location.hash = "/" + p;
  }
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
    <MotionConfig reducedMotion="user">
      <div className={g.frost ? undefined : "without-frost"}>
        {g.snow && <Snowfall />}
        <header className={tab === "home" ? "home-header" : undefined}>
          <div className="topbar">
            <button
              onClick={() => go("home")}
              className="brand"
              aria-label="CRYPTO WONE — главная"
            >
              <Mark />
              <span>
                CRYPTO <b>WONE</b>
              </span>
            </button>
            <div className="headerRight">
              <span className="demo">
                <span />
                Демо-режим
              </span>
              <button
                className="account"
                aria-label="Открыть профиль"
                onClick={() => go("profile")}
              >
                <PlayerAvatar identity={identity} />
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
          {tab !== "home" && (
            <div className="sessionline">
              <span>
                <Activity size={14} /> Экономический симулятор
              </span>
              <span>
                <Clock3 size={13} /> {dayTime(g.min)}
              </span>
            </div>
          )}
          <PageBoundary key={path}>
            <Suspense
              fallback={
                <div className="skeleton" aria-label="Загрузка раздела" />
              }
            >
              <motion.div
                key={path}
                initial={reduced ? false : { opacity: 0, y: 7 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 0.61, 0.36, 1] }}
              >
                {tab === "home" ? (
                  <Home {...props} />
                ) : tab === "earn" ? (
                  <Earn {...props} />
                ) : tab === "exchange" ? (
                  <Exchange
                    {...props}
                    selected={sub !== undefined ? Number(sub) : 0}
                  />
                ) : tab === "world" ? (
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
                    <World go={go} />
                  )
                ) : tab === "community" ? (
                  <Community {...props} />
                ) : (
                  <Profile {...props} settings={sub === "settings"} />
                )}
              </motion.div>
            </Suspense>
          </PageBoundary>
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
        <AnimatePresence>
          {notice && (
            <motion.div
              key={notice.msg}
              role="status"
              className="toast"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -9 }}
            >
              {notice.error ? <CircleAlert size={16} /> : <Check size={16} />}{" "}
              {notice.msg}
              <button
                className="iconbtn"
                aria-label="Скрыть"
                onClick={() => setNotice(null)}
              >
                <X size={15} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
