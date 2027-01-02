import type { CharacterState } from "@role-manager/system-dnd5e";
import {
  COINS,
  convertCoins,
  type Coin,
} from "@role-manager/system-dnd5e/coins";
import { Button } from "@role-manager/ui";
import { Calculator } from "lucide-react";
import { useId, useState } from "react";
import { useTranslation } from "react-i18next";
import { inputClass } from "../../components/Field";
import { useCoinsText } from "../../i18n/coins";
import { DialogHeading, SheetDialog } from "./sheetParts";
import type { Play } from "./usePlay";

/** The purse, and a calculator to know what some coins are worth in others. */
export function CoinPanel({
  state,
  play,
}: {
  state: CharacterState;
  play: Play;
}) {
  const { t } = useTranslation();
  const c = useCoinsText();
  const [calculating, setCalculating] = useState(false);

  return (
    <div className="flex flex-col items-start gap-2">
      <fieldset className="grid w-full grid-cols-3 gap-2">
        <legend className="font-semibold">{t("characters.play.coins")}</legend>
        {COINS.map((coin) => (
          <label key={coin} className="flex flex-col gap-1 text-sm">
            {c(coin)}
            <input
              // Remounted when the stored amount changes (undo, another device).
              key={state.coins[coin] ?? 0}
              className={inputClass}
              type="number"
              inputMode="numeric"
              min={0}
              defaultValue={state.coins[coin] ?? 0}
              onBlur={(e) => {
                const amount = Math.max(0, Math.floor(Number(e.target.value)));
                if (amount !== (state.coins[coin] ?? 0)) {
                  void play.run({ type: "coins", coin, amount });
                }
              }}
            />
          </label>
        ))}
      </fieldset>
      <Button variant="outline" onClick={() => setCalculating(true)}>
        <Calculator aria-hidden="true" className="size-4" />
        {c("open")}
      </Button>
      {calculating && <CoinCalculator onClose={() => setCalculating(false)} />}
    </div>
  );
}

/** Each coin in the ones a player is most likely to have at hand. */
const EQUIVALENCES: [Coin, Coin[]][] = [
  ["sp", ["cp"]],
  ["ep", ["sp"]],
  ["gp", ["sp", "cp"]],
  ["pp", ["gp"]],
];

function CoinCalculator({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const c = useCoinsText();
  const [typed, setTyped] = useState("1");
  const [from, setFrom] = useState<Coin>("gp");
  const [to, setTo] = useState<Coin>("sp");
  const short = (coin: Coin) => t(`manual.coins.${coin}`);
  const id = useId();

  const amount = Math.min(1_000_000, Math.max(0, Math.floor(Number(typed))));
  const { converted, remainder } = convertCoins(amount, from, to);
  const values = {
    amount,
    converted,
    rest: remainder,
    from: short(from),
    to: short(to),
  };
  const result =
    amount === 0
      ? ""
      : converted === 0
        ? c("notEnough", values)
        : remainder > 0
          ? c("leftover", values)
          : c("result", values);

  // The label is apart: wrapping the list, its options would become part of the name.
  const select = (
    name: "from" | "to",
    value: Coin,
    change: (coin: Coin) => void,
  ) => (
    <div className="flex flex-col gap-1 text-sm">
      <label htmlFor={`${id}-${name}`}>{c(name)}</label>
      <select
        id={`${id}-${name}`}
        className={inputClass}
        value={value}
        onChange={(e) => change(e.target.value as Coin)}
      >
        {COINS.map((coin) => (
          <option key={coin} value={coin}>
            {c(coin)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <SheetDialog label={c("title")} onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-3">
          <DialogHeading title={c("title")} onClose={close} />
          <label className="flex flex-col gap-1 text-sm">
            {c("amount")}
            <input
              className={inputClass}
              type="number"
              inputMode="numeric"
              min={0}
              value={typed}
              onChange={(e) => setTyped(e.target.value)}
            />
          </label>
          <div className="grid grid-cols-2 gap-2">
            {select("from", from, setFrom)}
            {select("to", to, setTo)}
          </div>
          <p role="status" className="text-lg font-bold">
            {result}
          </p>
          <section className="flex flex-col gap-1">
            <h3 className="font-semibold">{c("table")}</h3>
            <ul>
              {EQUIVALENCES.map(([coin, others]) => (
                <li key={coin}>
                  {[
                    `1 ${short(coin)}`,
                    ...others.map(
                      (other) =>
                        `${convertCoins(1, coin, other).converted} ${short(other)}`,
                    ),
                  ].join(" = ")}
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted-foreground">{c("electrum")}</p>
          </section>
          <p className="text-sm text-muted-foreground">{c("note")}</p>
        </div>
      )}
    </SheetDialog>
  );
}
