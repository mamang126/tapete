import { describe, expect, test } from "bun:test";
import { COIN_VALUE, COINS, convertCoins } from "./coins";
import { coinSchema } from "./schemas";

describe("coins", () => {
  test("every coin of the content has a value, in ascending order", () => {
    expect([...COINS]).toEqual(coinSchema.options);
    const values = COINS.map((coin) => COIN_VALUE[coin]);
    expect(values).toEqual([...values].sort((a, b) => a - b));
  });

  test("the values of the SRD table, relative to the gold piece", () => {
    expect(COINS.map((c) => COIN_VALUE[c] / COIN_VALUE.gp)).toEqual([
      1 / 100,
      1 / 10,
      1 / 2,
      1,
      10,
    ]);
  });

  test("to a smaller coin nothing is left over", () => {
    expect(convertCoins(1, "gp", "sp")).toEqual({
      converted: 10,
      remainder: 0,
    });
    expect(convertCoins(3, "pp", "ep")).toEqual({
      converted: 60,
      remainder: 0,
    });
  });

  test("to a bigger coin, what does not reach stays in the first one", () => {
    expect(convertCoins(15, "sp", "gp")).toEqual({
      converted: 1,
      remainder: 5,
    });
    expect(convertCoins(3, "sp", "gp")).toEqual({
      converted: 0,
      remainder: 3,
    });
    expect(convertCoins(7, "ep", "pp")).toEqual({
      converted: 0,
      remainder: 7,
    });
  });

  test("never creates or loses value", () => {
    for (const from of COINS) {
      for (const to of COINS) {
        for (const amount of [0, 1, 7, 99, 1_000_000]) {
          const { converted, remainder } = convertCoins(amount, from, to);
          expect(Number.isInteger(remainder)).toBe(true);
          expect(
            converted * COIN_VALUE[to] + remainder * COIN_VALUE[from],
          ).toBe(amount * COIN_VALUE[from]);
        }
      }
    }
  });
});
