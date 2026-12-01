import { useLayoutEffect, useState, type CSSProperties } from "react";
import { create } from "zustand";
import { Check, ImagePlus, Monitor, RotateCcw } from "lucide-react";
import { preparePhoto } from "./capitalCard";
import { Mark } from "./visuals";

export const themes = {
  graphite: ["Графит", "#17191D", "#30333A", "#BFC5CF"],
  amoled: ["AMOLED", "#000000", "#222222", "#FFFFFF"],
  snow: ["Снег", "#F0F0F2", "#FFFFFF", "#333333"],
  ocean: ["Океан", "#101B2A", "#20344B", "#65AAFF"],
  emerald: ["Изумруд", "#101D18", "#20352B", "#51D49B"],
  violet: ["Фиолет", "#1B1525", "#322640", "#B69AFF"],
} as const;
type Theme = keyof typeof themes;
export const landscapes = [
  ["Горы", "./card-alpine.webp"],
  ["Океан", "./card-ocean.webp"],
  ["Сакура", "./card-blossoms.webp"],
] as const;
const defaults = {
  theme: "graphite" as Theme | "system",
  accent: "",
  wallpaper: String(landscapes[0][1]),
  shade: 18,
  blur: 0,
  glass: 92,
  motion: "system",
};
type Look = typeof defaults;
const key = "wone-appearance-v1";
function load(): Look {
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "null");
    if (
      saved &&
      (Object.hasOwn(themes, saved.theme) || saved.theme === "system")
    )
      return { ...defaults, ...saved };
  } catch {
    /* Start with the default palette. */
  }
  return defaults;
}
export const useLook = create<{
  look: Look;
  set: (patch: Partial<Look>) => void;
}>((set, get) => ({
  look: load(),
  set: (patch) => {
    const look = { ...get().look, ...patch };
    localStorage.setItem(key, JSON.stringify(look));
    set({ look });
  },
}));
export function useApplyLook() {
  const look = useLook((s) => s.look);
  useLayoutEffect(() => {
    const query = matchMedia("(prefers-color-scheme: light)");
    function apply() {
      const theme =
        look.theme === "system"
          ? query.matches
            ? "snow"
            : "graphite"
          : look.theme;
      const [, bg, surface, accent] = themes[theme];
      const root = document.documentElement;
      root.dataset.theme = theme;
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute("content", bg);
      root.dataset.motion = look.motion;
      const actualAccent = look.accent || accent;
      const rgb = actualAccent
        .match(/[0-9a-f]{2}/gi)
        ?.map((n) => parseInt(n, 16) / 255)
        .map((v) =>
          v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4,
        ) || [1, 1, 1];
      const ink =
        rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722 > 0.179
          ? "#101214"
          : "#ffffff";
      for (const [k, v] of Object.entries({
        bg,
        surface,
        accent: actualAccent,
        "on-accent": ink,
        "scene-image":
          'url("' + new URL(look.wallpaper, document.baseURI).href + '")',
        "scene-shade": String(look.shade / 100),
        "scene-blur": look.blur + "px",
        "glass-alpha": look.glass + "%",
      }))
        root.style.setProperty("--" + k, v);
      const app = window.Telegram?.WebApp;
      if (
        app?.platform &&
        app.platform !== "unknown" &&
        app.isVersionAtLeast("6.1")
      ) {
        app.setHeaderColor(app.isVersionAtLeast("6.9") ? bg : "bg_color");
        app.setBackgroundColor(bg);
      }
    }
    const sdk = document.querySelector('script[src*="telegram.org/js"]');
    apply();
    query.addEventListener("change", apply);
    sdk?.addEventListener("load", apply);
    return () => {
      query.removeEventListener("change", apply);
      sdk?.removeEventListener("load", apply);
    };
  }, [look]);
  return look;
}
export function Slider({
  label,
  value,
  max = 100,
  unit = "%",
  change,
}: {
  label: string;
  value: number;
  max?: number;
  unit?: string;
  change: (v: number) => void;
}) {
  return (
    <label className="look-slider">
      <span>
        {label}
        <output>
          {value}
          {unit}
        </output>
      </span>
      <input
        type="range"
        aria-label={label}
        min="0"
        max={max}
        value={value}
        onChange={(e) => change(+e.target.value)}
      />
    </label>
  );
}
export function Appearance() {
  const { look, set } = useLook();
  const [error, setError] = useState("");
  function update(patch: Partial<Look>) {
    try {
      set(patch);
      setError("");
    } catch {
      setError(
        "Не удалось сохранить оформление. Проверьте свободное место на устройстве.",
      );
    }
  }
  return (
    <div className="narrow-screen">
      <h1>Оформление</h1>
      <div className="look-preview scene">
        <span className="logo-tile">
          <Mark size={24} />
        </span>
        <div>
          <b>Предпросмотр</b>
          <small>Так выглядит ваша главная</small>
        </div>
      </div>
      <h2>Тема</h2>
      <div className="theme-grid">
        {Object.entries(themes).map(([id, [name, bg, surface, accent]]) => (
          <button
            key={id}
            aria-pressed={look.theme === id}
            className="theme-sample"
            style={
              {
                "--sample-bg": bg,
                "--sample-surface": surface,
                "--sample-ink": accent,
              } as CSSProperties
            }
            onClick={() => update({ theme: id as Theme, accent: "" })}
          >
            <i aria-hidden="true">
              <em />
              <em />
              <em />
            </i>
            <span>
              {name}
              {look.theme === id && <Check size={15} />}
            </span>
          </button>
        ))}
      </div>
      <button
        className="setting-row"
        aria-pressed={look.theme === "system"}
        onClick={() => update({ theme: "system", accent: "" })}
      >
        <Monitor size={18} />
        Как на устройстве{look.theme === "system" && <Check size={16} />}
      </button>
      <h2>Акцентный цвет</h2>
      <div className="swatches">
        {["", "#699fee", "#60c996", "#b491e5", "#ec7881", "#eeb061"].map(
          (c, i) => (
            <button
              key={c}
              aria-label={
                [
                  "Цвет темы",
                  "Синий",
                  "Зелёный",
                  "Лиловый",
                  "Коралловый",
                  "Янтарный",
                ][i]
              }
              aria-pressed={look.accent === c}
              style={{ background: c || "var(--text-secondary)" }}
              onClick={() => update({ accent: c })}
            />
          ),
        )}
        <label className="custom-color" title="Свой цвет">
          <input
            type="color"
            aria-label="Свой цвет"
            value={look.accent || "#bfc5cf"}
            onChange={(e) => update({ accent: e.target.value })}
          />
          ＋
        </label>
      </div>
      <h2>Обои главной</h2>
      <div className="gallery">
        {landscapes.map(([name, url]) => (
          <button
            key={url}
            aria-label={"Обои: " + name}
            aria-pressed={look.wallpaper === url}
            onClick={() => update({ wallpaper: url })}
          >
            <img src={url} alt="" />
            <span>{name}</span>
          </button>
        ))}
        <label className="file-button">
          <ImagePlus size={19} />
          Свои обои
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f)
                try {
                  update({ wallpaper: await preparePhoto(f, 1280) });
                } catch (err) {
                  setError((err as Error).message);
                }
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <div className="settings-box">
        <Slider
          label="Затемнение"
          value={look.shade}
          change={(shade) => update({ shade })}
        />
        <Slider
          label="Размытие"
          value={look.blur}
          max={16}
          unit=" px"
          change={(blur) => update({ blur })}
        />
        <Slider
          label="Плотность стекла"
          value={look.glass}
          change={(glass) => update({ glass })}
        />
        <label className="setting-row">
          Анимации
          <select
            value={look.motion}
            onChange={(e) => update({ motion: e.target.value })}
          >
            <option value="system">Как на устройстве</option>
            <option value="off">Минимальные</option>
          </select>
        </label>
      </div>
      {error && <p role="alert">{error}</p>}
      <button className="outline" onClick={() => update(defaults)}>
        <RotateCcw size={16} />
        Сбросить оформление
      </button>
    </div>
  );
}
