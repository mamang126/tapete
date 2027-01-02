import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import { es } from "./es";
import { dicePickerEs } from "./dicePicker.es";
import { boardDrawingEs } from "./drawing.es";
import { boardTokensEs } from "./tokens.es";
import { displaysEs } from "./displays.es";
import { presenceEs } from "./presence.es";
import { gifsEs } from "./gifs.es";
import { gridToggleEs } from "./gridToggle.es";
import { mapgenEs } from "./mapgen.es";
import { roomEs } from "./room.es";
import { sheetTabsEs } from "./sheetTabs.es";
import { sheetViewEs } from "./sheetView.es";
import { charactersViewEs } from "./charactersView.es";
import { combatEs } from "./combat.es";
import { turnEs } from "./turn.es";
import { coinsEs } from "./coins.es";
import type { labEs } from "./lab";

export const defaultNS = "translation";
export const resources = {
  es: {
    translation: es,
    boardTokens: boardTokensEs,
    boardDrawing: boardDrawingEs,
    displays: displaysEs,
    presence: presenceEs,
    gifs: gifsEs,
    gridToggle: gridToggleEs,
    mapgen: mapgenEs,
    sheetTabs: sheetTabsEs,
    sheetView: sheetViewEs,
    charactersView: charactersViewEs,
    dicePicker: dicePickerEs,
    room: roomEs,
    combat: combatEs,
    turn: turnEs,
    coins: coinsEs,
  },
} as const;

// The tokens panel texts (F4-8) are their own namespace, outside the typed tree: with them in
// it, TypeScript gives up on some `t` calls of the manual (TS2589). See `tokens.ts`.
// Typed resources: `t("status.api")` is checked against es.ts; `lab.*` keys come from lab.ts.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: typeof defaultNS;
    // Keys are checked, the values inside each sentence are not: taking all the sentences
    // apart made TypeScript give up (TS2589) in some runs only.
    parseInterpolation: false;
    resources: { translation: typeof es & { lab: typeof labEs } };
  }
}

await i18next.use(initReactI18next).init({
  lng: "es",
  fallbackLng: "es",
  defaultNS,
  resources,
  interpolation: { escapeValue: false },
});

// Lab texts (F0-8) exist only in development. In the production build this branch is
// constant-false, so Vite drops the import and the strings never reach the bundle.
if (import.meta.env.DEV) {
  const { labEs: lab } = await import("./lab");
  i18next.addResourceBundle("es", defaultNS, { lab }, true, true);
}

export default i18next;
