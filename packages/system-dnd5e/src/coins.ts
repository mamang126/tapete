import type { z } from "zod";
import type { coinSchema } from "./schemas";

/*
 * What each coin is worth. From the table «Valores de monedas» of the SRD 5.2.1 (page 97),
 * here in copper pieces so that everything is a whole number. Pure and without runtime
 * imports: the browser uses it for the calculator of the sheet.
 */

export type Coin = z.infer<typeof coinSchema>;

/** From least to most valuable. */
export const COINS = ["cp", "sp", "ep", "gp", "pp"] as const satisfies Coin[];

export const COIN_VALUE: Record<Coin, number> = {
  cp: 1,
  sp: 10,
  ep: 50,
  gp: 100,
  pp: 1000,
};

/**
 * `amount` coins of one kind in coins of another. Only whole coins: `remainder` is what does
 * not reach one more, counted in `from` coins (each value divides the next, so it is exact).
 */
export function convertCoins(
  amount: number,
  from: Coin,
  to: Coin,
): { converted: number; remainder: number } {
  const total = amount * COIN_VALUE[from];
  return {
    converted: Math.floor(total / COIN_VALUE[to]),
    remainder: (total % COIN_VALUE[to]) / COIN_VALUE[from],
  };
}
