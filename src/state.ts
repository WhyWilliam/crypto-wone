import { create } from "zustand";
import { persist } from "zustand/middleware";
import { freshTap, migrateTap } from "./tap";
import { migrateSave } from "./migration";
import {
  advance,
  fresh,
  perform,
  settleModule,
  type Action,
  type Game,
} from "./engine";
export let saveIssue = "";
function cloneSave<T>(value: T): T {
  return typeof structuredClone === "function"
    ? structuredClone(value)
    : (JSON.parse(JSON.stringify(value)) as T);
}
export const useGame = create<{
  g: Game;
  tick: (m: number) => void;
  act: (a: Action) => void;
  reset: () => void;
}>()(
  persist(
    (set, get) => ({
      g: fresh(),
      act: (a) => {
        if (saveIssue) throw Error(saveIssue);
        const g = cloneSave(get().g);
        settleModule(g);
        perform(g, a);
        set({ g });
      },
      tick: (m) => {
        if (saveIssue) return;
        const { history, equity, ...data } = get().g;
        const g = {
          ...cloneSave(data),
          history: [...history],
          equity: [...equity],
        };
        settleModule(g);
        advance(g, m);
        set({ g });
      },
      reset: () => {
        saveIssue = "";
        localStorage.removeItem("crypto-wone-backup-v1");
        set({ g: fresh() });
      },
    }),
    {
      name: "crypto-wone-demo-v1",
      version: 9,
      onRehydrateStorage: () => (_state, error) => {
        saveIssue = error
          ? "Сохранение не прочитано. Исходные данные сохранены. Освободите место или откройте игру в совместимой версии."
          : "";
      },
      migrate: (saved, version) => {
        const addMining = (game: Game): Game => ({
          ...game,
          farmCoins: {},
          tap: { ...freshTap(), ...game.tap },
        });
        if (version === 8) return { g: addMining((saved as { g: Game }).g) };
        const addCatalog = (game: Game) => ({
          g: {
            ...addMining(game),
            nextBulkRepair: 0,
            shareHistory: [],
            shares: fresh().shares.map((_, i) => game.shares?.[i] ?? 0),
          },
        });
        if (version === 7) return addCatalog((saved as { g: Game }).g);
        const normalize = (game: Game): { g: Game } => ({
          g: {
            ...addCatalog(addMarket(game).g).g,
            initialCapital:
              game.history.find((entry) => entry.label === "Стартовый капитал")
                ?.value ?? 100000,
            shares: fresh().shares.map((_, index) => game.shares?.[index] ?? 0),
            firms: game.firms.map((firm) => ({ ...firm, autoSell: false })),
          },
        });
        const addMarket = (game: Game) => ({
          g: { ...game, frost: true, customCoins: [], dividends: 0 },
        });
        if (version === 6)
          return addCatalog(addMarket((saved as { g: Game }).g).g);
        if (version === 5) return normalize((saved as { g: Game }).g);
        if (version === 4)
          return normalize({ ...(saved as { g: Game }).g, snow: true });
        if (version === 2 || version === 3) {
          const old = (saved as { g: Game }).g;
          return normalize({ ...fresh(), ...old, tap: migrateTap(old.tap) });
        }
        if (version !== 1) throw Error("Неизвестная версия сохранения.");
        // Preserve the original v1 payload before Zustand writes the upgraded save.
        const raw = localStorage.getItem("crypto-wone-demo-v1");
        if (raw && !localStorage.getItem("crypto-wone-backup-v1"))
          localStorage.setItem("crypto-wone-backup-v1", raw);
        return normalize(migrateSave((saved as { g: Game }).g));
      },
      partialize: (s) => ({ g: s.g }),
    },
  ),
);
export interface TelegramUser {
  first_name?: string;
  last_name?: string;
  username?: string;
  photo_url?: string;
}

interface MiniApp {
  BackButton?: { show():void; hide():void; onClick(fn:()=>void):void; offClick(fn:()=>void):void };
  ready(): void;
  expand(): void;
  isVersionAtLeast(v: string): boolean;
  platform?: string;
  initDataUnsafe?: { user?: TelegramUser };
  setHeaderColor(c: string): void;
  setBackgroundColor(c: string): void;
  HapticFeedback?: { impactOccurred(s: string): void };
}
declare global {
  interface Window {
    Telegram?: { WebApp?: MiniApp };
  }
}
export function telegram() {
  const app = window.Telegram?.WebApp;
  if (!app) return false;
  app.ready();
  if (app.platform && app.platform !== "unknown") {
    app.expand();
    if (app.isVersionAtLeast("6.1")) {
      app.setHeaderColor(app.isVersionAtLeast("6.9") ? document.documentElement.style.getPropertyValue("--bg") || "#17191D" : "bg_color");
      app.setBackgroundColor(document.documentElement.style.getPropertyValue("--bg") || "#17191D");
    }
  }
  return true;
}
export function buzz() {
  const app = window.Telegram?.WebApp;
  if (
    app?.platform &&
    app.platform !== "unknown" &&
    app.isVersionAtLeast("6.1") &&
    useGame.getState().g.haptic
  )
    app.HapticFeedback?.impactOccurred("light");
}
