import { create } from "zustand";
import { persist } from "zustand/middleware";
import { migrateSave } from "./migration";
import { advance, fresh, perform, type Action, type Game } from "./engine";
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
        const g = structuredClone(get().g);
        perform(g, a);
        set({ g });
      },
      tick: (m) => {
        const g = structuredClone(get().g);
        advance(g, m);
        set({ g });
      },
      reset: () => set({ g: fresh() }),
    }),
    {
      name: "crypto-wone-demo-v1",
      version: 2,
      migrate: (saved) => ({g:migrateSave((saved as {g:Game}).g)}),
      partialize: (s) => ({ g: s.g }),
    },
  ),
);
interface MiniApp {
  ready(): void;
  expand(): void;
  isVersionAtLeast(v: string): boolean;
  platform?: string;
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
      app.setHeaderColor("#000000");
      app.setBackgroundColor("#000000");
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
