import { createContext, useContext } from "react";

export const themes = {
  dark: "Графит",
  amoled: "AMOLED",
  light: "Снег",
  ocean: "Океан",
  emerald: "Изумруд",
  violet: "Фиолет",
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
