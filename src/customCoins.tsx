import { cryptoPortfolioValue } from "./engine";
import { PriceTrail } from "./PriceTrail";
import { useState } from "react";
import { money } from "./catalog";
import { preparePhoto } from "./capitalCard";
import { Field, Metrics } from "./controls";
import {
  customCoinLimit,
  customCoinPrice,
  listingFee,
  maximumBuy,
} from "./localMarket";
import { Sheet, type Props } from "./ui";

export function CustomCoins({ g, act }: Pick<Props, "g" | "act">) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [symbol, setSymbol] = useState("");
  const [avatar, setAvatar] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(0);
  const [quantity, setQuantity] = useState("1");
  const coin = g.customCoins[selected];
  const price = coin ? customCoinPrice(coin, g.min) : 0;
  const maxUnits = coin ? maximumBuy(g.cash, price, 10000) : 0;

  async function loadAvatar(file: File) {
    setBusy(true);
    setError("");
    try {
      const data = await preparePhoto(file, 112);
      if (data.length > 35000) throw Error("Выбери изображение поменьше.");
      setAvatar(data);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Не удалось открыть фото.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="panel fold">
      <div className="splitrow">
        <h2>Свои монеты</h2>
        <button
          className="outline"
          disabled={g.customCoins.length >= customCoinLimit}
          onClick={() => {
            setName("");
            setSymbol("");
            setAvatar("");
            setError("");
            setEditing(true);
          }}
        >
          Создать монету
        </button>
      </div>
      <p>Игровой рынок на этом устройстве. Курс меняется автоматически.</p>
      {coin && (
        <>
          <Field title="Выбрать монету">
            <select
              value={selected}
              onChange={(e) => setSelected(+e.target.value)}
            >
              {g.customCoins.map((item, index) => (
                <option value={index} key={item.symbol}>
                  {item.name} · {item.symbol}
                </option>
              ))}
            </select>
          </Field>
          <div className="splitrow">
            <span className="player-avatar" style={{ width: 40 }}>
              {coin.avatar ? (
                <img alt="" src={coin.avatar} />
              ) : (
                coin.symbol.slice(0, 2)
              )}
            </span>
            <b>
              {coin.name} · {coin.symbol}
            </b>
          </div>
          <PriceTrail
            title="Курс монеты · последние 4 игровых часа"
            points={Array.from(
              {
                length: Math.min(
                  48,
                  Math.floor((g.min - coin.listedAt) / 5) + 1,
                ),
              },
              (_, i) =>
                customCoinPrice(
                  coin,
                  Math.max(coin.listedAt, g.min - 235) + i * 5,
                ),
            )}
          />
          <Metrics
            rows={[
              ["Курс", money(price, 2) + " W"],
              ["В портфеле", money(coin.holding, 4)],
              ["Стоимость позиции", money(price * coin.holding, 2) + " W"],
            ]}
          />
          <Field title="Количество монет">
            <input
              type="number"
              min="0.0001"
              step="any"
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
            />
          </Field>
          <div className="actions trade-shortcuts">
            <button
              className="primary"
              onClick={() => act("customBuy", selected, +quantity)}
            >
              Купить монеты
            </button>
            <button
              className="outline"
              onClick={() => act("customSell", selected, +quantity)}
            >
              Продать монеты
            </button>
            <button
              className="outline"
              disabled={!maxUnits}
              aria-label="Купить макс"
              onClick={() => act("customBuy", selected, 1, "all")}
            >
              Купить макс{" "}
              <small>
                {money(maxUnits, 4)} {coin.symbol}
              </small>
            </button>
            <button
              className="outline"
              disabled={!coin.holding}
              aria-label="Продать всё"
              onClick={() => act("customSell", selected, 1, "all")}
            >
              Продать всё <small>{money(coin.holding * price, 2)} W</small>
            </button>
            <button className="outline" onClick={() => act("liquidateCrypto")}>
              Продать весь криптопортфель{" "}
              <small>{money(cryptoPortfolioValue(g), 2)} W</small>
            </button>
          </div>
        </>
      )}
      {editing && (
        <Sheet title="Новая игровая монета" close={() => setEditing(false)}>
          <Field title="Название монеты">
            <input
              value={name}
              maxLength={24}
              onChange={(e) => setName(e.target.value)}
            />
          </Field>
          <Field title="Тикер">
            <input
              value={symbol}
              maxLength={6}
              placeholder="AUR"
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            />
          </Field>
          <Field title="Аватарка монеты">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              disabled={busy}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void loadAvatar(file);
              }}
            />
          </Field>
          {avatar && (
            <span className="player-avatar" style={{ width: 50 }}>
              <img src={avatar} alt="Предпросмотр аватарки" />
            </span>
          )}
          {error && <p role="alert">{error}</p>}
          <button
            className="primary"
            disabled={busy}
            onClick={() => {
              if (
                act("newCoin", 0, 1, JSON.stringify({ name, symbol, avatar }))
              ) {
                setSelected(g.customCoins.length);
                setEditing(false);
              }
            }}
          >
            Выпустить за {listingFee} W
          </button>
        </Sheet>
      )}
    </section>
  );
}
