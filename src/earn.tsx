import { BatteryCharging, Zap } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { money } from "./catalog";
import {
  tapCapacity,
  tapCost,
  tapInterval,
  tapLevel,
  tapReward,
  upgradeLimit,
} from "./tap";
import type { Props } from "./ui";

export function Earn({ g, act }: Props) {
  const [feedback, setFeedback] = useState({ id: 0, reward: 0 });
  const reduced = useReducedMotion();
  const tap = g.tap;
  const reward = tapReward(tap);
  const capacity = tapCapacity(tap);
  const level = tapLevel(tap);
  const progress = tap.presses % 30;
  const ready = tap.energy >= 1;
  const upgrades = [
    {
      key: "power",
      title: "Усиление",
      description: "+12 W за нажатие",
      action: "tapPower",
      Icon: Zap,
    },
    {
      key: "battery",
      title: "Батарея",
      description: "+10 к запасу энергии",
      action: "tapBattery",
      Icon: BatteryCharging,
    },
  ] as const;

  return (
    <div className="earn-page">
      <div className="pageheading">
        <h1>Заработок</h1>
        <span className="walletmini">
          {g.cashHidden ? "••••" : money(g.cash, 2) + " W"}
        </span>
      </div>
      <section className="panel earn-console">
        <div className="earn-meter">
          <label htmlFor="tap-level">Уровень {level}</label>
          <span>{progress} / 30</span>
          <progress id="tap-level" value={progress} max={30} />
        </div>
        <div className="earn-press">
          <motion.button
            type="button"
            className="earn-button"
            disabled={!ready}
            whileTap={reduced || !ready ? undefined : { scale: 0.93 }}
            transition={{ type: "spring", stiffness: 410, damping: 24 }}
            onClick={() => {
              if (act("tap"))
                setFeedback((prev) => ({ id: prev.id + 1, reward }));
            }}
          >
            <Zap size={30} aria-hidden="true" />
            <span>Нажать</span>
            <b>+{money(reward)} W</b>
          </motion.button>
          <AnimatePresence>
            {feedback.id > 0 && !reduced && (
              <motion.span
                key={feedback.id}
                className="earn-feedback"
                aria-hidden="true"
                initial={{ opacity: 1, y: 0 }}
                animate={{ opacity: 0, y: -35 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.65 }}
              >
                +{money(feedback.reward)} W
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className="earn-meter">
          <label htmlFor="tap-energy">Энергия</label>
          <span>
            {Math.floor(tap.energy)} / {capacity}
          </span>
          <progress id="tap-energy" value={tap.energy} max={capacity} />
        </div>
        <small>
          {ready
            ? "+1 энергия каждые 5 секунд в активной игре"
            : `Следующая энергия через ${Math.ceil((1 - tap.energy) * tapInterval)} с`}
        </small>
      </section>
      <section className="panel earn-upgrades">
        <h2>Улучшения</h2>
        {upgrades.map(({ key, title, description, action, Icon }) => {
          const cost = tapCost(tap, key);
          const maxed = tap[key] >= upgradeLimit;
          return (
            <div className="earn-upgrade" key={key}>
              <Icon size={20} aria-hidden="true" />
              <div>
                <b>{title}</b>
                <small>
                  {description} · {tap[key]}/{upgradeLimit}
                </small>
              </div>
              <button
                type="button"
                className="outline"
                disabled={maxed || g.cash < cost}
                aria-label={
                  maxed
                    ? title + " улучшено до максимума"
                    : title + " за " + money(cost) + " W"
                }
                onClick={() => act(action)}
              >
                {maxed ? "Макс." : money(cost) + " W"}
              </button>
            </div>
          );
        })}
      </section>
      <div className="lineitem earn-total">
        <span>Заработано нажатием</span>
        <b>{g.cashHidden ? "••••" : money(tap.earned) + " W"}</b>
      </div>
    </div>
  );
}
