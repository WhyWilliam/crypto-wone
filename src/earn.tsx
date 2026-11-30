import {
  Battery,
  BatteryCharging,
  Bot,
  ChartNoAxesColumn,
  Cpu,
  Gauge,
  SlidersHorizontal,
  Zap,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { useGame } from "./state";
import { money } from "./catalog";
import { Metrics } from "./controls";
import { Mark } from "./visuals";
import {
  tapCapacity,
  tapCost,
  tapHourly,
  tapInterval,
  tapLevel,
  tapReward,
  activeTapBoost,
  tapBoostForPress,
  tapTier,
  upgradeKeys,
  upgradeLimit,
  upgrades,
  type Tap,
  type Upgrade,
} from "./tap";
import { Sheet, type Props } from "./ui";

const tierNames = [
  "Базовый",
  "Промышленный",
  "Технологический",
  "Автоматизированный",
  "Высокотехнологичный",
  "Ультра",
  "Экспериментальный",
];
const icons = {
  power: Zap,
  battery: Battery,
  recovery: BatteryCharging,
  efficiency: Gauge,
  automation: Bot,
  technology: Cpu,
};

function effect(tap: Tap, upgrade: Upgrade) {
  switch (upgrade) {
    case "power":
      return 1 + tap.power + " W базовая награда";
    case "battery":
      return tapCapacity(tap) + " энергии";
    case "recovery":
      return money(tapInterval(tap), 2) + " с на единицу";
    case "efficiency":
      return "+" + tap.efficiency + " W за ту же энергию";
    case "automation":
      return tapHourly(tap) + " W/ч";
    case "technology":
      return "+" + 4 * tap.technology + " W/ч на уровень авто";
  }
}

export function ProductionModule({ g, act }: Pick<Props, "g" | "act">) {
  const [feedback, setFeedback] = useState({ id: 0, reward: 0 });
  const [panel, setPanel] = useState<"upgrades" | "stats" | "energy" | null>(
    null,
  );
  const reduced = useReducedMotion();
  const { tap } = g;
  const now = Date.now();
  const boost = activeTapBoost(tap, now);
  const nextPressBoost = tapBoostForPress(tap, now);
  const reward = tapReward(tap) * (boost?.multiplier ?? 1);
  const boostSeconds = Math.max(0, Math.ceil((tap.boostEndsAt - now) / 1000));
  const capacity = tapCapacity(tap);
  const level = tapLevel(tap);
  const tier = tapTier(tap);
  const ready = tap.energy >= (nextPressBoost?.energyCost ?? 1);
  const wallet = (value: number) =>
    g.cashHidden ? "••••" : money(value) + " W";
  const energyRatio = tap.energy / capacity;
  const fullSeconds = Math.ceil((capacity - tap.energy) * tapInterval(tap));
  return (
    <section
      className="panel production-module"
      data-tier={tier}
      data-boost={boost ? tap.boostIndex + 1 : undefined}
      aria-label="Производственный модуль"
    >
      <div className="module-heading">
        <div>
          <h2>Производственный модуль</h2>
          <small>
            {tierNames[tier]} · +{tapHourly(tap)} W/ч автоматически
          </small>
        </div>
        <motion.span
          key={level}
          className="module-level"
          initial={reduced ? false : { scale: 0.9 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 360, damping: 19 }}
        >
          Ур. {level}
        </motion.span>
      </div>
      <div className="earn-press">
        <div className="module-coin">
          {boost && <span className="boost-halo" aria-hidden="true" />}
          <svg className="module-ring" viewBox="0 0 180 180" aria-hidden="true">
            <circle cx="90" cy="90" r="86" stroke="#353535" />
            <circle
              className="module-ring-fill"
              cx="90"
              cy="90"
              r="86"
              pathLength="100"
              strokeDasharray={100}
              strokeDashoffset={100 * (1 - energyRatio)}
            />
          </svg>
          <motion.button
            type="button"
            className="earn-button"
            aria-label="Нажать"
            disabled={!ready}
            whileTap={reduced || !ready ? undefined : { scale: 0.92, y: 2 }}
            transition={{
              type: "spring",
              stiffness: 270,
              damping: 19,
              mass: 0.65,
            }}
            onClick={() => {
              const before = useGame.getState().g.tap.earned;
              if (act("tap")) {
                const credited = useGame.getState().g.tap.earned - before;
                setFeedback((prev) => ({ id: prev.id + 1, reward: credited }));
              }
            }}
          >
            <Mark size={61} />
            {feedback.id > 0 && !reduced && (
              <motion.span
                key={feedback.id}
                className="module-sheen"
                aria-hidden="true"
                initial={{ x: "-140%", opacity: boost ? 0.95 : 0.52 }}
                animate={{ x: "120%", opacity: 0 }}
                transition={{ duration: 0.48, ease: "easeOut" }}
              />
            )}
          </motion.button>
        </div>
        {feedback.id > 0 && !reduced && (
          <motion.span
            key={feedback.id}
            className="earn-feedback"
            aria-hidden="true"
            initial={{ opacity: 1, y: 0 }}
            animate={{ opacity: 0, y: -24 }}
            transition={{ duration: 0.52 }}
          >
            +{money(feedback.reward)} W
          </motion.span>
        )}
      </div>
      {boost && (
        <div className="boost-banner">
          <Zap size={15} aria-hidden="true" />
          <span>{boost.title}</span>
          <b>{boostSeconds} с</b>
        </div>
      )}
      <div className="module-yield">
        +{money(reward)} W <small>за нажатие</small>
      </div>
      <button
        className="module-energy"
        type="button"
        onClick={() => setPanel("energy")}
      >
        Энергия{" "}
        <b>
          {Math.floor(tap.energy)} / {capacity}
        </b>
      </button>
      {!boost && (
        <small className="boost-hint">
          Редкие усиления срабатывают во время нажатий.
        </small>
      )}
      <div className="module-actions">
        <button
          className="outline"
          type="button"
          onClick={() => setPanel("upgrades")}
        >
          <SlidersHorizontal size={15} /> Улучшения
        </button>
        <button
          className="outline"
          type="button"
          onClick={() => setPanel("stats")}
        >
          <ChartNoAxesColumn size={15} /> Статистика
        </button>
      </div>
      {panel === "energy" && (
        <Sheet title="Энергия модуля" close={() => setPanel(null)}>
          <progress
            aria-label="Запас энергии"
            value={tap.energy}
            max={capacity}
          />
          <Metrics
            rows={[
              ["Запас", Math.floor(tap.energy) + " / " + capacity],
              [
                "Восстановление",
                "+1 каждые " + money(tapInterval(tap), 2) + " с",
              ],
              [
                "До полного запаса",
                fullSeconds > 0
                  ? Math.floor(fullSeconds / 60) +
                    " мин " +
                    (fullSeconds % 60) +
                    " с"
                  : "Энергия полная",
              ],
            ]}
          />
        </Sheet>
      )}
      {panel === "stats" && (
        <Sheet title="Статистика модуля" close={() => setPanel(null)}>
          <Metrics
            rows={[
              ["Получено всего", wallet(tap.earned + tap.automated)],
              ["Автоматически", wallet(tap.automated)],
              ["Нажатий", money(tap.presses)],
              ["За нажатие", reward + " W"],
              ["Вложено", wallet(tap.spent)],
              ["Автоматизация", tapHourly(tap) + " W/ч"],
            ]}
          />
          {upgradeKeys.map((key) => (
            <div className="lineitem" key={key}>
              <span>{upgrades[key].title}</span>
              <b>
                {tap[key]} / {upgradeLimit}
              </b>
            </div>
          ))}
        </Sheet>
      )}
      {panel === "upgrades" && (
        <Sheet title="Улучшения модуля" close={() => setPanel(null)}>
          {upgradeKeys.map((key) => {
            const data = upgrades[key];
            const Icon = icons[key];
            const cost = tapCost(tap, key);
            const maxed = tap[key] >= upgradeLimit;
            const locked =
              level < data.required ||
              (key === "automation" &&
                tap.automation >= 2 &&
                tap.technology === 0);
            return (
              <div className="earn-upgrade" key={key}>
                <Icon size={20} aria-hidden="true" />
                <div>
                  <b>{data.title}</b>
                  <small>
                    {tap[key]} / {upgradeLimit} · {effect(tap, key)}
                  </small>
                  {!maxed && (
                    <small>
                      {locked
                        ? key === "technology"
                          ? "Доступно с уровня 6"
                          : "Нужно технологическое развитие"
                        : "После: " +
                          effect({ ...tap, [key]: tap[key] + 1 }, key)}
                    </small>
                  )}
                </div>
                <button
                  type="button"
                  className="outline"
                  disabled={maxed || locked || g.cash < cost}
                  aria-label={data.title + " за " + money(cost) + " W"}
                  onClick={() => act("tapUpgrade", 0, 1, key)}
                >
                  {maxed ? "Макс." : money(cost) + " W"}
                </button>
              </div>
            );
          })}
          <p>
            Автоматизация начисляет W при открытии игры за период до 8 часов.
            Энергия восстанавливается и вне игры.
          </p>
        </Sheet>
      )}
    </section>
  );
}

export function Earn(props: Props) {
  return (
    <div className="earn-page">
      <div className="pageheading">
        <h1>Заработок</h1>
        <span className="walletmini">
          {props.g.cashHidden ? "••••" : money(props.g.cash, 2) + " W"}
        </span>
      </div>
      <ProductionModule g={props.g} act={props.act} />
    </div>
  );
}
