# AGENTS.md

Tapete (antes Role Manager; los identificadores internos conservan ese nombre, D-90) es una web open source (MIT) y self-hosted para jugar a rol en persona: salas, hojas de personaje asistidas, manual y tablero proyectado en una TV o tablet. El público principal son **jugadores novatos**.

**Estado:** fases 0 a 4 cerradas y versión 0.1.0 publicada (31-12-2026). El rediseño de la interfaz (`docs/rediseno.md`) está cerrado. La fase 5 (partida en vivo) está en marcha, empezando por el bloque de combate (`docs/fase-5.md`). Desplegada en https://rpg.miwoo.es y actualizada con cada cambio. **Todavía no está en producción** (D-94).

## Antes de empezar

- `docs/fase-N.md`: tareas de la fase actual. Es lo primero que debes leer.
- [docs/ejecucion.md](docs/ejecucion.md): modelo por tarea y reparto entre subagentes. Léelo si coordinas.
- [docs/roadmap.md](docs/roadmap.md): fases y criterios de salida. No adelantes trabajo de fases posteriores.
- [docs/requisitos.md](docs/requisitos.md): requisitos con ID y glosario.
- [docs/arquitectura.md](docs/arquitectura.md): léelo antes de tocar datos, tiempo real o sistemas de juego.
- [docs/decisiones.md](docs/decisiones.md): no reabras una decisión aceptada sin consultarlo.

## Stack

Bun 1.5+, Turborepo, Vite, React, TanStack Router y Query, shadcn/ui, Hono, Drizzle con SQLite, Better Auth, Konva y Zod.

- Usa Bun para todo: nada de npm, pnpm, yarn, Jest, Vitest, ESLint, Prettier ni Biome.
- `bun test`, `bun check` (tipos), `bun lint` y `bun fmt` son comandos de Bun desde la 1.5.
- Un único proceso, `apps/server`, sirve API, WebSockets y la web compilada. No hay Next.js ni SSR.

- Varias librerías pueden ser más recientes que tu conocimiento. Consulta su documentación actual antes de usarlas; no inventes APIs.
- Se desarrolla en Windows y se despliega en Linux: los scripts deben funcionar en ambos.

## Comandos

Desde la raíz, con Bun 1.5.0 (`packageManager`). Verificados en local en Windows.

- `bun install --frozen-lockfile`: instala dependencias con el lockfile fijado.
- `bun run dev`: arranca todo. El servidor escucha en `http://localhost:3000` y la web de desarrollo en `http://localhost:5173` (Vite redirige `/api` y `/ws`). Si queda un Vite de otra ejecución en el 5173, falla: páralo antes. Las rutas `/lab` solo existen en desarrollo (`/lab/dice` prueba los dados 3D).
- `bun run build`: compila todos los paquetes y la web.
- `bun run test`: tests de todos los paquetes.
- `bun run typecheck`: comprobación de tipos.
- `bun run lint`: `bun lint` integrado.
- `bun run format` y `bun run format:check`: formatea o comprueba con `bun fmt`. Excluyen `docs/`.
- `bun run e2e`: compila y ejecuta Playwright. En local usa Chrome instalado; el CI instala Chromium.
- `bun run media`: compila y regenera las capturas y los GIF del README (`docs/media/`, guion en `apps/web/media/`). Necesita `ffmpeg`; hay que ejecutarlo cuando cambie la interfaz y revisar las imágenes.
- `docker compose up -d --build`: arranca la aplicación en contenedor con el volumen `role-manager-data`. Antes crea `.env` con las variables de `apps/server/.env.example` (en la raíz no hay `.env.example`); `HOST_PORT` elige el puerto del host (por defecto 3000). Borrar datos: `docker compose down -v`.

## Reglas que no se rompen

1. **Lo oculto no sale del servidor.** Filtra por audiencia (`gm`, `player`, `display`) antes de enviar, nunca en el navegador.
2. **Los permisos se comprueban en el servidor**, con las funciones de `packages/core`.
3. **Drizzle solo se usa en `packages/db`.** El resto pasa por los repositorios. PostgreSQL llegará en la fase 6 y depende de esto.
4. **Los dados se tiran en el servidor**, nunca en el navegador. La animación solo representa el resultado.
5. **Las reglas de juego viven en su paquete `system-*`**, como código puro y con tests. `core` no sabe qué es una clase de armadura.
6. **Solo contenido con licencia compatible.** De D&D, únicamente lo que está en el SRD 5.2.1. No completes reglas, conjuros ni monstruos de memoria: cópialos de la fuente.
7. **Nada debe exigir Internet** en tiempo de ejecución, salvo lo marcado como opcional (por ejemplo, YouTube).

