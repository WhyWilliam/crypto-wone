import { createContext, useContext } from "react";

export const themes = {
  dark: "Тёмная",
  light: "Светлая",
} as const;
export type Theme = keyof typeof themes;
export type Scenario = "new" | "owner";
export type SheetName =
  | "wallet"
  | "premium"
  | "settings"
  | "assets"
  | "filters"
  | "notifications"
  | null;
export type DemoContext = {
  openGuide: () => void;
  shift: { payouts: { time: number; balance: number }[]; employer: number; task: number; progress: number; assembling: boolean; earned: number; dailyEarned: number; day: string };
  selectEmployer: (index: number) => void;
  assemble: () => void;
  go: (path: string) => void;
  back: () => void;
  scenario: Scenario;
  setScenario: (value: Scenario) => void;
  sheet: SheetName;
  openSheet: (value: SheetName) => void;
  notify: (message?: string) => void;
  theme: Theme;
  setTheme: (theme: Theme) => void;
  reducedMotion: boolean;
  setReducedMotion: (value: boolean) => void;
  player: { name: string; bio: string; frame: string; banner: boolean };
  setPlayer: (value: DemoContext["player"]) => void;
};
export const Demo = createContext<DemoContext | null>(null);
export function useDemo() {
  const value = useContext(Demo);
  if (!value) throw new Error("Demo provider missing");
  return value;
}
