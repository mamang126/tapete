/** Coins of the sheet and their calculator. Their own namespace: see `tokens.ts`. */
export const coinsEs = {
  cp: "Cobre (pc)",
  sp: "Plata (pp)",
  ep: "Electro (pe)",
  gp: "Oro (po)",
  pp: "Platino (ppt)",
  open: "Calculadora de monedas",
  title: "Calculadora de monedas",
  table: "Equivalencias",
  electrum: "El electro es una mezcla de oro y plata.",
  amount: "Cantidad",
  from: "De",
  to: "A",
  result: "{{amount}} {{from}} = {{converted}} {{to}}",
  leftover:
    "{{amount}} {{from}} = {{converted}} {{to}} y sobran {{rest}} {{from}}",
  notEnough: "{{amount}} {{from}} no llegan a 1 {{to}}.",
  note: "Solo calcula: no cambia tus monedas. El reglamento no dice cuándo se pueden cambiar; en la partida, pregunta a tu máster quién puede darte el cambio.",
} as const;