## Convenciones

- Código, identificadores y commits en inglés; interfaz y documentación en español.
- Los textos visibles van en los ficheros de traducción, no en los componentes.
- En el código, `token` es la pieza del tablero y `character` la hoja de personaje.
- Las hojas guardan IDs estables del contenido, no nombres traducidos.
- Valida con Zod todo lo que entra: formularios, mensajes WebSocket y JSON de la base de datos.
- Si un término de juego aparece en pantalla, un novato debe poder consultar qué significa.

## Al terminar una tarea

- Ejecuta lint, formato, tipos y tests. Si algo falla o no se ha probado, dilo.
- Marca lo completado en `docs/fase-N.md` y, si procede, en el roadmap.
- Si eres un subagente, no marques ni hagas commit: lo hace quien coordina.
- Crea un commit por cada funcionalidad o corrección, sin mezclarlas.
- Al acabar, sube y despliega siguiendo «Publicar y desplegar». No hace falta pedir permiso.
- Registra las decisiones nuevas en `docs/decisiones.md`.
- Cuando existan comandos reales, documéntalos aquí y actualiza el estado.

## Publicar y desplegar

El propietario autoriza de forma permanente hacer push a `origin/main` y desplegar en https://rpg.miwoo.es (D-75). El trabajo no está terminado hasta que el cambio funciona allí.

1. Comprueba en local: `bun run format:check`, `bun run lint`, `bun run typecheck`, `bun run test` y `bun run e2e`. Si algo falla, no subas.
2. `git push origin main`. El repositorio es público: revisa que no vaya ningún secreto ni dato personal.
3. Espera a que termine el CI de ese commit (`gh run watch`, unos 5 minutos). Si falla, corrígelo y repite; no despliegues un commit en rojo.
4. Despliega en Dokploy el compose `role-manager` del proyecto `Role Manager` con el subagente `dokploy-deployer` (autorizado para esto). Usa **deploy** (`compose-deploy`), que descarga el código; «redeploy» puede reconstruir el anterior.
5. Verifica: el despliegue corresponde al commit subido y `https://rpg.miwoo.es/api/health` responde `{"status":"ok","database":"ok"}`.
6. Informa de lo desplegado. Si las pantallas emparejadas necesitan recargarse, dilo.

Varias tareas seguidas: un commit por cada una y un solo push y despliegue al final. Si algo queda a medias, no lo subas a `main`.

**Mientras la aplicación no esté en producción** (D-94), las migraciones de base de datos y los cambios que puedan perder datos se despliegan sin pedir permiso y sin copia previa; di en el informe que iban. El propietario avisará cuando pase a producción, y entonces hará falta permiso y copia (ver `docs/instalacion.md`).

Pide permiso antes de:

- borrar o recrear el volumen de datos, o cambiar variables de entorno, el dominio u otros servicios de Dokploy;
- forzar un push, o crear etiquetas y releases.

Si el despliegue falla o la comprobación no responde, di qué versión ha quedado en marcha y no toques los datos para arreglarlo.

## Aspecto (rediseño)

- Colores solo por su nombre (`bg-card`, `text-primary`, `border-input`…), definidos en `packages/ui/src/styles.css`; `styles.test.ts` comprueba el contraste. Las vistas de la pantalla son siempre oscuras.
- Iconos: `lucide-react`, con `aria-hidden`. Un botón solo con icono lleva `aria-label`.
- Cabecera y menú de la cuenta: `features/shell/`.
- Hoja: `features/characters/` (`SheetHeader`, `HealthDialog`, `CombatPanels`, `SkillsPanel`, `SpellsPanel`, `StatusPanels`; lo puro en `sheetLogic.ts`). El «?» es `features/manual/HelpMode.tsx`.
- Tablero: `Board.tsx` une `BoardTopBar`, `ToolRail`, `SidePanel` y las fichas junto a la pieza (`AnchoredCard`, `cardPlacement.ts`). Qué herramienta y pestaña tiene cada escena: `layout.ts`.
- Sala: `RoomPage`, `PlayTab` y `PrepareTab`. Las pestañas van en la URL (`?tab=preparar`).
- Textos nuevos: espacio propio con su función (`sheetView`, `boardLayout`, `room`…), fuera del árbol tipado. `parseInterpolation: false` en `i18n/index.ts` evita un fallo de tipos intermitente (TS2589): no lo quites.
- E2E del tablero: `e2e/board-helpers.ts`. Con `E2E_PORT` dos copias del repositorio pueden probar a la vez.

## Dónde está cada cosa (fase 1)

