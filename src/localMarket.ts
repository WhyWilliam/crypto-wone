export type CustomCoin = {
  name: string;
  symbol: string;
  avatar: string;
  listedAt: number;
  holding: number;
};

export const listingFee = 350;
export const customCoinLimit = 3;
export function customCoinPrice(coin: CustomCoin, minute: number) {
  const seed = Array.from(coin.symbol).reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );
  const step = Math.max(0, Math.floor((minute - coin.listedAt) / 5));
  return (
    Math.round(
      (12 +
        Math.sin(step / 8 + seed) * 3.1 +
        Math.sin(step / 2.4 + seed) * 1.2) *
        100,
    ) / 100
  );
}

export function maximumBuy(cash: number, price: number, precision = 1) {
  return Math.floor((cash / price) * precision) / precision;
}
