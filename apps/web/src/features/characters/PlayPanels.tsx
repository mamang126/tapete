import type { CharacterState } from "@role-manager/system-dnd5e";
import { Button } from "@role-manager/ui";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { inputClass } from "../../components/Field";
import { allEntriesQuery } from "../manual/api";
import { Term } from "../manual/TermPanel";
import { roomsQuery } from "../rooms/api";
import type { FullCharacter } from "./api";
import { CoinPanel } from "./CoinPanel";
import { useNames } from "./labels";
import type { Play } from "./usePlay";

export function InventoryPanel({
  state,
  play,
}: {
  state: CharacterState;
  play: Play;
}) {
  const { t } = useTranslation();
  const names = useNames();
  const entries = useQuery(allEntriesQuery).data?.data;
  const [picked, setPicked] = useState("");
  const [custom, setCustom] = useState("");
  const equipment =
    entries
      ?.filter((e) => e.type === "equipment")
      .sort((a, b) => a.name.localeCompare(b.name)) ?? [];

  const add = async () => {
    await play.run(
      custom.trim()
        ? { type: "addItem", name: custom.trim(), quantity: 1 }
        : { type: "addItem", id: picked, quantity: 1 },
    );
    setPicked("");
    setCustom("");
  };

  return (
    <div className="flex flex-col gap-3">
      <ul className="flex flex-col gap-2">
        {state.inventory.map((item) => {
          const name = names.item(item);
          return (
            <li
              key={item.key}
              className="flex flex-col gap-1 border-t border-border pt-2"
            >
              <span>
                {item.quantity} ×{" "}
                {item.id ? (
                  <Term entry={`equipment/${item.id}`}>{name}</Term>
                ) : (
                  name
                )}
              </span>
              <span className="flex flex-wrap items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t("characters.play.less", { name })}
                  disabled={play.busy || item.quantity === 0}
                  onClick={() =>
                    void play.run({
                      type: "item",
                      key: item.key,
                      quantity: item.quantity - 1,
                    })
                  }
                >
                  −
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  aria-label={t("characters.play.more", { name })}
                  disabled={play.busy}
                  onClick={() =>
                    void play.run({
                      type: "item",
                      key: item.key,
                      quantity: item.quantity + 1,
                    })
                  }
                >
                  +
                </Button>
                <label className="flex min-h-11 items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-5"
                    checked={item.equipped}
                    disabled={play.busy}
                    onChange={(e) =>
                      void play.run({
                        type: "item",
                        key: item.key,
                        equipped: e.target.checked,
                      })
                    }
                  />
                  {t("characters.play.equipped")}
                  <span className="sr-only"> {name}</span>
                </label>
                <Button
                  variant="ghost"
                  size="sm"
                  aria-label={t("characters.play.remove", { name })}
                  disabled={play.busy}
                  onClick={() =>
                    void play.run({ type: "removeItem", key: item.key })
                  }
                >
                  {t("characters.delete")}
                </Button>
              </span>
            </li>
          );
        })}
      </ul>

      <fieldset className="flex flex-col gap-2">
        <legend className="font-semibold">{t("characters.play.add")}</legend>
        <label className="flex flex-col gap-1 text-sm">
          {t("characters.play.fromManual")}
          <select
            className={inputClass}
            value={picked}
            onChange={(e) => setPicked(e.target.value)}
          >
            <option value="">—</option>
            {equipment.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1 text-sm">
          {t("characters.play.custom")}
          <input
            className={inputClass}
            maxLength={80}
            value={custom}
            onChange={(e) => setCustom(e.target.value)}
          />
        </label>
        <Button
          variant="outline"
          disabled={play.busy || (!picked && !custom.trim())}
          onClick={() => void add()}
        >
          {t("characters.play.addButton")}
        </Button>
      </fieldset>

      <CoinPanel state={state} play={play} />
    </div>
  );
}

/** The room the character plays in (D-58: one at most). */
export function RoomPicker({
  character,
  play,
}: {
  character: FullCharacter;
  play: Play;
}) {
  const { t } = useTranslation();
  const rooms = useQuery(roomsQuery).data ?? [];
  if (!character.isOwner) return null;
  return (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {t("characters.play.room")}
      <select
        className={inputClass}
        value={character.roomId ?? ""}
        disabled={play.busy}
        onChange={(e) => void play.move(e.target.value || null)}
      >
        <option value="">{t("characters.play.noRoom")}</option>
        {rooms
          .filter((r) => !r.archived || r.id === character.roomId)
          .map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
      </select>
    </label>
  );
}
