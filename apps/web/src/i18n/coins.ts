import i18next from "i18next";
import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import type { coinsEs } from "./coins.es";

type Base<K extends string> = K extends `${infer B}_${"one" | "other"}` ? B : K;

/** Keys of the sheet texts; plural forms (`_one`, `_other`) are asked for by their base. */
export type CoinsTextKey = Base<keyof typeof coinsEs & string>;

export type CoinsText = (
  key: CoinsTextKey,
  values?: Record<string, string | number>,
) => string;

/** Translator for the coins of the sheet, outside the typed tree (see `tokens.ts`). */
export function useCoinsText(): CoinsText {
  const { i18n } = useTranslation();
  return useCallback(
    (key, values) => {
      const fixed = i18next.getFixedT(
        i18n.language,
        "coins" as never,
      ) as unknown as (key: string, values?: object) => string;
      return fixed(key, values);
    },
    [i18n.language],
  );
}
