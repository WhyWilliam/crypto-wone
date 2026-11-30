import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useDragControls,
  useReducedMotion,
  useAnimationControls,
} from "motion/react";
import {
  Aperture,
  Atom,
  AudioLines,
  Box,
  Diamond,
  Hexagon,
  Orbit,
  Star,
  Triangle,
  X,
} from "lucide-react";
import { coins, dayTime, money } from "./catalog";
import { price, quote, type Action, type Game } from "./engine";
import { Spark } from "./visuals";
export type Act = (
  type: Action["type"],
  i?: number,
  q?: number,
  text?: string,
) => boolean;
export type Props = { g: Game; act: Act; go: (path: string) => void };
const icons = [
  Triangle,
  Orbit,
  Box,
  AudioLines,
  Hexagon,
  Aperture,
  Atom,
  Diamond,
];
export function CoinIcon({ i }: { i: number }) {
  const Icon = icons[i];
  return (
    <span className={"coinicon c" + i}>
      <Icon size={21} strokeWidth={2.2} />
    </span>
  );
}
export function Delta({ n }: { n: number }) {
  return (
    <span className={"delta " + (n === 0 ? "" : n > 0 ? "pos" : "neg")}>
      {n > 0 ? "+" : ""}
      {money(n, 2)}%
    </span>
  );
}
export function CoinRow({
  g,
  i,
  go,
  act,
  star = false,
}: {
  g: Game;
  i: number;
  go: Props["go"];
  act?: Act;
  star?: boolean;
}) {
  const p = price(g, i),
    step = Math.floor(g.min / 5),
    before = quote(i, step - 288);
  return (
    <div className="coinrow">
      <button className="coinselect" onClick={() => go("exchange/" + i)}>
        <CoinIcon i={i} />
        <span className="coinname">
          <b>{coins[i][1]}</b>
          <small>{coins[i][0]}</small>
        </span>
        <Spark i={i} step={step} />
        <span className="quote">
          <b>{money(p, 2)} W</b>
          <Delta n={(p / before - 1) * 100} />
        </span>
      </button>
      {star && (
        <button
          className="iconbtn star"
          aria-label={"Избранное " + coins[i][1]}
          aria-pressed={g.stars.includes(i)}
          onClick={() => act?.("star", i)}
        >
          <Star
            size={16}
            fill={g.stars.includes(i) ? "currentColor" : "none"}
          />
        </button>
      )}
    </div>
  );
}
export function Heading({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="sectionhead">
      <h2>{title}</h2>
      {children}
    </div>
  );
}
export function Seg({
  items,
  value,
  set,
}: {
  items: string[];
  value: number;
  set: (i: number) => void;
}) {
  const id = useId();
  return (
    <div className="seg">
      {items.map((s, i) => (
        <button key={s} aria-pressed={i === value} onClick={() => set(i)}>
          {i === value && (
            <motion.span
              className="segpill"
              layoutId={id}
              transition={{ type: "spring", stiffness: 430, damping: 36 }}
            />
          )}
          {s}
        </button>
      ))}
    </div>
  );
}
export function History({ g }: { g: Game }) {
  return (
    <div>
      {g.history.slice(0, 35).map((h, i) => (
        <div className="lineitem" key={i}>
          <span>
            {h.label}
            <small>{dayTime(h.t)}</small>
          </span>
          <b className={h.value > 0 ? "pos" : h.value < 0 ? "neg" : ""}>
            {h.value > 0 ? "+" : ""}
            {money(h.value, 2)} W
          </b>
        </div>
      ))}
    </div>
  );
}
export function Sheet({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const controls = useDragControls(),
    animation = useAnimationControls(),
    reduce = useReducedMotion(),
    closing = useRef(false);
  useEffect(() => {
    animation.start({
      opacity: 1,
      y: 0,
      transition: { type: "spring", damping: 30, stiffness: 340 },
    });
  }, [animation]);
  async function dismiss() {
    if (closing.current) return;
    closing.current = true;
    if (!reduce)
      await animation.start({
        y: 25,
        opacity: 0,
        transition: { duration: 0.13 },
      });
    close();
  }

  const ref = useRef<HTMLDialogElement>(null),
    id = useId(),
    [error, setError] = useState("");
  useEffect(() => {
    const report = (e: Event) => setError((e as CustomEvent<string>).detail);
    window.addEventListener("game-error", report);
    return () => window.removeEventListener("game-error", report);
  }, []);
  useEffect(() => {
    const d = ref.current!,
      old = document.body.style.overflow;
    d.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = old;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault();
        void dismiss();
      }}
      onClick={(e) => {
        if (e.target === ref.current) void dismiss();
      }}
    >
      <motion.div
        className="sheet"
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0, bottom: 0.55 }}
        onDragEnd={(_, info) => {
          if (info.offset.y > 65 || info.velocity.y > 480) void dismiss();
        }}
        initial={reduce ? false : { y: 35, opacity: 0 }}
        animate={animation}
        transition={{ type: "spring", damping: 29, stiffness: 320 }}
      >
        <div
          className="dragstrip"
          aria-hidden="true"
          onPointerDown={(e) => controls.start(e)}
        >
          <div className="handle" />
        </div>
        <div className="sectionhead">
          <h2 id={id}>{title}</h2>
          <button className="iconbtn" aria-label="Закрыть" onClick={dismiss}>
            <X size={19} />
          </button>
        </div>
        {children}
        {error && (
          <p role="alert" className="sheeterror">
            {error}
          </p>
        )}
      </motion.div>
    </dialog>
  );
}
