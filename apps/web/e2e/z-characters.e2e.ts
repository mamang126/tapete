import { expect, test, type Browser, type Page } from "@playwright/test";

// Runs after rooms.e2e.ts, like the manual one, and signs in with the account it created.
const PASSWORD = "correct-horse-battery";
const viewport = { width: 360, height: 740 };
test.use({ viewport });

async function expectFitsScreen(page: Page) {
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(viewport.width);
}

async function signIn(browser: Browser) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  await page.goto("/login");
  await page.getByLabel("Correo electrónico").fill("marta@example.com");
  await page.getByLabel("Contraseña", { exact: true }).fill(PASSWORD);
  await page.getByRole("button", { name: "Entrar" }).click();
  await expect(page.getByRole("heading", { name: "Mis salas" })).toBeVisible();
  return page;
}

/**
 * A second device: a browser with nothing but the session cookie. Signing in again would use
 * up the attempts the server allows per address, which the whole suite shares.
 */
async function otherDevice(
  browser: Browser,
  from: Page,
  size: { width: number; height: number } = viewport,
) {
  const storageState = await from.context().storageState();
  const context = await browser.newContext({ viewport: size, storageState });
  const page = await context.newPage();
  await page.goto("/rooms");
  return page;
}

test("se empieza un personaje, se sigue en otro dispositivo y se abre su hoja", async ({
  browser,
}) => {
  const phone = await signIn(browser);
  await phone.getByRole("link", { name: "Personajes" }).click();
  await phone.getByRole("button", { name: "Crear personaje" }).click();
  await expect(
    phone.getByRole("heading", { name: "Clase", level: 2 }),
  ).toBeVisible();
  await expectFitsScreen(phone);

  await phone.getByRole("radio", { name: /^Mago/ }).check();
  await phone.getByRole("button", { name: "Siguiente" }).click();
  await expect(
    phone.getByRole("heading", { name: "Trasfondo", level: 2 }),
  ).toBeVisible();
  await phone.getByRole("radio", { name: /^Erudito/ }).check();
  await expect(phone.getByText("Guardado", { exact: true })).toBeVisible();
  // Another device continues where the first one was left.
  const tablet = await otherDevice(browser, phone);
  await phone.context().close();
  await tablet.getByRole("link", { name: "Personajes" }).click();
  await tablet.getByRole("link", { name: "Seguir creando" }).click();
  await expect(
    tablet.getByRole("heading", { name: "Trasfondo", level: 2 }),
  ).toBeVisible();
  await expect(tablet.getByRole("radio", { name: /^Erudito/ })).toBeChecked();

  // On a computer screen the twelve classes are compared at a glance, easiest first.
  const desktop = await otherDevice(browser, tablet, {
    width: 1280,
    height: 800,
  });
  await desktop.getByRole("link", { name: "Personajes" }).click();
  await desktop.getByRole("link", { name: "Seguir creando" }).click();
  await desktop.getByRole("button", { name: /^Clase/ }).click();
  const classes = desktop.locator("fieldset").first().locator("ul > li");
  await expect(classes).toHaveCount(12);
  for (const card of await classes.all()) {
    const box = await card.boundingBox();
    expect(box!.y).toBeGreaterThanOrEqual(0);
    expect(box!.y + box!.height).toBeLessThanOrEqual(800);
  }
  await expect(classes.first()).toContainText("Fácil");
  await expect(classes.last()).toContainText("Difícil");
  await desktop.context().close();

  // Changing an earlier choice says what is lost; saying no keeps it.
  await tablet.getByRole("button", { name: /^Clase/ }).click();
  await tablet
    .getByRole("button", { name: "Rellenar con lo recomendado" })
    .click();
  await expect(
    tablet.getByRole("heading", { name: "Detalles", level: 2 }),
  ).toBeVisible();
  await tablet.getByRole("button", { name: /^Clase/ }).click();
  let warning = "";
  tablet.once("dialog", (dialog) => {
    warning = dialog.message();
    void dialog.dismiss();
  });
  await tablet.getByRole("radio", { name: /^Bardo/ }).click();
  expect(warning).toContain("Trucos");
  await expect(tablet.getByRole("radio", { name: /^Mago/ })).toBeChecked();

  await tablet.getByRole("button", { name: /^Detalles/ }).click();
  await tablet.getByLabel("Nombre del personaje").fill("Elandra");
  await expectFitsScreen(tablet);
  await tablet.getByRole("button", { name: "Terminar personaje" }).click();

  // The sheet: numbers explain themselves and terms can be looked up.
  await expect(
    tablet.getByRole("heading", { name: "Elandra", level: 1 }),
  ).toBeVisible();
  await expectFitsScreen(tablet);
  await tablet.getByRole("button", { name: /^Clase de armadura: / }).click();
  const breakdown = tablet.getByRole("dialog", { name: "Clase de armadura" });
  await expect(breakdown.getByText("Modificador por Destreza")).toBeVisible();
  await breakdown.getByRole("button", { name: "Cerrar" }).click();

  await tablet.getByRole("button", { name: "Iniciativa", exact: true }).click();
  await expect(
    tablet.getByRole("dialog", { name: "Iniciativa" }),
  ).toContainText("Ver entrada completa");
  await tablet.keyboard.press("Escape");

  // The «?» underlines what can be looked up; off, those words are plain text. It is remembered.
  const help = tablet.getByRole("button", { name: /^Ayuda: subrayar/ });
  await expect(help).toHaveAttribute("aria-pressed", "true");
  await expect(tablet.getByRole("status").first()).toContainText(
    "toca lo subrayado",
  );
  await help.click();
  await expect(help).toHaveAttribute("aria-pressed", "false");
  await expect(
    tablet.getByRole("button", { name: "Iniciativa", exact: true }),
  ).toHaveCount(0);
  await tablet.reload();
  await expect(help).toHaveAttribute("aria-pressed", "false");
  await help.click();
  await expect(help).toHaveAttribute("aria-pressed", "true");
  await expect(
    tablet.getByRole("button", { name: "Iniciativa", exact: true }),
  ).toBeVisible();

  // Coins are called by their name, and a calculator says what they are worth.
  await tablet.getByRole("tab", { name: "Equipo" }).click();
  const gear = tablet.getByRole("tabpanel", { name: "Equipo" });
  await expect(gear.getByLabel("Platino (ppt)")).toBeVisible();
  await gear.getByRole("button", { name: "Calculadora de monedas" }).click();
  const coins = tablet.getByRole("dialog", { name: "Calculadora de monedas" });
  await expect(coins).toContainText("1 po = 10 pp = 100 pc");
  await expect(coins.getByRole("status")).toHaveText("1 po = 10 pp");
  await coins.getByLabel("Cantidad").fill("15");
  await coins.getByLabel("De", { exact: true }).selectOption("sp");
  await coins.getByLabel("A", { exact: true }).selectOption("gp");
  await expect(coins.getByRole("status")).toHaveText(
    "15 pp = 1 po y sobran 5 pp",
  );
  await expectFitsScreen(tablet);
  await coins.getByRole("button", { name: "Cerrar" }).click();

  // A label the glossary does not have opens the passage of the rule that says it.
  await tablet.getByRole("tab", { name: "Conjuros" }).click();
  await tablet
    .getByRole("button", { name: "Espacios de conjuro", exact: true })
    .click();
  await expect(tablet.getByRole("dialog")).toContainText("espacio");
  await tablet.keyboard.press("Escape");
  await expectFitsScreen(tablet);

  // Casting a spell spends the slot in the same tap, says so, and can be undone.
  const spells = tablet.getByRole("tabpanel", { name: "Conjuros" });
  await expect(spells).toContainText("Quedan 2 de 2");
  const cast = spells.getByRole("button", {
    name: /^Lanzar .*gasta un espacio/,
  });
  await cast.first().click();
  await expect(spells).toContainText("Queda 1 de 2");
  await expect(spells.getByRole("status")).toContainText("Has lanzado");
  await expect(spells.getByRole("status")).toContainText(
    "Te queda 1 espacio de 2",
  );
  await expectFitsScreen(tablet);
  await spells
    .getByRole("status")
    .getByRole("button", { name: "Deshacer el último cambio" })
    .click();
  await expect(spells).toContainText("Quedan 2 de 2");
  await expect(spells.getByRole("status")).not.toContainText("Has lanzado");
  // With no slots left the spells say why they cannot be cast; recovering one enables them.
  await cast.first().click();
  await expect(spells).toContainText("Queda 1 de 2");
  await cast.first().click();
  await expect(spells).toContainText("Quedan 0 de 2");
  await expect(cast.first()).toBeDisabled();
  await expect(spells).toContainText("No te quedan espacios de conjuro");
  const recover = spells.getByRole("button", {
    name: "Recuperar un uso: espacio de conjuro",
  });
  await recover.first().click();
  await expect(cast.first()).toBeEnabled();
  await recover.first().click();
  await expect(spells).toContainText("Quedan 2 de 2");
  // A cantrip costs nothing: it has no «Lanzar», only what it does.
  await expect(
    spells.getByRole("button", { name: /^Qué hace / }).first(),
  ).toBeVisible();
  await tablet.getByRole("tab", { name: "Habilidades" }).click();
  await tablet.getByRole("tab", { name: "Habilidades" }).click();
  // Nothing of the 3D dice is downloaded until one is thrown in motion.
  const scripts = () =>
    tablet.evaluate(() =>
      performance.getEntriesByType("resource").map((entry) => entry.name),
    );
  // Any number can be rolled, with the keyboard alone and with motion reduced.
  await tablet.emulateMedia({ reducedMotion: "reduce" });
  const stealth = tablet.getByRole("button", { name: "Tirar Sigilo" });
  await stealth.focus();
  await tablet.keyboard.press("Enter");
  const throwing = tablet.getByRole("dialog", { name: "Tirar Sigilo" });
  await expect(throwing.getByRole("button", { name: "Lanzar" })).toBeFocused();
  await tablet.keyboard.press("Enter");
  await expect(throwing.getByRole("status")).toContainText("(d20)");
  await expect(throwing.getByRole("status")).toContainText("=");
  await expectFitsScreen(tablet);
  await tablet.keyboard.press("Escape");
  await expect(stealth).toBeFocused();
  expect((await scripts()).filter((url) => /Stage3D/.test(url))).toEqual([]);
  await tablet.emulateMedia({ reducedMotion: null });

  // Damage is applied, shown and undone from the health bar, whichever tab is open.
  await tablet.getByRole("tab", { name: "Combate" }).click();
  await tablet.getByRole("button", { name: /^Puntos de golpe: / }).click();
  const health = tablet.getByRole("dialog", { name: "Vida de Elandra" });
  const status = health.getByRole("status").first();
  const before = await status.textContent();
  await health.getByLabel("Cantidad", { exact: true }).fill("3");
  // It says how the health will be left before applying.
  await expect(health.getByRole("button", { name: /^Daño/ })).toContainText(
    "quedan",
  );
  await health.getByRole("button", { name: /^Daño/ }).click();
  await expect(status).not.toHaveText(before!);
  await health
    .getByRole("button", { name: "Deshacer el último cambio" })
    .click();
  await expect(status).toHaveText(before!);
  await expectFitsScreen(tablet);

  // The game master's room follows the sheet live.
  await health.getByRole("button", { name: "Cerrar" }).click();
  await tablet.getByRole("tab", { name: "Más" }).click();
  await tablet
    .getByLabel("Sala en la que juega")
    .selectOption({ label: "La cripta olvidada" });
  await tablet.getByRole("tab", { name: "Combate" }).click();
  const gm = await otherDevice(browser, tablet);
  await gm.getByRole("link", { name: /La cripta olvidada/ }).click();
  const table = gm.getByRole("region", { name: "Personajes de la mesa" });
  await expect(table).toContainText("Sano");
  await tablet.getByRole("button", { name: /^Puntos de golpe: / }).click();
  await health.getByLabel("Cantidad", { exact: true }).fill("999");
  await health.getByRole("button", { name: /^Daño/ }).click();
  await expect(table).toContainText("Caído");
  // At 0 the critical hit can still be marked, and the death saves wait on the sheet.
  await expect(
    health.getByRole("checkbox", { name: "El daño es de un golpe crítico" }),
  ).toBeVisible();
  await health.getByRole("button", { name: "Cerrar" }).click();
  const deathSave = tablet.getByRole("button", {
    name: "Tirar Salvación contra muerte",
  });
  await expect(deathSave).toBeVisible();
  await expectFitsScreen(tablet);

  // A roll made on one device shows up in the room on the other.
  await deathSave.click();
  const save = tablet.getByRole("dialog");
  // The colour of the dice is chosen on the device and kept.
  await save.getByText("Ajustes de los dados").click();
  await save.getByRole("radio", { name: "Rojo" }).check();
  // In motion, so this one goes through the 3D dice where the machine can draw them.
  await save.getByRole("button", { name: "Lanzar" }).click();
  await expect(save.getByRole("status")).toContainText("(d20)", {
    timeout: 30_000,
  });
  await save.getByRole("button", { name: "Cerrar" }).click();
  await deathSave.click();
  await save.getByText("Ajustes de los dados").click();
  await expect(save.getByRole("radio", { name: "Rojo" })).toBeChecked();
  const rolls = gm.getByRole("region", { name: "Tiradas de la sala" });
  await expect(rolls).toContainText("Salvación contra muerte");
  await save.getByRole("button", { name: "Cerrar" }).click();
  await expectFitsScreen(gm);
  await gm.context().close();
  await tablet.context().close();
});