- Permisos: `packages/core/src/permissions.ts` (`can`). Toda ruta de sala pasa por `routes/room-access.ts`, que responde 404 a quien no es miembro.
- Datos: repositorios en `packages/db/src` (`users`, `rooms`, `invitations`). Las garantías (un máster como mínimo, un uso de invitación, un enlace de contraseña) son transacciones síncronas o una sola sentencia; no leas y escribas con `await` en medio.
- Rutas del servidor: `apps/server/src/routes/*`; tests con `createTestApp()` de `test-helpers.ts`.
- Registro y entrada: rutas propias en `routes/account.ts` por encima de Better Auth (D-37). Límite de intentos en `rate-limit.ts`; detrás de un proxy, `TRUST_PROXY=true`.
- Web: `apps/web/src/features/{auth,rooms,admin,shell}`, textos en `i18n/es.ts`, redirección tras entrar solo con `safeRedirect`.
- E2E: `apps/web/e2e/*.e2e.ts`; el servidor arranca con una base de datos nueva (`e2e/server.ts`).
- Migraciones: `bun run db:generate` en `packages/db`; la del primer administrador es SQL propio (`--custom`).

## Dónde está cada cosa (fase 2)

- Contenido del manual: `packages/system-dnd5e/content/es/*.json` (generado; no se edita a mano) y `guide/es.json` (la guía, escrita por el proyecto). Las correcciones al texto del PDF solo van en `source/corrections.json`, con su motivo.
- Importador: `packages/system-dnd5e/scripts/` (`bun run import` en ese paquete; necesita el `pdftotext` de Xpdf 4.x, ver `scripts/README.md`). Auditoría contra el PDF: `scripts/audit.ts`, `scripts/audit-numbers.ts` y `scripts/check-rules.ts`.
- Carga en el servidor: `@role-manager/system-dnd5e/content` (`loadCatalog`, `loadGuide`); la web solo importa tipos.
- API: `apps/server/src/routes/manual.ts` (`/api/manual/*`, con sesión). Búsqueda FTS5 solo en `packages/db/src/manual-search.ts`; el índice se reconstruye al arrancar si cambia el contenido.
- Web: `apps/web/src/features/manual/` (listados, detalle, búsqueda, guía y panel de términos `TermPanel.tsx`, reutilizable) y `features/legal/` (`/licencias`, pública). Textos en `i18n/es.ts`.
- Licencias: `NOTICE.md` separa el código (MIT) del contenido (CC-BY-4.0).
- E2E: `z-manual.e2e.ts` va después de `rooms.e2e.ts` a propósito (usa la cuenta que crea ese test).

## Dónde está cada cosa (fase 3)

- Reglas de personaje: `packages/system-dnd5e/src/`: `character.ts` (elecciones, estado y migraciones), `engine/` (hoja con desglose, opciones, validación, recomendaciones, asistente, partida y tiradas), `pregenerated.ts` y `reference-cases.ts`. La web importa en tiempo de ejecución solo `@role-manager/system-dnd5e/changes` y `/coins` (D-98).
- Datos de creación: `content/es/creation.json`, generado por `scripts/creation.ts`.
- Dados: fórmulas y generador en `packages/core/src/dice.ts`; colores en `packages/protocol/src/dice.ts`.
- API: `apps/server/src/routes/characters.ts` y `rolls.ts`. Lo que ve cada uno se construye campo a campo. Las tiradas ocultas se filtran con `canSeeRoll`.
- Tiempo real: `apps/server/src/room-hub.ts` avisa por `/ws` solo con identificadores (D-63); en la web, `features/rooms/useRoomEvents.ts`.
- Web: `features/characters/` (asistente y hoja; los enlaces de términos en `terms.ts`) y `features/dice/` (`RollDialog.tsx`, `Stage2D.tsx`, `three/`). El escenario 3D se carga solo al tirar: no lo importes de forma estática.
- E2E: `z-characters.e2e.ts` va después de `rooms.e2e.ts` y comparte su cuenta.

## Dónde está cada cosa (fase 5)

- Bestiario: `packages/system-dnd5e/content/es/monsters.json` (generado por `scripts/monsters.ts`, D-91), con `loadBestiary`. No forma parte del manual: solo lo pide el máster.
- Combate (D-92): lógica pura y vistas por audiencia en `packages/core/src/combat.ts`, mensajes en `packages/protocol/src/combat.ts`, tabla `combat` y rutas en `apps/server/src/routes/combat.ts`. La vida de un personaje está en su hoja.
- Web: `features/combat/`: `CombatPanel.tsx` (máster, pestaña «Combate» del tablero), `DisplayTurns.tsx` (pantalla), `RoomCombat.tsx` y `SheetCombat.tsx` (quien juega). Textos en `i18n/combat.es.ts`.
- Combate y fichas (D-93): el combate guarda la ficha de cada criatura y la ficha su criatura (`token.monsterId`). Toda escritura de fichas pasa por `board-hub` (`watch` y `edit`), que avisa al combate antes de enviar (`followTokens`, `adoptTokens` en `core`). Marcas de turno y caídos en `features/combat/marks.ts`; la ficha junto a la pieza, `TokenCombat.tsx`. Tests en `apps/server/src/combat-tokens.test.ts`.
- Ataque guiado (D-95): `features/combat/AttackPanel.tsx`, `POST /combat/attack` y la regla en `system-dnd5e/src/attack.ts`.
- Enemigos preparados (D-97): `features/combat/PreparedEnemies.tsx` y, puro, `prepared.ts` (agrupa por sala).
- Ayuda de turno (D-96): reglas en `system-dnd5e/src/engine/turn.ts`, dados de conjuros, rasgos y poción en `effects.ts` (cada uno debe aparecer en el texto del manual), `GET /api/characters/:id/turn`, web en `features/turn/` y textos en `i18n/turn.es.ts`.
- E2E: `z-zzcombat.e2e.ts` va el último: usa las cuentas y los personajes que dejan los anteriores.

## Dónde está cada cosa (fase 4)

- Tablero: `packages/core/src/board.ts` (vistas por audiencia), `packages/protocol` (intents y eventos, límites), `apps/server/src/board-hub.ts` (cola por sala) y `room-hub.ts` (avisos solo con identificadores, D-63). Coordenadas en D-70.
- Imágenes: `routes/assets.ts` y el pipeline (`Bun.Image`, GIF saneado a mano). Las imágenes se sirven solo si están en la escena mostrada; 404 igual en todos los casos de no acceso.
- Pantallas: emparejamiento en `routes/displays.ts` y `packages/db/src/pairings-repository.ts`; vista en `/ws/display` (D-68). Web: `features/board/` y `features/dice`.
- Tiradas en la pantalla (D-77): aviso en `routes/rolls.ts` (`publish`), datos en `GET /api/displays/rolls`, web en `features/dice/TableRolls.tsx`. La pestaña «Mesa» del tablero (tiradas y personajes) se monta al abrirla por primera vez.
- Presencia: `apps/server/src/presence.ts`, latido en `packages/protocol/src/messages.ts` (15 s y 90 s, D-72); web en `features/rooms/presence.ts` y `PresenceChips.tsx`.
- Copias: `apps/server/src/backup.ts` y `cli/` (`bun run backup`, `bun run restore`), guía en `docs/instalacion.md`.
- Pruebas de fugas y rendimiento: `leak-fuzz.test.ts` (1000 secuencias), `latency.bench.ts` (localhost), `upgrade.test.ts` (actualización desde antes de la fase 4).
- GIF (opcional, D-80): `apps/web/src/features/gifs/` y `routes/gifs.ts`. GIPHY prohíbe guardar o intermediar sus medios: solo se guarda el identificador y las peticiones salen del navegador.
- Generador de mapas (D-81): `apps/web/src/features/mapgen/` (`generate.ts` es puro y con tests, `render.ts` dibuja en canvas, textos en `i18n/mapgen.es.ts`). Cada etapa tiene su propio flujo de azar: mantenlo para que cambiar una opción no rehaga el mapa. Se carga solo al abrirlo.
- Generador de pueblos y ciudades (D-83): `features/mapgen/town/` (`generate.ts`, `warp.ts`, `places.ts` y `polygon.ts` son puros y con tests; `render.ts` dibuja). Mismos flujos de azar separados. Es código propio: el de Watabou es GPL-3.0 y no se puede copiar ni portar.
- Generador de mazmorras y niebla (D-84): `features/mapgen/dungeon/` (`generate.ts` y `view.ts` puros, `render.ts` dibuja en canvas), panel en `features/board/DungeonPanel.tsx`. La escena guarda la mazmorra y lo descubierto; lo que ve la mesa sale solo de `publicDungeon` y `tokenInSight` en `packages/core`.
- Lugares del reino (D-85): `features/mapgen/realmPlaces.ts` los saca del reino, `features/board/mapPlaces.ts` (puro) decide qué generador pide cada uno, `PlacesPanel.tsx` y `MapGeneration.tsx`; el árbol de escenas, en `sceneTree.ts` (puro). Solo van en la vista del máster.
- Seguridad de arranque: `config.ts` rechaza el secreto de ejemplo y fija `MAX_REQUEST_BYTES` (D-73).

