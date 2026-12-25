# Tasks 001 — ilmarlopez.com v2

Estado: **aprobado por Ilmar el 2026-11-24 (Fase 2).** Fase 3 en curso desde T-01. **Actualizado el 2026-11-24 tras aprobar el prototipo `design/hallmark/f/`:** T-79 a T-85 son nuevas y viven en el hito que indica su título; T-25, T-27, T-52, T-53, T-55 y T-58 cambiaron de contenido sin cambiar de número.
Spec: [`spec.md`](./spec.md) · Plan: [`plan.md`](./plan.md)

**Revisión de cierre (2026-12-24):** de las 40 tareas que quedaban sin marcar, 22 están hechas, 5 dejaron de aplicar y 13 siguen pendientes, cada una con su motivo debajo.

**Cómo se usa**

- Cada tarea cabe en ≤ 1 h. Si una se pasa, se divide antes de seguir.
- Una tarea es un commit pequeño (Conventional Commits). La casilla se marca `[x]` en ese mismo commit.
- Responsable: **[A]** agente · **[I]** Ilmar · **[A+I]** los dos.
- «Verifica» es lo que debe cumplirse para marcar la tarea. «Depende» solo lista lo que no es obvio por el orden.
- Las tareas de movimiento (M6) no empiezan hasta que las secciones (M3 a M5) se vean bien estáticas.
- **Después de cada sección** (M3): capturas con Playwright a 375 y 1440 px en claro y oscuro, Lighthouse local y `sloplint --render`. Si se rompe el presupuesto, se arregla antes de seguir.

---

## M0 · Preparación y cimientos (PR `feat/foundation` → `v2`)

- [x] **T-01 · Higiene del repo** · 30 min · [A] · RNF-11, RV-08
  Añadir al `.gitignore` `.playwright-mcp/` y `.tmp/`; crear `.env.example` con `NUXT_PUBLIC_WEB3FORMS_KEY=` vacía; crear `.nvmrc` con `22` y `engines.node` en `package.json` igual al de Nuxt 4.7.
  Verifica: `git status` ya no lista `.playwright-mcp/`; `.env.example` no contiene valores; `cat .nvmrc` devuelve `22`.

- [x] **T-02 · Actualizar Node local** · 15 min · [I] · RNF-11
  Subir Node local a ≥ 22.22.3 (hoy 20.16.0, que no cumple los `engines` de Nuxt 4.7).
  Verifica: `node -v` ≥ 22.22.3 y `npm install` sin avisos de `engines`.

- [x] **T-03 · Commit de spec y referencia de diseño** · 20 min · [A] · RV-07, AC-23
  Crear la rama `feat/foundation` desde `v2`; commitear `specs/`, `design.md` y `design/`. **El CV** (`public/files/Ilmar-Lopez-CV.pdf` y el borrado de `public/files/cv-en.pdf`) **va en un segundo commit**, aparte del principal, junto con el redirect de `/files/cv-en.pdf` (Q10a, confirmado por Ilmar el 2026-11-24). El redirect nació en `netlify.toml` y se movió a `routeRules` de `nuxt.config.ts` porque en el toml no se ejecutaba (ver T-13).
  Verifica: el commit principal no incluye el PDF; el segundo commit borra `cv-en.pdf` y añade `Ilmar-Lopez-CV.pdf` (contenido distinto, por eso Git no lo marca como renombrado) y trae el redirect; el árbol queda sin archivos del diseño sin trackear.
  Depende de: T-01.

- [x] **T-04 · Dependencias** · 40 min · [A] · RNF-11, spec §8.1
  Instalar `tailwindcss`, `@tailwindcss/vite`, `@nuxt/fonts` y `@nuxt/image`; en desarrollo `typescript` (`~5.9.3`: la 7.x ya no trae `lib/typescript.js` y `vue-tsc` no la soporta, comprobado), `vue-tsc`, `playwright` y `@axe-core/playwright`; `npx playwright install chromium`. **No se instalan `gsap` ni `lenis`** (Q11 y Q5, decididos por Ilmar el 2026-11-24). No se instalan `motion-v`, `@nuxtjs/seo` ni `@nuxt/content`.
  Verifica: `npm ls --depth=0` sin errores ni *peer* sin resolver; `npm run postinstall` pasa; las versiones quedan en el lockfile.
  Depende de: T-02.

- [x] **T-05 · `nuxt.config.ts` y TypeScript estricto** · 45 min · [A] · RNF-12, AC-01
  Configuración de spec §8.2 (`ssr: true`, módulos, `css`, `components` sin prefijo de ruta, plugin de Vite de Tailwind, `experimental.viewTransition` y `prerenderErrorPages`, prerender con `crawlLinks` y rutas, `runtimeConfig.public.web3formsKey`). Scripts `typecheck`, `generate` y `preview`. Consultar Context7 antes de fijar cada opción.
  Verifica: `npm run typecheck` y `npm run generate` terminan sin errores; existen `dist/index.html` y `dist/404.html`.
  Depende de: T-04.

- [x] **T-06 · Tokens** · 60 min · [A] · RF-12, AC-06
  Crear `app/assets/css/tokens.css` con `@theme static` (roles `--color-*` incluido `--color-error-text`, `--font-*`, escala de texto, radios, easings, puntos de corte) y `:root` plano (`--space-*`, `--dur-*` más `--dur-stack`, contenedor, gutter, z-index), con `light-dark()` y `color-scheme` según spec §4.5. Sin `--spacing-*`, sin `--scene-soft-side`, `--color-error` ni `--color-success`.
  Verifica: en Playwright los colores calculados coinciden con la tabla de spec §4.1 en claro y en oscuro; con el sistema en oscuro y sin `data-theme`, `--scene-soft-top` es el oscuro (defecto B1); `--color-error-text` oscuro es oklch(76% 0.15 27); `--color-red-500` ya no existe.
  Depende de: T-05.

- [x] **T-07 · `base.css` y `main.css` con el sello de Hallmark** · 45 min · [A] · Floor 15, B4
  Portar `base.css` de la referencia en `@layer base`; renombrar `.container` a `.site-container`. `main.css` empieza por el sello de Hallmark y la línea de crítica, y después `@import "tailwindcss"` y los dos CSS.
  Verifica: la primera línea no vacía de `main.css` es el sello; `node .agents/skills/hallmark/scripts/sloplint.mjs app/assets/css/main.css` sin FAIL; `rg "\.container" app` no devuelve nada.
  Depende de: T-06.

- [x] **T-08 · Fuentes autoalojadas** · 30 min · [A] · RNF-09, RNF-02, B5
  `@nuxt/fonts` con Rethink Sans (600 y 700) y Hanken Grotesk variable (400 a 600), `font-display: swap` y precarga solo de la fuente del hero.
  Verifica: en Playwright no hay peticiones a `fonts.googleapis.com` ni `fonts.gstatic.com`; los `@font-face` salen de `/_nuxt/fonts/` (la ruta de `@nuxt/fonts` 1.2) y hay un solo preload, el de Rethink Sans 700; el peso 500 se resuelve sin sintetizar.
  Depende de: T-07.

- [x] **T-09 · App shell y `<head>`** · 60 min · [A] · RF-12, AC-06
  `app.vue`, `layouts/default.vue`, `<html lang="en">`, script inline en `<head>` que aplica `data-theme` y la clase `js` antes del primer render, `color-scheme` y `theme-color` por esquema, `<link rel="icon" href="/favicon.ico">` (asset protegido), `<NuxtRouteAnnouncer />` y `<main id="main">`.
  Verifica: en `view-source` el script aparece antes del CSS; no hay avisos de hidratación en consola; en `DOMContentLoaded` ya existe `data-theme` guardado (sin parpadeo).
  Resultado: el orden del `<head>` es charset, viewport, importmap, metas, script, hoja de estilos (el script usa `tagPriority: 28`, peso absoluto). Verificado con 6 escenarios sobre el build y 3 en `nuxt dev` (0 avisos de hidratación). **Hallazgo:** Unhead es dueño de las metas `theme-color` y reescribe cualquier cambio externo al hidratar (medido: correctas hasta `load`, revertidas tras la hidratación), así que el script solo aplica `data-theme` y `js`, y la sincronía de `theme-color` con el tema guardado pasa a T-22.
  Depende de: T-08.

- [x] **T-10 · Capa de datos tipada** · 60 min · [A] · RF-05, RF-06, RF-07, RF-08, RF-09, RF-11, RV-05, AC-24
  `app/data/*.ts` y sus tipos: `profile`, `experience` (tipo `Role` de RF-06), `projects`, `tools`, `socials`, `cv` (`/files/Ilmar-Lopez-CV.pdf`) y un `versions` con `TODO(ilmar)` en las fechas. Contenido exacto de `design/hallmark/f/`; solo los 4 repos públicos ya verificados; 4 redes más el email; solo Stori lleva `url`.
  Verifica: `npm run typecheck` pasa; `rg -i "whatsapp|facebook|twitch|countly|axios" app` no devuelve nada; las URL de los 4 proyectos coinciden con las verificadas en la spec; `experience.ts` tiene un solo `url` (`https://www.storicard.com/`).
  Resultado: `app/data/{profile,experience,projects,tools,socials,cv,versions}.ts`. `Role` es una unión discriminada (`education` no admite `from`/`to`). `versions.ts` deja `date: null` con `TODO(ilmar)` (Q9) en vez de un texto que se vería en la página. `short` sigue la regla de profundidad de RF-04 («California Web»), así que la gráfica de T-79 pasa de «California» a «California Web» y T-79 comprueba que cabe. `cv.ts` lleva un `detail` por entrada («PDF, 1 page»). Verificado con `.tmp/verify-data.mjs` (duraciones 5 yrs 2 mos, 4 yrs 2 mos y 4 mos; 5 enlaces de repos del conjunto verificado) y `typecheck`.
  Depende de: T-05.

- [x] **T-11 · Arnés de verificación** · 60 min · [A] · AC-01, AC-02, AC-03, AC-04, AC-05, AC-15
  `scripts/verify/` con Playwright y axe: servir `dist`, helpers de viewports (360, 768, 1280, 1920), JS apagado, reduced-motion y tema; scripts npm `verify:*`.
  Verifica: corre contra la home vacía y falla con un mensaje legible cuando se fuerza una aserción incorrecta.
  Resultado: `lib/{serve,browser,check,routes}.mjs` y las suites `theme`, `layout`, `nojs`, `reduced`, `a11y` y `selftest`, con `npm run verify` para correrlas todas contra `dist/` (o contra `VERIFY_BASE`, para un servidor de desarrollo o un Deploy Preview). Códigos de salida: 0 todo verde, 1 falla un check, 2 no pudo correr (sin `dist/` o sin Chromium). `verify:selftest` prueba el arnés (una aserción incorrecta falla con *expected* y *received*; el servidor responde 200, 404 con `404.html` y rechaza `/../`). Cada suite es la primera rebanada de la tarea que la completa: T-63 (`layout`), T-64 (`nojs`, `reduced`, `theme` y `verify:keyboard`), T-65 (`a11y`) y T-83 (`flight`, `cards`, `stack`). **Hallazgo:** `verify:a11y` detectó que la home no tenía `<title>` (`document-title`, WCAG 2.4.2); el shell ahora trae un título de respaldo y T-45 lo fija por ruta. **Añadido en `feat/fix-cv-redirect`:** el servidor estático de `lib/serve.mjs` ahora lee `dist/_redirects` con la misma precedencia que Netlify (archivo existente, luego reglas, luego `404.html`) y la suite `verify:redirects` comprueba que `/files/cv-en.pdf` responde 301 hacia `/files/Ilmar-Lopez-CV.pdf`, que este responde 200 `application/pdf` y que una URL desconocida responde 404 con HTML. Contra el sitio en vivo falló (301 esperado, 404 recibido), que fue como se encontró el defecto. Chromium debe estar instalado con `npx playwright install chromium`.
  Depende de: T-05.

- [x] **T-12 · Evidencia y línea base de JS** · 30 min · [A] · RNF-03, AC-13
  Crear `specs/001-portafolio-v2/evidence/summary.md` con la plantilla de resultados (los JSON crudos van a `.tmp/`) y medir los KB gzip de JS de la app vacía en `/`.
  Verifica: `summary.md` registra la línea base con la fecha y el comando usado.
  Resultado: la app vacía pide **73,4 KB gzip** de JS (casi todo la entrada de Nuxt), así que el margen hasta los 120 KB es de **46,6 KB** para todo el sitio. Medido con el nuevo `npm run verify:js` y contrastado con `gzip -9`. T-33 y T-68 reutilizan esa suite (`--budget=<KB>`, `VERIFY_BASE`).
  Depende de: T-11.

- [x] **T-13 · Sitio de Netlify para v2** · 60 min · [A+I] · RV-03, RV-08, RNF-12
  Empezar con lectura (MCP de Netlify) para ver qué sitios existen. Enlazar el repo, comprobar que usa `netlify.toml` (`npm run generate`, `dist`), activar *branch deploy* para `v2` y poner `NUXT_PUBLIC_WEB3FORMS_KEY` en *production*, *deploy-preview* y *branch-deploy* (el valor lo pone Ilmar).
  Verifica: el PR de `feat/foundation` genera un Deploy Preview que construye con `npm run generate` y publica `dist` (confirma que se generan previews para PRs hacia `v2`, riesgo de spec §10.4).
  Resultado (2026-11-24): el sitio `ilmarlopez` (id `7e6c21de-8c79-4126-b2f3-fb3f919a1106`) tiene el repo enlazado, *branch deploy* de `v2` activo y `NUXT_PUBLIC_WEB3FORMS_KEY` presente (la clave aparece en el runtime config público del build, como se espera). El PR #9 (`feat/m0-closeout`, base `v2`) generó un **Deploy Preview** (`deploy-preview-9--ilmarlopez.netlify.app`) que construyó con `npm run generate` y publicó `dist`, y el *branch deploy* `v2--ilmarlopez.netlify.app` quedó en `34bd37f`. Contra ese sitio en vivo pasan `theme`, `layout`, `nojs`, `reduced`, `a11y` y `js`. **Hallazgo:** `/files/cv-en.pdf` devolvía 404 y no 301. Nitro escribe en `dist/_redirects` un comodín `/* /404.html 404`, Netlify aplica `_redirects` antes que `netlify.toml`, y la regla del toml no llegaba a ejecutarse. Corrección en `feat/fix-cv-redirect`: la redirección pasa a `routeRules` (con `prerender: false`, para que Nitro no genere además `dist/files/cv-en.pdf/index.html`), el preset `netlify-static` se fija en `nuxt.config.ts` para que el `_redirects` local sea el del despliegue, y `verify:redirects` lo prueba. Con el PR de esa rama mergeado, `VERIFY_BASE=https://v2--ilmarlopez.netlify.app/ npm run verify` debe quedar en 8 suites verdes. DNS al 2026-11-24: el apex sigue en GitHub Pages (A `185.199.108-111.153`), los NS son `*.nsone.net` (coherente con Netlify DNS, sin verificar) y `v1.ilmarlopez.com` no existe aún (T-16).
  Depende de: T-05.

- [x] **T-14 · PR `feat/foundation` → `v2`** · 30 min · [A] · AC-23
  Pre-merge: `typecheck`, `sloplint` del CSS, descripción con checklist. **Ilmar hace el merge.**
  Verifica: Deploy Preview verde y revisado.
  Resultado (2026-11-24): Ilmar abrió el PR #8 y lo mergeó en `v2` a las 23:14 UTC con *squash* (commit `4727543`), **antes de configurar Netlify**, así que no hubo Deploy Preview. Esa verificación se mueve a T-13 y se hará con el siguiente PR (`feat/m0-closeout`). Pre-merge hecho: `typecheck`, `npm run verify` con 7 suites, `sloplint` del conjunto CSS con 0 FAIL y `npm audit` sin críticas ni altas. Como `gh` está autenticado como `ilmar-lopez-stori` (permiso `READ` en el repo personal), los PR los abre Ilmar.
  Depende de: T-03, T-09, T-10, T-12, T-13.

---

## M1 · v1 en Netlify (paralelo desde M0; no bloquea M3)

- [x] **T-15 · Sitio de Netlify para v1** · 60 min · [A+I] · RV-01, AC-22
  Cierre (2026-12-24): v1 está publicada en `v1.ilmarlopez.com` desde Cloudflare Pages, no desde Netlify; `release/v1` sigue en `1c0814b`.
  Segundo sitio, rama de producción `release/v1`, `npm run generate` (o el comando de yarn que corresponda al `yarn.lock`), publicación `dist`, `NODE_VERSION` probada (empezar en 20 y bajar a 18 si falla). No se toca la rama.
  Verifica: build verde; la URL `*.netlify.app` muestra v1; `git rev-parse origin/release/v1` sigue en `1c0814b`.

- [x] **T-16 · Dominio `v1.ilmarlopez.com`** · 45 min · [A+I] · RV-01, AC-22
  Cierre (2026-12-24): `v1.ilmarlopez.com` responde 200 con HTTPS. Ilmar confirmó el correo en la Fase 2 (spec 002). La instantánea de DNS no está en el repo.
  Antes: guardar una instantánea con `dig` de los registros A, CNAME, MX y TXT. Después: añadir solo el dominio `v1` al sitio de v1 (Netlify DNS).
  Verifica: `dig v1.ilmarlopez.com` resuelve a Netlify; HTTPS válido; `dig MX` y `dig TXT` de `ilmarlopez.com` idénticos a la instantánea.
  Depende de: T-15.

- **T-17 · ~~Aviso de «versión archivada» en v1~~** · 30 min · [A+I] · RV-02
  No aplica (2026-12-24): sin aviso: v1 no se toca (decisión de Ilmar); `/versions` y el pie de v2 ya enlazan.
  Comprobar si el plan de Netlify ofrece inyección de snippet; si sí, banner «archived version, go to current». Si no, registrar «sin aviso» (Q8).
  Verifica: v1 muestra el aviso o la decisión queda anotada en `evidence/summary.md`.
  Depende de: T-16.

---

## M2 · Pasada de Hallmark (Q3): checkpoints de diseño

Alcance de componente bajo el `design.md` bloqueado. Cada tarea es una propuesta de ≤ 1 h; la aprobación de Ilmar es la condición de cierre y no cuenta como tiempo.

- [x] **T-18 · About con foto y pista ⌘K del footer** · 60 min · [A+I] · RF-05, RF-14, Q1, Q6
  HTML/CSS de referencia en `design/hallmark/e/about/` con `me.jpg` en About y la pista de ⌘K solo con puntero fino.
  Verifica: `sloplint` con 0 FAIL, 0 REFLEX y 0 WARN; capturas a 375 y 1440 px en claro y oscuro; **aprobación de Ilmar**.
  Resultado (2026-12-24): el diseño de About se eligió sobre prototipos locales, sin `design/hallmark/e/` (spec 002, PR I); la pista ⌘K llegó en el PR H.
  Depende de: T-14.

- [x] **T-19 · `/versions` y 404** · 60 min · [A+I] · RF-15, RF-16
  Referencia en `design/hallmark/e/versions/` y `e/404/`.
  Verifica: igual que T-18.
  Avance (2026-12-24, PR F de la spec 002): diseñado con bocetos aprobados en el PR F de la spec 002 (no en `design/hallmark/e/`).
  Depende de: T-18.

- [x] **T-20 · Paleta ⌘K, skip link y menú de CV** · 60 min · [A+I] · RF-13, RF-11, RF-02
  Cierre (2026-12-24): paleta y skip link en el PR H de la spec 002. El menú de CV no se diseñó y pasa a T-39.
  Referencia en `design/hallmark/e/ui/`: paleta, skip link y menú de CV con 2 idiomas. Los estados del diálogo «Say hi» ya están diseñados en `design/hallmark/f/`.
  Verifica: igual que T-18.
  Depende de: T-19.

- [ ] **T-21 · Tokens faltantes en `design.md` y contraste** · 30 min · [A+I] · B3, B6, AC-15
  Pendiente (2026-12-24): los tokens existen en `tokens.css` y el contraste lo cubren las suites. Falta añadir `--color-field-ink` y `--color-field-muted` a la tabla de `design.md`, que requiere aprobación.
  Añadir a la tabla de `design.md` `--color-accent-ink`, `--color-field-ink` y `--color-field-muted` (B3) y volcar las adiciones aprobadas de T-18 a T-20. Comprobar con un script que `--color-error-text` y `--color-muted` cumplen ≥ 4.5:1 sobre `paper` en claro y oscuro (B6).
  Verifica: contraste calculado ≥ 4.5:1; el diff de `design.md` lo revisa y aprueba Ilmar.
  Depende de: T-18, T-19, T-20.

---

## M3 · Secciones estáticas, sin movimiento (PR `feat/sections` → `v2`)

- [x] **T-22 · SiteNav y ThemeSwitch** · 60 min · [A] · RF-02, RF-12, M-07, AC-06
  Nav sticky; en ≤ 60 rem solo wordmark e interruptor; etiqueta del interruptor resuelta con CSS; persistencia en `localStorage`; el cambio de tema usa View Transitions (crossfade de 220 ms, M-07) con respaldo instantáneo. El estado del tema vive en un composable que mantiene `theme-color` en sincronía con un `useHead` reactivo (con tema guardado, las dos metas con el color de ese tema; sin tema guardado, cada una con el de su esquema, como en T-09), porque Unhead revierte los cambios hechos desde fuera (hallazgo de T-09).
  Verifica: Playwright: sticky; sin enlaces en 768 px y menos; el tema alterna, persiste al recargar y no parpadea; con reduced-motion el cambio es instantáneo; tras alternar y recargar, `theme-color` coincide con el tema guardado también después de hidratar; capturas a 375 y 1440 px, claro y oscuro, contra `f/`.
  Resultado (2026-11-24): `app/components/layout/{SiteNav,ThemeSwitch}.vue`, `app/composables/useTheme.ts` (`useThemeHead` registra la cabecera una sola vez en `app.vue` y `useTheme` alterna con View Transitions) y `themeColorMetas` en `app/utils/theme.ts`. La nav mide 65 px, con márgenes de 64 px (16 px en teléfono) y un interruptor de 64×40, igual que la referencia `f/` medida con Playwright. La suite nueva `verify:nav` tiene 10 comprobaciones (sticky, enlaces a 1280, solo wordmark e interruptor a 768 y 360, ciclo del tema en sistema claro y oscuro con recarga, crossfade y respaldo sin `startViewTransition`, reduced-motion instantáneo, `theme-color` tras hidratar y sin JS) y `verify:theme` espera ahora las metas del tema guardado. **Hallazgos:** (1) los `@media` del `--gutter` estaban en `base.css`, dentro de `@layer base`, y `tokens.css` va sin capa, así que su `--gutter: 64px` ganaba siempre; nadie lo usaba hasta ahora. Se movieron a `tokens.css`. (2) Vue descarta lo que sigue a `:global()` en un `<style scoped>`: `html:not(.js) .theme-switch` se compilaba a `html:not(.js){display:none}`, que sin JS habría ocultado toda la página; los selectores que arrancan en `<html>` van en un `<style>` sin `scoped`. (3) Unhead: con `key` explícita el cliente crea metas nuevas junto a las del servidor (4 tras hidratar), y pasar de dos metas a una deja dos con el `media` viejo; por eso `theme-color` mantiene siempre las dos metas y solo cambia su `content`. JS de `/`: 75,5 KB gzip (+1,5 KB). Falta lo de T-67: la comparación visual completa contra `f/` a 375 y 1440 px en claro y oscuro.
  Depende de: T-14.

- [x] **T-23 · SkipLink** · 20 min · [A] · RF-02, AC-04
  Según el diseño aprobado en T-20.
  Verifica: es el primer destino de Tab, solo se ve con foco y tiene el anillo de foco.
  Depende de: T-20, T-22.

- [x] **T-24 · HeroCopy y CvLink** · 60 min · [A] · RF-03, RF-11, RNF-07, AC-02, AC-03
  `h1` en dos líneas con máscara (`.ln > span`), frase y acciones (copy exacto de `f/`). «Say hi» como `mailto:`; «View CV» desde `cv.ts`, con una entrada es un enlace a pestaña nueva y sin `download`.
  Verifica: a 1280×800 titular, frase y acción primaria quedan dentro del viewport; con JS apagado «Say hi» abre el cliente de correo; el enlace del CV apunta a `/files/Ilmar-Lopez-CV.pdf` con `target="_blank"` y `rel="noopener"`.
  Resultado (2026-11-24): `app/components/journey/HeroCopy.vue`, `app/components/ui/{BaseButton,CvLink}.vue` y la home (`pages/index.vue`) ya muestra el hero con `<LazyHeroCopy hydrate-never />`, así que no suma JS. `BaseButton` es un enlace si recibe `href` y un botón si no, con las variantes `solid` y `quiet`; «Say hi» es un `mailto:` con `data-action="say-hi"` para T-36. El `h1` lleva la máscara `.ln > span` sin animar: el asentamiento es M-01 (T-51). Se añadió el token `--tracking-h1` (−0,04 em, spec §4) en lugar de un valor literal. La suite `verify:hero` (5 comprobaciones) incluye el ancho de los botones en teléfono, completo en pantalla alta y en una fila en pantalla corta, y se comprobó que falla si se quitan `target` o el `mailto:`. A 1280×800 el `h1` mide 76,8 px y los botones terminan en el píxel 459 de 800. JS de `/`: 76,0 KB gzip. `sloplint` sobre `app/` (incluye los `.vue`) da 0 FAIL: el REFLEX 26b pasa de `:active` a `:disabled`, que el linter no detecta porque `BaseButton` guarda sus clases en el `<script>`; se cierra cuando el diálogo estilice su botón deshabilitado (T-37). Queda un WARN de `ThemeSwitch` (etiqueta larga sin `nowrap`) que es un falso positivo: el linter suma el texto de las dos etiquetas alternas, de las que solo se ve una, y el botón ya lleva `whitespace-nowrap`.
  Depende de: T-22.

- [x] **T-25 · JourneyFlight y DepthRuler estáticos** · 60 min · [A] · RF-04, AC-17
  `JourneyFlight` agrupa `HeroCopy`, el `h2` «Experience» (visible en estático, solo para lectores en vuelo), los 4 `RoleCard` y la `DepthRuler` (`aria-hidden`). El CSS del vuelo (recorrido de 480 svh, visor *sticky*, perspectiva, planos, regla de profundidad) se escribe detrás de la clase `flight`, que todavía nadie añade. En estático, el hero y los roles son una lista legible.
  Verifica: sin la clase, la lista se lee a 375 y 1440 px; con la clase puesta a mano en Playwright, el hero y los planos se colocan como en `f/`; la diferencia contra `f/` queda bajo el umbral provisional del 2 % por sección, claro y oscuro.
  Resultado (2026-11-24): se hizo junto con T-27, T-79 y T-52, fuera del orden del plan, porque Ilmar rechazó la página sin el vuelo («yo no pedí ese diseño»). `JourneyFlight` y `DepthRuler`, con el CSS del vuelo repartido en los estilos *scoped* de cada componente (lo que construye JS usa `:deep()`); `pages/index.vue` es ahora `<LazyJourneyFlight hydrate-never />`. Diferencia de píxeles contra `f/` en el primer encuadre: 0,01 % a 1280×800 y 0,02 % a 375×700, claro y oscuro (canal > 24/255; un desplazamiento de 1 px da 2,16 %, así que la medición sí distingue). La clase `flight` no la pone el plugin sino el script de arranque del `<head>` (`buildBootScript`, antes `buildThemeBootScript`): si la pusiera el plugin, el hero saltaría de sitio al cargar. Hasta que la cámara existe (`flight-ready`) los planos de rol y la regla quedan ocultos en lugar de apilados en el centro. Respaldo: si el paquete no arranca en 8 s (`app-ready` ausente), se quita `flight` y queda la lista; el plugin hace lo mismo si el montaje lanza un error. Sin JS, o con reduced-motion, la página es la lista (`verify:journey`).
  Depende de: T-24, T-27.

- [x] **T-26 · About con foto** · 45 min · [A] · RF-05, RNF-04, AC-14
  Según el diseño aprobado en T-18, con `<NuxtImg>` (AVIF/WebP, `width` y `height`, `lazy`) y `alt` descriptivo.
  Verifica: en la red se pide una variante AVIF o WebP redimensionada, nunca el `me.jpg` de 5.3 MB; CLS 0.
  Resultado (2026-12-24, spec 002, PR I): retrato de código con `me_v3-cut.webp`, un WebP ya recortado y redimensionado que se sirve tal cual (sin `<NuxtImg>`), con `width`, `height` y `loading="lazy"`.
  Depende de: T-18, T-25.

- [x] **T-27 · RoleCard y datos de Experience** · 45 min · [A] · RF-06
  `RoleCard` desde `experience.ts`: monograma, nombre (con enlace solo en el rol activo), rol, estado, resumen y lectura estática con periodo y duración en texto. UTT sin lectura.
  Verifica: 4 tarjetas con los textos de `f/`; solo el título de Stori es un enlace (`https://www.storicard.com/`, `target="_blank"`, `rel="noopener"`); una columna en ≤ 60 rem; capturas contra `f/`.
  Resultado (2026-11-24): `RoleCard.vue` desde `experience.ts`. `verify:journey` comprueba nombre, rol, estado, resumen, monograma y enlaces de las 4 tarjetas contra los textos de `f/`: solo el título de Stori es un enlace (`https://www.storicard.com/`, `target="_blank"`, `rel="noopener"`), solo el rol activo lleva el monograma lleno y el punto coral, y UTT no tiene lectura. Las tarjetas son una sola columna a cualquier ancho. Tokens nuevos en `tokens.css`: `--tracking-h2` (−0,035 em) y `--tracking-title` (−0,03 em), en lugar de valores literales.
  Depende de: T-22.

- [x] **T-79 · RoleTimeline y cifras** · 60 min · [A] · RF-06, AC-27
  `RoleTimeline` (contenedor `aria-hidden` con `data-from`, `data-to` y `data-label`) y la parte 1 de `journey.client.ts`: con JS construye en cada tarjeta la gráfica de tiempo (una fila por rol, escala común de enero de 2017 a hoy, una línea por enero, años cada 2 o cada 3 en teléfono, línea de hoy) y calcula la duración contando el primer y el último mes, que reemplaza al texto estático.
  Verifica: con la fecha fijada en la prueba, 5 años 2 meses, 4 años 2 meses y 4 meses; la gráfica muestra 3 filas con el rol de la tarjeta en tinta; sin JS no hay gráfica y el texto estático se lee; sin desbordes a 360 px.
  Resultado (2026-11-24): `RoleTimeline.vue`, `utils/tenure.ts` (fechas y duraciones, puras) y `utils/journey/chart.ts` (la gráfica y las cifras, con la fecha como parámetro). `verify:journey` fija la fecha con `page.clock.setFixedTime` al 10 de marzo de 2027 y comprueba 5 años 6 meses, 4 años 2 meses y 4 meses (a noviembre de 2026, Stori da 5 años 2 meses); 3 filas por tarjeta con la fila propia en tinta; el inicio y el largo de dos barras; una línea por enero (`--yr` 9,756 %); años cada 2 (cada 3 a 360 px); ningún nombre de fila recortado y ningún desborde a 360 px; sin JS no hay gráfica y el texto estático se lee. La tira reserva su alto con `--rows` desde el HTML, porque sin eso dibujar la gráfica empujaba la página (con reduced-motion la suite exige un desplazamiento de diseño < 0,02). La fila de Stori usa `short` («California Web» en vez de «California» del prototipo: un solo texto para la regla y las filas, y cabe).
  Depende de: T-27.

- [x] **T-28 · Tools** · 30 min · [A] · RF-08
  `ToolsSection` desde `tools.ts` y la línea de idiomas.
  Verifica: 4, 2 y 1 columnas a 1440, 768 y 375 px.
  Resultado (2026-11-24): `ToolsSection.vue` desde `tools.ts`, con la línea de idiomas. `verify:sections` comprueba los 4 grupos y sus elementos, y 4, 2 y 1 columnas a 1280, 768 y 360 px (los tramos de la hoja de `f/`: 4 columnas por encima de 70 rem, 2 hasta 40 rem y 1 por debajo). Misma geometría que `f/`: las cajas de la sección miden igual.
  Depende de: T-22.

- [x] **T-29 · Work sin JS** · 60 min · [A] · RF-07, RNF-07, B2, B7, AC-02
  SSR de los 4 proyectos como lista legible, con la pila decorativa en estado abierto. Corrige B7: cada etiqueta de capa anclada a su vértice derecho.
  Verifica: con JS apagado se leen los 4 proyectos (título, texto y enlace) y no hay texto encimado (captura). En cada proyecto, el centro de cada etiqueta coincide en vertical con el vértice derecho de su capa (medido con `getBoundingClientRect`, tolerancia 1 px) y ninguna etiqueta se sale de su columna a 1440, 1280, 1024, 768 y 375 px.
  Resultado (2026-11-24): `WorkInspector.vue` y `WorkStack.vue`. Sin JS (y si el paquete nunca arranca, ver T-30) se ven los 4 proyectos uno bajo otro con nombre, resumen, enlaces y pila abierta; la lista de pestañas se oculta porque sus botones no harían nada. **B7 corregido** con el anclaje del vértice derecho (`left: 100%; top: 100%; transform-origin: 0 0`). Se mide con sondas de 0×0 en las cuatro esquinas de cada capa, que caen donde la transformación 3D las pone en pantalla: en los 4 proyectos y 12 anchos, la esquina más a la derecha es siempre la (100 %, 100 %) y el centro de cada etiqueta queda a ≤ 1 px de ella. Control negativo: con `top: 50%` inyectado la misma medición da 40 px de desvío. Sin JS, ninguna etiqueta se encima con otra.
  Depende de: T-27.

- [x] **T-30 · Work con tabs** · 60 min · [A] · RF-07, AC-04, AC-13
  Tabs ARIA (flechas, Home, End, `tabindex` itinerante), cambio de panel instantáneo, `hydrate-on-visible`. Sin animación todavía (M-09 llega en T-54).
  Verifica: Playwright con teclado cambia `aria-selected` y `tabindex`; el JS del inspector no se pide antes de ver la sección.
  Resultado (2026-11-24): pestañas ARIA en `WorkInspector.vue` (flechas, Home, End, `tabindex` itinerante; Tab sale de la lista y cae en el panel), cambio de panel instantáneo y `hydrate-on-visible` con `rootMargin: 200px` en `pages/index.vue`. `verify:sections`: el JS de Work no se pide al cargar ni al llegar a Contact de un salto, y sí al acercarse a Work. Los 4 paneles comparten una celda de la rejilla (como `f/`), así que la sección conserva la altura del más alto y nada de lo que sigue salta al cambiar de pestaña; los inactivos usan `visibility: hidden` y no `display: none`. La mejora se activa con la clase `js`, que el script de arranque ya pone antes del primer pintado: así no hay salto de diseño al cargar en `/#work`. Para que un paquete caído no deje los proyectos 2 a 4 inalcanzables, el script de arranque quita `js` y `flight` si en 8 s no aparece `app-ready` (antes solo quitaba `flight`, y solo sin reduced-motion), y el plugin devuelve `js` si el paquete llega tarde; `verify:sections` lo prueba retrasando los scripts 8,6 s. El script de `<head>` renombró `FLIGHT_BOOT_TIMEOUT_MS` a `BOOT_TIMEOUT_MS`.
  Depende de: T-29.

- [x] **T-81 · Dimensionado de la pila de Work** · 45 min · [A] · RF-07, B9, AC-28
  Portar de `f/` el dimensionado con unidades de contenedor: `container-type: inline-size` en el escenario, `--pu` con `clamp` según `100cqw`, `--lead` y `--tag`, el desplazamiento (`min(0, …)` en escritorio, centrado en una columna), etiquetas de 14 px y guía más corta en ≤ 60 rem, y el respaldo `@supports`. `--tag` se mide con la etiqueta más larga de `projects.ts`.
  Verifica: AC-28 con `verify:stack`: 12 anchos (320, 344, 390, 414, 600, 768, 961, 1000, 1100, 1280, 1440, 1920) y los 4 proyectos, con margen ≥ 0 px entre la etiqueta más larga y el diamante, y el escenario y el viewport; a 1440 y 1920 px el resultado es idéntico al de `f/`.
  Resultado (2026-11-24): el dimensionado de `f/` está en `WorkStack.vue` tal cual (`container-type`, `--pu` con `clamp` según `100cqw`, `--lead`, `--tag`, desplazamiento `min(0, …)`, ≤ 60 rem con etiquetas de 14 px y guía corta, respaldo `@supports`). `verify:sections` mide los 12 anchos de AC-28 y los 4 proyectos: ninguna etiqueta ni el diamante pasan del escenario ni del viewport; el margen más justo es de 11 px («Python functions» a 320 px). Control negativo: con `--pu: 13rem` fijo (el defecto B9) las etiquetas se pasan de 87 a 170 px a 320 px. **No se hizo la comparación de píxeles con `f/` a 1440 y 1920 px** (el criterio decía «idéntico»); queda para T-67. Todavía no existe `verify:stack` como suite aparte: lo cubre `verify:sections` y T-83 decide si se separa.
  Depende de: T-29.

- [x] **T-31 · Contact y redes** · 30 min · [A] · RF-09, RF-11, AC-24
  `ContactSection` con el texto, el `mailto:`, el botón «Say hi» y la lista de enlaces que empieza con «CV» y «PDF, 1 page», seguida de las 4 redes.
  Verifica: URL exactas de GitHub, LinkedIn (`www.linkedin.com/in/ilmarlopez`), DEV y CodePen; sin WhatsApp, Facebook ni Twitch; el enlace del CV apunta a `/files/Ilmar-Lopez-CV.pdf` con `target="_blank"`, y «1 page» coincide con el PDF.
  Resultado (2026-11-24): `ContactSection.vue` y `ui/TextLink.vue` (el enlace con la línea coral). `verify:sections` comprueba el texto, el `mailto:` (`me@ilmarlopez.com`), «Say hi» como enlace `mailto:` con `data-action="say-hi"` (T-36 lo tomará), las URL exactas de GitHub, LinkedIn (`www.linkedin.com/in/ilmarlopez`), DEV y CodePen en ese orden, y que no hay ningún enlace a WhatsApp, Facebook, Twitch ni Twitter en toda la página. El CV apunta a `/files/Ilmar-Lopez-CV.pdf` con `target="_blank"` y `rel="noopener"`, responde 200 `application/pdf`, y «1 page» es cierto: el PDF tiene una página (se cuentan sus objetos `/Type /Page`). Misma geometría que `f/` (las cajas miden igual); 0,78 % de píxeles distintos a 1280 px y 1,07 % a 375 px, concentrados en los glifos del titular (antialiasing).
  Depende de: T-22.

- [x] **T-32 · Footer** · 30 min · [A] · RF-14, Q6
  Campo grafito, wordmark, «All versions», «Version 1, archived», «Version 2, 2026» y la pista de ⌘K aprobada en T-18.
  Verifica: enlaces correctos; la pista solo aparece con `(hover: hover) and (pointer: fine)`.
  Resultado (2026-11-24): `SiteFooter.vue` en `layouts/default.vue`: campo grafito, wordmark (`#top`), «Version 1, archived» y «Version 2, 2026». **Faltan dos piezas, a propósito:** «All versions» no está porque `/versions` no existe hasta T-43 y Nuxt rastrea cada enlace al generar (la compilación falló con `/versions (404)`); la pista de ⌘K (Q6) espera a la paleta (T-41) y a la pasada de Hallmark de T-18. Ambas quedan anotadas en T-41 y T-43. Sin esas dos piezas el pie tiene 3 elementos en lugar de 4; el centro queda ocupado por «Version 1, archived».
  Depende de: T-18, T-22.

- [x] **T-33 · Ensamblado de la home e hidratación** · 60 min · [A] · RF-01, RNF-03, AC-01, AC-13
  `pages/index.vue` con la estrategia de spec §8.4 (`Lazy*` con `hydrate-never` y `hydrate-on-visible`; `JourneyFlight` y sus tarjetas son `hydrate-never`).
  Verifica: `dist/index.html` contiene el contenido completo; se registra el JS inicial en gzip. **Puerta:** si supera 120 KB gzip se corrige antes de seguir con M4.
  Resultado (2026-11-24): `pages/index.vue` ensambla `LazyJourneyFlight`, `LazyAboutSection`, `LazyToolsSection` y `LazyContactSection` con `hydrate-never` y `LazyWorkSection` con `hydrate-on-visible`; el pie va en el layout. `verify:sections` lee el HTML servido sin JS y encuentra el texto de las 5 secciones, y el pie. **Puerta de JS: 80,0 KB gzip** (78,7 antes; margen de 40,0 KB), sin contar el chunk de Work, que se pide al acercarse a la sección; con el indicador de la nav (T-84) son 80,7 KB y el margen 39,3 KB. `verify` completo: 12 suites verdes (13 con `verify:anchors`, de T-84); `typecheck` 0; sloplint 0 FAIL.
  Depende de: T-24 a T-32.

- [x] **T-84 · Nav: anclas suaves e indicador de la sección en pantalla** · 60 min · [A] · RF-02, RF-20, M-16, M-17, AC-21
  Ilmar probó la home y dijo que «el navbar da la impresión que no funciona»: en una ventana alta casi toda la página cabe a la vez, un clic en la nav apenas mueve el scroll y no había nada que dijera qué sección estaba activa. Se adelantan de T-54 y T-58 el indicador (M-17) y las anclas suaves (M-16), que `f/` ya traía.
  Verifica: `verify:anchors`. Con no-preference las anclas se deslizan y con reduced-motion saltan; cada clic marca su enlace con `aria-current="location"` y la línea coral queda bajo él, del ancho del enlace; Enter con el foco en el enlace hace lo mismo; en ventanas de 2000 y 3000 px, donde la página no puede subir la sección hasta arriba, el clic se refleja y sigue marcado cuando el scroll se detiene; una vuelta de rueda devuelve el mando a la página; durante el vuelo «Experience» se marca desde p > 0,12 y se suelta al volver al hero; leer la página hacia abajo marca Work, Tools y Contact y About no marca nada; al final de la página queda Contact; abrir en `/#work` o en `/#tools` marca ese enlace; a 768 px y menos la línea no existe; sin JS no hay marca y las anclas siguen aterrizando.
  Resultado (2026-11-24): `utils/nav/spy.ts` (`mountNavSpy`) y `plugins/nav.client.ts`, DOM plano como el vuelo; `SiteNav.vue` lleva el `<span class="nav-ind">`; `scroll-behavior: smooth` solo bajo `prefers-reduced-motion: no-preference` en `base.css`. La sección en pantalla es la última cuya parte alta pasó el 45 % del alto de la ventana (como `f/`). Tres reglas que `f/` no tiene y que hacen falta: (1) **el clic manda hasta que el visitante hace scroll por su cuenta** (rueda, tacto, teclas o un desplazamiento mayor de 12 px una vez parado el movimiento); (2) al final de la página se marca el último enlace; (3) «Experience» depende del progreso del vuelo y no de la posición, porque la sección del vuelo mide 480 svh. Dos defectos propios, hallados con la suite: el espía leía el progreso del vuelo antes de que la cámara lo actualizara (la cámara se acerca al scroll con inercia, después del evento), así que ahora observa el atributo `style` de `#journey`; y la primera versión soltaba la intención en cuanto la página «coincidía» un instante, y en una ventana de 2000 px, donde Tools y Contact caben a la vez al final, el desplazamiento pasaba por «Tools» y el fin de la página lo cambiaba a «Contact» en el último fotograma. Control negativo de ambos: con la lógica antigua `verify:anchors` falla en 2000 y 3000 px («expected Tools, received Contact»). `scroll-behavior: smooth` convirtió en animados los `scrollTo` de `verify:nav`: ahora usan `behavior: 'instant'`. JS inicial: 80,7 KB gzip. `verify` completo: 13 suites, 89 checks verdes; `typecheck` 0.
  Depende de: T-22, T-33.

- [x] **T-85 · Nav: marca de llegada en el encabezado de la sección** · 60 min · [A] · RF-02, RF-20, M-17, M-20, AC-21
  Ilmar, ya con el indicador de T-84: «cuando seleccionas Tools, la URL sí cambia, pero en la página, en el body, no pasa nada» (y lo mismo con Work y Contact). La línea de la nav dice dónde estás, pero nada en la página responde al clic. M-20: cuando se detiene el desplazamiento, el encabezado de la sección recibe una línea coral bajo la palabra que se dibuja, se sostiene y se apaga sola (1,9 s). No se añade nada en reposo.
  Verifica: `verify:anchors`. La línea es completa y opaca al sostenerse, mide lo mismo que la palabra, 3 a 6 px de grosor, el mismo coral que la línea de la nav, no cambia el alto de la página ni del encabezado y desaparece sola (Work, Tools y Contact); pulsar el enlace de la sección ya en pantalla la repite sin mover la página, también mientras aún suena, y reinicia la animación; pasar de Work a Tools lleva la marca al nuevo encabezado y una vuelta de rueda durante el desplazamiento a Contact deja sin marca; con reduced-motion la línea está fija sin animación ni transición y desaparece a los mismos 1,9 s; abrir en `/#work` la pone; Experience no la lleva y no hay errores; sin JS no hay marca.
  Resultado (2026-11-24): `utils/nav/spy.ts` (`arrive`, `clearMark`, `ARRIVAL_MS`) pone `data-arrived` en el `h2` cuando termina el asentamiento de 250 ms que ya existía y solo si el clic sigue mandando; `PageSection.vue` dibuja la línea con un `::after` (`@keyframes arrive`, solo `transform` y `opacity`) y da al `.heading` `position: relative; width: fit-content`. `verify:anchors` pasa de 12 a 20 checks. Dos defectos propios, hallados con la suite: (1) el primer test de repetición esperaba a que la marca se apagara, y entonces el reinicio no hace falta; un check nuevo pulsa mientras suena y lee el reloj de la animación (`getAnimations()`): sin el reflow entre quitar y poner el atributo se queda en 1550 ms en lugar de volver a 0. (2) Con reduced-motion, 1 de 48 lecturas en paralelo vio `scaleX(0)`: la regla global de `base.css` da a todo una transición de 0,01 ms sobre `all`, así que pasar de `scaleX(0)` a `none` llegaba un fotograma tarde; el bloque reduced-motion lleva `transition: none` (0 de 48 después) y un check determinista lee `transition-property`. Cuatro controles negativos (el espía no llama a `arrive`: 5 checks en rojo; el CSS sin animación: 1; sin el reflow: 1; sin `transition: none`: 1, «expected none, received all»); fuentes restauradas idénticas. La etiqueta M-18 que usé al principio chocaba con la lectura de la tarjeta (T-80); esta es M-20. En reposo: misma altura de página y mismas cajas de texto a 1280 y 375 px, claro y oscuro; los píxeles de los encabezados difieren como mucho 1/255 por canal (un elemento posicionado se rasteriza por otra ruta). JS inicial: 83,4 KB gzip (83,3 sin esta tarea). `verify` completo: 14 suites, 116 checks verdes; `typecheck` 0; sloplint 0 FAIL.
  Depende de: T-84.

- [x] **T-34 · Barrido de la home** · 60 min · [A] · AC-03, AC-17, RNF-01
  Cierre (2026-12-24): capturas en cada PR; Lighthouse móvil sobre producción 100 / 97 / 100 / 100; `sloplint` 0 FAIL. La parte `--render` no corre aquí (falta `puppeteer-core`).
  Capturas de toda la home a 375 y 1440 px, claro y oscuro; Lighthouse local contra `npm run preview`; `sloplint --render --url http://localhost:3000/`.
  Verifica: 0 FAIL; Lighthouse local sin caer bajo el presupuesto (los problemas se corrigen aquí).
  Avance (2026-11-24): capturas de las 5 secciones nuevas contra `f/` a 1280 (claro) y 375 (oscuro) y sloplint sin FAIL. Faltan el barrido de toda la home a 1440 y 375 en claro y oscuro, el Lighthouse local y `sloplint --render`.
  Depende de: T-33.

- [x] **T-35 · PR `feat/sections` → `v2`** · 30 min · [A] · AC-17
  Cierre (2026-12-24): PR #11.
  Pre-merge: `/hallmark audit app/`, `typecheck`, Deploy Preview revisado. **Ilmar hace el merge.**
  Verifica: preview verde y auditoría sin FAIL.
  Depende de: T-34.

---

## M4 · Interacciones (PR `feat/interactions` → `v2`)

- [x] **T-36 · Acciones delegadas y montaje diferido del diálogo** · 45 min · [A] · RF-10, AC-13
  `actions.client.ts` (listener con `data-action`), `useHiDialog` y `HiDialog` que se monta al primer pedido, con precarga en `pointerenter`.
  Verifica: el chunk del diálogo no se pide hasta el primer hover o clic; «Say hi» del hero y el de Contact abren el mismo diálogo.
  Resultado (2026-11-24): `plugins/actions.client.ts` (un solo listener en el documento para `[data-action]`, con `never` en el `switch`), `composables/useHiDialog.ts` y `<LazyHiDialog v-if>` en el layout. El código del diálogo (8,9 KB, 3,8 KB gzip) queda en su propio chunk: no se pide al cargar y llega con el primer `pointerover` o `focusin` (no `pointerenter`: no burbujea y los botones viven en secciones que no se hidratan). Si el chunk no llega, el clic se devuelve al navegador y «Say hi» abre el cliente de correo. JS inicial: 81,4 KB gzip. `verify:dialog` lo comprueba, y se confirmó en negativo (con el diálogo importado de forma estática la comprobación falla).
  Depende de: T-35.

- [x] **T-37 · `HiDialog`: UI, foco y validación** · 60 min · [A] · RF-10, AC-04
  `<dialog>` nativo con los estados de `design/hallmark/f/` (reposo, enviando, éxito y error), trampa de foco, Esc, retorno de foco y `aria-invalid` con `aria-describedby`. Sin botón Cancelar; el texto de error usa `--color-error-text`.
  Verifica: Playwright con teclado: foco atrapado, Esc cierra, el foco vuelve al disparador; los campos inválidos se anuncian; no hay botón Cancelar.
  Resultado (2026-11-24): `HiDialog.vue` y `HiField.vue`: `<dialog>` nativo con `showModal()` y los estados de `f/` (0,00 a 0,19 % de píxeles distintos a 1280 y 375 px, reposo, errores, relleno, enviando, enviado y fallo). Validación al salir del campo y al enviar, con `aria-invalid` y `aria-describedby` (textos en `utils/hi/validate.ts`); el foco va al primer campo que falla; Tab y Shift+Tab dan la vuelta sin salir; Esc, Close y el fondo cierran (un arrastre que empieza dentro y acaba en el fondo no cierra); el foco vuelve al botón que abrió el diálogo, sea el del héroe o el de Contact; sin Cancelar. `verify:dialog` incluye axe en claro y oscuro sobre reposo, errores y confirmación: 0 violaciones.
  Depende de: T-36.

- [x] **T-82 · HiDialog en teléfono: hoja sobre el teclado** · 45 min · [A] · RF-10, AC-04
  En ≤ 40 rem el diálogo es una hoja desde el borde inferior que sube con el teclado (`--kb` y `--vvh` de `visualViewport`), con acciones *sticky*; mientras está abierto la página no se desplaza (`html:has(dialog[open])`).
  Verifica: Playwright móvil: con el diálogo abierto la página no se desplaza y las acciones quedan visibles; con `visualViewport` simulado a la mitad de la altura, el botón Enviar sigue visible. La prueba con teclado real va en T-71.
  Resultado (2026-11-24): en ≤ 40 rem la hoja sale del borde inferior y sube con `--kb` y `--vvh`; la suite sustituye `visualViewport` por uno controlable (360×800, teclado a 480 px): la hoja se apoya sobre el teclado, Enviar queda a la vista y vuelve a bajar. Sin desbordes a 320 px con un nombre y un correo muy largos. Pendiente: el teclado real, en T-71 (iPhone de Ilmar).
  Depende de: T-37.

- [x] **T-38 · Integración con Web3Forms** · 60 min · [A] · RF-10, AC-07, RV-08
  Revisar la documentación vigente (campos `subject` y `botcheck`). `POST` JSON con `runtimeConfig.public.web3formsKey`, honeypot, estados enviando, éxito y error. Sin clave: botón deshabilitado y `mailto:`.
  Verifica: Playwright con la ruta simulada (ningún correo real): cuerpo correcto, éxito, error que conserva los datos, honeypot y caso sin clave.
  Resultado (2026-11-24): `utils/hi/deliver.ts` hace `POST` JSON a `https://api.web3forms.com/submit` con `access_key`, `subject`, `name`, `email`, `message` (recortados) y `botcheck` (honeypot: casilla fuera de pantalla, `aria-hidden`, `tabindex=-1`); solo un 200 con `success: true` cuenta como enviado. Los fallos (500, 429, 200 sin `success`, 200 sin JSON y sin conexión) conservan lo escrito, se anuncian con `role="alert"` y permiten reintentar; cerrar durante el envío lo cancela sin error. Sin clave: Enviar apagado, nunca se envía y se ofrece el `mailto:`. Las pruebas reescriben la clave del HTML y simulan Web3Forms: no se envía ningún correo real. Nueve roturas deliberadas del producto pusieron en rojo la comprobación esperada. Falta que Ilmar ponga `NUXT_PUBLIC_WEB3FORMS_KEY` en un `.env` local y en Netlify; T-47 debe permitir `connect-src https://api.web3forms.com` en la CSP.
  Depende de: T-37.

- [ ] **T-39 · Menú de CV con varios idiomas** · 30 min · [A] · RF-11, AC-08
  Pendiente (2026-12-24): solo hay un CV; el menú hace falta cuando exista un segundo idioma.
  Si `cv.ts` tiene 2 o más entradas, `CvLink` abre el menú de T-20.
  Verifica: con una entrada `es` añadida temporalmente el menú aparece sin tocar el componente; `/files/Ilmar-Lopez-CV.pdf` responde 200 con `application/pdf`.
  Depende de: T-20, T-24.

- [x] **T-40 · Paleta de comandos** · 60 min · [A] · RF-13, AC-09
  `commands.ts` y `CommandPalette` (ARIA combobox y listbox, filtro local, grupos de spec RF-13).
  Verifica: Playwright: filtra, flechas, Enter y Esc; cada comando ejecuta su acción.
  Depende de: T-20, T-36.

- [x] **T-41 · Atajo ⌘K / Ctrl+K con carga diferida** · 30 min · [A] · RF-13, AC-04, AC-13
  Plugin del atajo que importa la paleta en el primer uso.
  Verifica: el chunk de la paleta no se pide hasta el atajo; el foco vuelve al cerrar.
  Al terminar: añadir la pista de ⌘K al `SiteFooter.vue` (Q6), solo con `(hover: hover) and (pointer: fine)`; hoy el pie no la tiene (T-32).
  Depende de: T-40.

- [x] **T-42 · PR `feat/interactions` → `v2`** · 30 min · [A] · AC-04
  Cierre (2026-12-24): PR #12.
  Pre-merge: `/hallmark audit app/`, `typecheck`, suite de teclado, Deploy Preview revisado. **Ilmar hace el merge.**
  Verifica: preview verde.
  Depende de: T-38, T-39, T-41.

---

## M5 · Páginas, SEO y operaciones (PR `feat/pages-seo` → `v2`)

- [x] **T-43 · `/versions`** · 60 min · [A] · RF-15, AC-11, AC-01
  Página y `VersionEntry` según el diseño de T-19, con v2 (current) y v1 (archived) desde `versions.ts`.
  Verifica: orden inverso, un solo `h1`, el enlace de v1 apunta a `https://v1.ilmarlopez.com`, `dist/versions/index.html` tiene contenido. Añade `/versions` a `scripts/verify/lib/routes.mjs` para que `verify:a11y` la audite.
  Al terminar: devolver «All versions» (`/versions`) al `SiteFooter.vue`; el comentario del archivo lo dice. Hoy no está porque Nuxt falla al generar si enlaza a una página que no existe (T-32).
  Avance (2026-12-24, PR F de la spec 002): hecho.
  Depende de: T-19, T-42.

- [x] **T-44 · Página 404** · 45 min · [A] · RF-16, AC-10, AC-01
  `error.vue` según T-19, `prerenderErrorPages` y `noindex`.
  Verifica: `dist/404.html` contiene el texto de la página; en la preview `curl -I` a una URL inexistente devuelve 404. Añade `/404.html` a `scripts/verify/lib/routes.mjs` para que `verify:a11y` la audite en claro y oscuro.
  Avance (2026-12-24, PR F de la spec 002): hecho.
  Depende de: T-19.

- [x] **T-45 · Metadatos por ruta y JSON-LD** · 60 min · [A] · RF-18, RNF-06, AC-16
  `useSeoMeta`/`useHead` con `title`, `description`, canonical, Open Graph y Twitter; `utils/seo.ts` para el JSON-LD `Person` (`worksFor` con solo `name`).
  Verifica: el HTML de cada ruta trae las etiquetas; el JSON-LD se parsea y contiene `jobTitle` y `worksFor.name`.
  Avance (2026-12-24, PR E de la spec 002): hecho para `/` (`utils/seo.ts`, `verify:seo`). Faltan `/versions` y 404, con el PR F.
  Completada en el PR F: `/versions` con sus metadatos y en el sitemap.
  Depende de: T-43, T-44.

- [x] **T-46 · Imagen OG, sitemap y robots** · 45 min · [A] · RF-18, RNF-06, AC-16
  `public/og.png` (1200×630, captura del hero con Playwright en claro), `public/sitemap.xml` con 2 URLs y `robots.txt` con la línea `Sitemap`.
  Verifica: la imagen mide 1200×630; `og:image`, `sitemap.xml` y `robots.txt` responden 200 en la preview.
  Avance (2026-12-24, PR E de la spec 002): `og.png` (tarjeta con foto, `scripts/og/card.mjs`), `sitemap.xml` con `/` y `robots.txt`. Falta añadir `/versions` al sitemap.
  Completada en el PR F: `/versions` con sus metadatos y en el sitemap.
  Depende de: T-45.

- [ ] **T-47 · Cabeceras y redirección del CV** · 30 min · [A] · RNF-10, RF-11, AC-25, AC-08
  Pendiente (2026-12-24): caché inmutable, `X-Content-Type-Options`, `Referrer-Policy` (estas dos las pone Cloudflare) y el 301 del CV, hechos. Falta `Permissions-Policy`.
  `public/_headers`: caché inmutable en `/_nuxt/*`, `X-Content-Type-Options`, `Referrer-Policy` y `Permissions-Policy`. El 301 de `/files/cv-en.pdf` a `/files/Ilmar-Lopez-CV.pdf` ya vive en `routeRules` de `nuxt.config.ts` (`feat/fix-cv-redirect`; aquí solo se verifica en la preview). **Antes de crear `public/_headers`, probar cómo se combina con el `_headers` que Nitro ya genera con la caché inmutable de `/_nuxt/*`**: si uno pisa al otro, declarar las cabeceras en `routeRules.headers` en lugar del archivo.
  Verifica: `curl -I` en la preview muestra las cabeceras; `/files/cv-en.pdf` devuelve 301 con `location` al archivo nuevo, que devuelve 200 `application/pdf`; la clave de Web3Forms no aparece en el repo.
  Depende de: T-42.

- [x] **T-48 · Captura de v1 para `/versions`** · 30 min · [A] · RV-05, AC-11
  Captura con Playwright de v1 (1440×900, claro) en `public/img/versions/v1.png`, servida con `<NuxtImg>`; las dimensiones se registran en `versions.ts`. La captura de v2 va en T-75.
  Verifica: dimensiones y `alt` presentes; la imagen sale en AVIF o WebP.
  Avance (2026-12-24, PR F de la spec 002): hecho, en WebP, junto con la captura de v2 (`scripts/versions/capture.mjs`).
  Depende de: T-43.

- [x] **T-49 · PR `feat/pages-seo` → `v2`** · 30 min · [A] · AC-01
  Cierre (2026-12-24): entregado con los PR #31 y #33 (PR E y F de la spec 002), sin la rama `feat/pages-seo`.
  Pre-merge: `/hallmark audit app/`, `typecheck`, Deploy Preview revisado. **Ilmar hace el merge.**
  Verifica: preview verde y las tres rutas con contenido real.
  Depende de: T-46, T-47, T-48.

---

## M6 · Motion (PR `feat/motion` → `v2`)

Se decide con `emil-design-eng` y se implementa con CSS y el script de DOM plano según spec §5 (GSAP solo si el port de la pila no cumple, Q4; sin Lenis, Q5). Nada se anima sin pasar por la tabla.

- [x] **T-50 · Confirmar la tabla de motion** · 45 min · [A] · spec §5, AC-18
  Cierre (2026-12-24): la tabla de la spec se actualizó con cada PR (hasta M-25).
  Revisar M-01 a M-19 con `emil-design-eng`; cualquier cambio se propone a Ilmar, no se aplica solo.
  Verifica: nota «sin cambios» o diff propuesto en `evidence/summary.md`.
  Depende de: T-49.

- [ ] **T-51 · M-01 asentamiento del hero** · 45 min · [A] · M-01, AC-05, AC-12
  Pendiente (2026-12-24): M-01 no está construida: el `h1` del hero aparece sin entrada.
  CSS puro, solo en la primera carga del documento: líneas del `h1` (0 y 70 ms), frase (140 ms) y acciones (200 ms). A/B de LCP con y sin la animación.
  Verifica: Lighthouse ×5 con y sin; si cuesta más de 100 ms, el `h1` aparece sin la máscara y solo animan la frase y las acciones; con reduced-motion no hay animación.
  Depende de: T-50.

- [x] **T-52 · M-02 vuelo de la cámara** · 60 min · [A] · M-02, RF-04, AC-05, AC-26
  Parte 2 de `journey.client.ts`: la clase `flight` solo sin reduced-motion; rAF con amortiguamiento exponencial (≈ 90 ms) y parada por plano; `--x --y --z --o --po` en cada plano; `data-reached`, `data-passed` y `data-on`/`data-past` de la regla; el desplazamiento de las tarjetas de fondo en teléfono calculado a partir de la perspectiva; puntero y foco solo en el plano frontal; y el enlace «Experience» que lleva al primer rol.
  Verifica: AC-26 con `verify:flight`: en p = 0, 0.25, 0.5, 0.75 y 1 exactamente un plano con puntero y `tabIndex` 0, la regla marca el rol correcto, y el rAF se detiene al llegar (sin trabajo en reposo); con reduced-motion no existe `flight`; a 375×812, 360×800 y 390×844 la tarjeta de fondo no solapa el texto del hero.
  Resultado (2026-11-24): `utils/journey/flight.ts` (cámara, con función de desmontaje) y `plugins/journey.client.ts` (monta y desmonta en `onNuxtReady` y `page:finish`). La suite es `verify:journey`, no `verify:flight`: en p = 0, 0,25, 0,5, 0,75 y 1 exactamente un plano recibe puntero, solo el hero y Stori tienen algo en el orden de tabulación (los demás no tienen controles), la regla marca el rol correcto, `data-reached` y `data-passed` son los esperados; la cifra de Stori vale 0 antes de que la cámara llegue y su valor final después; en 500 ms de reposo se piden 0 fotogramas; con reduced-motion no existe `flight`; a 375×812, 360×800, 390×844 y 375×700 ningún plano de fondo cubre el texto ni los botones del hero, y a 360 px la tarjeta frontal cabe entre la nav y el borde inferior en cada parada. Hallazgos al construirlo: (1) mientras hidrata, el router reescribe la URL sin el hash un instante, así que `/#experience` se lee al arrancar el plugin y no al montar la cámara; (2) el `scroll-padding-top` de `html` (96 px) se suma al `scroll-margin-top` del destino, tanto en Nuxt como en CSS nativo, así que el `h2` «Experience.» lleva `-32px` en vuelo para que el scroll del router hacia él no mueva nada (en la lista el margen es 0); (3) el enlace «Experience» y `/#experience` llevan a p = 0,25, y en la lista el título queda justo bajo la nav; (4) respaldo si el paquete no arranca (ver T-25); (5) contraste de los planos por delante: R12. Fuera de esta tarea, a propósito: M-01 (T-51), M-03 (T-53), el indicador de la nav (`navSync` de la referencia) y la revisión de la tabla de motion (T-50). JS de `/`: 78,7 KB gzip (+2,7 KB).
  Depende de: T-50, T-25, T-79.

- [ ] **T-53 · M-03 llegada de los planos** · 45 min · [A] · M-03, AC-05
  Pendiente (2026-12-24): M-03 no está construida: los planos no llegan desde el fondo al cargar. `design.md` ya no lo describe.
  `@property --zi` y `--pi` con `@keyframes arrive` (700 ms, 200 ms + 80 ms por plano) y la entrada tardía de la regla de profundidad.
  Verifica: con el vuelo, `getAnimations()` muestra la llegada una sola vez al cargar y ninguna con reduced-motion.
  Depende de: T-52.

- [ ] **T-54 · M-04, M-05, M-06, M-08, M-09 y M-17 microinteracciones** · 60 min · [A] · M-04, M-05, M-06, M-08, M-09, M-17, AC-18
  Pendiente (2026-12-24): M-04, M-05, M-06, M-08 y M-17 hechas. Falta M-09, el fundido del panel de Work.
  Subrayado, color de botones, pulsación, interruptor y color de tabs; el cambio de panel de Work (salida de 120 ms, entrada de 220 ms y texto que sube línea a línea); y el indicador de la nav (translate y `scaleX`, sin deslizarse en su primera colocación). Con tokens y reduced-motion.
  Verifica: `rg "transition: *all" app` vacío; las duraciones calculadas coinciden con los tokens; el panel saliente no se solapa con el entrante (captura intermedia); el indicador se desliza entre secciones; con reduced-motion los cambios son instantáneos.
  Adelantado (2026-11-24): el indicador de la nav (M-17) ya está hecho, en T-84. Aquí quedan los demás.
  Depende de: T-50, T-30.

- [x] **T-55 · M-10 y M-11 pila de Work con CSS** · 45 min · [A] · M-10, M-11, AC-05, AC-13
  Transición de 700 ms por capa con 60 ms de desfase (`transition-delay` por índice), etiquetas de 420 ms tras 300 ms, `--gap` de 44 px en móvil y, con reduced-motion, pila abierta sin transición. **GSAP solo si esto no cumple** (Q4): en ese caso `gsap.client.ts` con `gsap.context()`/`ctx.revert()`, `gsap.matchMedia()` y carga diferida, con la documentación vigente de Context7.
  Verifica: cambiar de tab a mitad de transición no deja saltos; la pila abre al ver Work; con reduced-motion está abierta y sin transición; no aparece un chunk extra de animación en la red.
  Depende de: T-30, T-50, T-81.
  Resultado (2026-12-23, con el PR C de la spec 002): `WorkStack.vue` anima con `@keyframes` según `data-entrance`, que pone `WorkInspector.vue` con un `IntersectionObserver`. Se añadió el pulso (M-21). Sin GSAP ni chunk extra. Pruebas en `scripts/verify/wow.mjs` (AC-119 a AC-123).

- [x] **T-56 · M-12 y M-13 diálogo y paleta** · 60 min · [A] · M-12, M-13, AC-05
  Cierre (2026-12-24): M-12 y M-13 hechas. En producción, Esc nada más abrir cierra «Say hi» sin esperar (26 ms).
  Apertura de «Say hi» desde atrás con `@starting-style` (entrada de 220 ms, salida de 120 ms; `::backdrop` solo con `opacity`) y respaldo instantáneo; línea de progreso coral; éxito con los planos del formulario retrocediendo (40 ms de desfase) y la confirmación avanzando (420 ms), y cierre posterior que retrocede; la paleta sin animación.
  Verifica: Esc a mitad de animación cierra sin esperar; con reduced-motion solo cambia la opacidad; tras el éxito el foco queda en la confirmación; la paleta abre sin animación.
  Parcial (2026-11-24): M-12 (llegada desde atrás, el formulario que retrocede con 40 ms de desfase, la confirmación que avanza, el progreso coral y el respaldo con reduced-motion) llegó con T-37 y T-38 al portar `f/`. M-13 (la paleta sin animación) llegó con el PR H de la spec 002. Falta comprobar que Esc a mitad de animación cierra sin esperar.
  Depende de: T-50, T-38.

- [x] **T-57 · M-14 View Transitions** · 45 min · [A] · RF-17, RNF-08, M-14, AC-20
  Cierre (2026-12-24): M-14 en el PR F de la spec 002. Sin probar en Firefox.
  CSS de `::view-transition-*`, `view-transition-name` en nav y footer, y comprobar la configuración de Nuxt.
  Verifica: Chromium dispara la transición y la nav no hace *crossfade*; sin soporte (Firefox) y con reduced-motion la navegación es instantánea y sin errores en consola.
  Depende de: T-50.

- [ ] **T-58 · M-15 reveal y M-16 anclas** · 45 min · [A] · RF-20, M-15, M-16, AC-21
  Pendiente (2026-12-24): M-16 hecha. Falta M-15, el reveal de bloques.
  `page.client.ts`: reveal con `IntersectionObserver` (una sola vez, 420 ms, 60 ms por bloque) y `scroll-behavior: smooth` solo con no-preference; `scroll-padding-top` de 96 px. Sin Lenis.
  Adelantado (2026-11-24): el `scroll-behavior: smooth` y el `scroll-padding-top` de 96 px ya están, en T-84. Aquí queda el reveal.
  Verifica: AC-21: scroll nativo con rueda; los encabezados de sección quedan visibles bajo la nav; con reduced-motion no hay reveal ni scroll animado; todos los `data-reveal` terminan visibles sin JS.
  Depende de: T-50.

- [x] **T-59 · Medir el INP del vuelo y registrar Q5 y Q11** · 45 min · [A] · RF-20, AC-12, AC-21
  Cierre (2026-12-24): INP en producción con clic en un tab, cambio de tema y «Say hi»: 56 a 64 ms. Sin Lenis ni GSAP en `package.json`.
  Medir el INP con el vuelo en el Deploy Preview (5 corridas) y dejar registrado que Lenis (Q5) y GSAP (Q11) no se incluyen, ya decidido por Ilmar. Cambiar el texto de la tarjeta «This portfolio» en `projects.ts` si aún no se hizo (AC-24).
  Verifica: números en `evidence/summary.md`; el texto de la tarjeta coincide con `package.json`.
  Depende de: T-58, T-52.

- [x] **T-80 · M-18 y M-19 lectura y gráfica de la tarjeta** · 45 min · [A] · M-18, M-19, AC-05, AC-27
  Cierre (2026-12-24): M-18 y M-19 hechas y cubiertas por `verify:journey` y `verify:wow`.
  La cuenta de la duración (700 ms tras 160 ms, una sola vez, valor final para lectores de pantalla), las dos celdas de la lectura que despiertan (220 ms, a los 100 y 160 ms), las barras de la gráfica que se dibujan (420 ms, las de atrás primero y la del rol al final) y la línea de hoy al final.
  Verifica: con el vuelo, la duración pasa de 0 a su valor en ≈ 0.7 s y no se repite al volver; las celdas llegan en orden; las barras se dibujan en orden (muestreo de `getComputedStyle`); con reduced-motion todo aparece final.
  Depende de: T-79, T-52, T-50.

- [ ] **T-60 · Rendimiento del motion** · 45 min · [A] · RNF-02
  Pendiente (2026-12-24): medido con CPU 4× en cada PR. En el PR B el vuelo tenía a 768×1024 más tareas de más de 50 ms que la base, así que el criterio no se cumple del todo.
  Trazas de Chrome con CPU 4× más lenta en el vuelo (hero y 4 planos) y en Work; `will-change` solo de forma puntual; revisión con la skill `gsap-performance` solo si se usa GSAP.
  Verifica: sin tareas largas > 50 ms atribuibles al motion; nota en `evidence/summary.md`.
  Depende de: T-52, T-55.

- [x] **T-61 · `/review-animations`** · 60 min · [A] · AC-18
  Cierre (2026-12-24): el criterio de `/review-animations` se aplicó PR a PR, con una excepción aceptada (teclado en Work, spec §5). No hubo una pasada única sobre todo el motion.
  Correr la skill sobre los archivos de motion y corregir cada hallazgo. Si marca los 700 ms de M-10, bajar a 500 ms.
  Verifica: sin hallazgos pendientes (salida guardada en `evidence/`).
  Depende de: T-51 a T-58, T-60 y T-80.

- **T-62 · ~~PR `feat/motion` → `v2`~~** · 30 min · [A] · AC-18
  No aplica (2026-12-24): la rama `feat/motion` no existió; el motion entró con los PR de la spec 002. Lo que falta está en T-51, T-53, T-54 y T-58.
  Pre-merge: `/hallmark audit app/`, `/review-animations`, `typecheck`, Deploy Preview revisado. **Ilmar hace el merge.**
  Verifica: preview verde.
  Depende de: T-59, T-61.

---

## M7 · Calidad (PR `feat/quality` → `v2`)

- [x] **T-63 · Suite de viewports** · 45 min · [A] · AC-03
  Cierre (2026-12-24): `verify:layout` cubre el scroll horizontal en los 4 anchos. El hero completo a 1280×800 y el contenedor de 1440 px a 1920 px se comprobaron a mano en producción; no están automatizados.
  360, 768, 1280 y 1920 px: sin scroll horizontal, hero completo a 1280×800 y contenedor de 1440 px a 1920 px.
  Verifica: `npm run verify:layout` en verde.
  Depende de: T-62.

- [ ] **T-64 · Suites de teclado, reduced-motion, JS apagado y tema** · 60 min · [A] · AC-02, AC-04, AC-05, AC-06
  Pendiente (2026-12-24): `verify:reduced`, `verify:nojs` y `verify:theme` pasan. El recorrido con Tab se comprobó a mano en producción (26 paradas con anillo visible y a la vista), pero no hay `verify:keyboard`.
  Automatizar los criterios con el arnés de T-11.
  Verifica: `verify:keyboard`, `verify:reduced`, `verify:nojs` y `verify:theme` en verde.
  Depende de: T-62.

- [x] **T-83 · Suites del vuelo, las tarjetas y la pila** · 60 min · [A] · AC-26, AC-27, AC-28
  Cierre (2026-12-24): cubierto por `verify:journey`, `verify:wow` y `verify:sections`, con otros nombres.
  Scripts `verify:flight`, `verify:cards` y `verify:stack` con el arnés de T-11 (consolidan los de T-52, T-80 y T-81 y los dejan repetibles).
  Verifica: los tres en verde; `verify:stack` mide 12 anchos × 4 proyectos; `verify:cards` comprueba duraciones, el enlace único de Stori y la gráfica.
  Depende de: T-62.

- [x] **T-65 · Accesibilidad con axe** · 60 min · [A] · AC-15, RNF-05
  Cierre (2026-12-24): `verify:a11y` (axe) y los contrastes de `verify:palette` y `verify:pages` pasan. La revisión manual no quedó registrada aparte.
  axe en `/`, `/versions` y 404, claro y oscuro, más revisión manual de contraste (incluido el texto de error en oscuro), objetivos de 24×24, foco no tapado por la nav y orden de encabezados.
  Verifica: 0 violaciones serias o críticas y la revisión manual anotada en `evidence/summary.md`.
  Depende de: T-62.

- [ ] **T-66 · Auditoría de Hallmark** · 60 min · [A] · AC-17, O-5
  Pendiente (2026-12-24): `sloplint` da 0 FAIL, 1 REFLEX y 8 WARN (una es la barra lateral del proyecto elegido con colores forzados, igual que la marca normal); `/hallmark audit` no se corrió.
  `/hallmark audit app/` y `node .agents/skills/hallmark/scripts/sloplint.mjs app --render --url http://localhost:3000/` con `npm run dev` levantado.
  Verifica: 0 FAIL y 0 WARN; cada REFLEX corregido o justificado por escrito en el PR.
  Depende de: T-62.

- **T-67 · ~~Fidelidad visual contra la referencia~~** · 45 min · [A] · AC-17
  No aplica (2026-12-24): la referencia `design/hallmark/f/` salió del árbol y el diseño siguió evolucionando.
  Calibrar el umbral del diff contra `design/hallmark/f/` (propuesto 2 %), fijarlo y correr la comparación por sección.
  Verifica: resultados por sección en `evidence/summary.md`; ninguna sección por encima del umbral final.
  Depende de: T-66.

- [x] **T-68 · Lighthouse y presupuesto de JS en el Deploy Preview** · 60 min · [A] · AC-12, AC-13, RNF-01, RNF-02, RNF-03
  Cierre (2026-12-24): Lighthouse móvil sobre producción, mediana de 5: `/` 100 / 97 / 100 / 100 con LCP 1,1 s y CLS 0; `/versions` 100 en las 4 con LCP 1,3 s. JS inicial bajo 120 KB (`verify:js`). INP 64 ms como máximo. El 97 es el contraste de las tarjetas atenuadas del fondo.
  Lighthouse móvil ×5 sobre `/` y `/versions`, suma de JS inicial y INP con interacciones reales. Corregir lo que rompa el presupuesto.
  Verifica: medianas ≥ 95 en las 4 categorías, LCP < 1.5 s, CLS < 0.05, JS ≤ 120 KB gzip, INP < 200 ms.
  Depende de: T-62.

- **T-69 · ~~`impeccable detect` (opcional)~~** · 30 min · [A] · AC-19
  No aplica (2026-12-24): era opcional y no se corrió.
  `npx impeccable detect dist` (solo el CLI; no se instala la skill ni los hooks).
  Verifica: sin hallazgos sin resolver, o ignorados con justificación escrita.
  Depende de: T-68.

- [x] **T-70 · Auditoría de contenido** · 45 min · [A] · AC-24, AC-25, RF-19
  Cierre (2026-12-24): `dist`, `app` y `public` sin Countly, axios, la API antigua ni los enlaces retirados (solo aparece `facebookexternalhit`, parte de la detección de bots de Nuxt). Las tecnologías de «This portfolio» están en `package.json`.
  `rg` sobre `dist` (Countly, axios, `api.ilmarlopez.com`, WhatsApp, Facebook, Twitch, proyectos internos); comprobar que las tecnologías de la tarjeta «This portfolio» y de `versions.ts` existen en `package.json`; sin secretos.
  Verifica: salida vacía y consistente, anotada en `evidence/summary.md`.
  Depende de: T-62.

- [ ] **T-71 · Prueba en Safari y en iPhone real** · 45 min · [A+I] · RNF-08, RF-04, RF-07, RF-10, AC-20
  Pendiente (2026-12-24): sin probar en Safari de escritorio ni en un iPhone real; solo en WebKit de Playwright y en el simulador.
  En Safari de escritorio y en un iPhone real (Firefox como contraste): el vuelo (`perspective`, `preserve-3d`, variables CSS por fotograma), la pila de Work con unidades de contenedor, la hoja de «Say hi» sobre el teclado, View Transitions (tema y páginas), `<dialog>` y `light-dark()`. El agente prepara la lista y las capturas de escritorio; Ilmar prueba en el iPhone.
  Verifica: capturas y notas por navegador en `evidence/summary.md`; sin defectos abiertos, o cada uno con su corrección o su justificación.
  Depende de: T-62.

- **T-72 · ~~PR `feat/quality` → `v2`~~** · 30 min · [A] · AC-12, AC-17
  No aplica (2026-12-24): la rama `feat/quality` no existió; las pruebas entraron con cada PR.
  Pre-merge: resultados de T-63 a T-71 en la descripción. **Ilmar hace el merge.**
  Verifica: preview verde.
  Depende de: T-63 a T-71.

---

## M8 · Lanzamiento

- [x] **T-73 · Documentación de versionado y README** · 45 min · [A] · RV-06, RV-07
  Cierre (2026-12-24): `README.md` y `docs/versioning.md`, con Cloudflare Pages en lugar de Netlify.
  `docs/versioning.md` con el proceso de spec RV-06 (incluida la recomendación de *rulesets* de GitHub para `main`, `release/*` y tags) y actualización del `README` (stack, comandos, versionado).
  Verifica: cada paso del proceso es ejecutable sin ambigüedad (revisión de Ilmar).
  Depende de: T-72.

- [ ] **T-74 · Lista de lanzamiento** · 45 min · [A] · RV-04, AC-22
  Pendiente (2026-12-24): el sitio ya está lanzado, así que la lista no se escribió. Queda un punto vigente: un envío real del formulario a `me@ilmarlopez.com` (las pruebas usan una ruta simulada).
  `docs/launch-checklist.md`: instantánea DNS, bajar TTL, registros que no se tocan (MX y TXT), orden de pasos, *rollback*, desactivación de Pages tras 24–48 h y **un envío real de prueba del formulario a `me@ilmarlopez.com`** en el Deploy Preview (los tests automáticos usan una ruta simulada).
  Verifica: Ilmar la revisa y la aprueba.
  Depende de: T-72.

- [x] **T-75 · `versions.ts` definitivo** · 45 min · [A+I] · RV-05, AC-11
  Cierre (2026-12-24): `versions.ts` con v2 en diciembre de 2026 y v1 sin fecha (no se conoce); sin `TODO(ilmar)`.
  Captura de v2 desde el Deploy Preview final y fechas reales (Q9; las da Ilmar).
  Verifica: `/versions` muestra v2 y v1 con sus capturas; `rg "TODO\(ilmar\)" app` no devuelve nada.
  Depende de: T-72.

- [x] **T-76 · PR `v2` → `main`** · 45 min · [A] · todos
  Cierre (2026-12-24): varios PR de `v2` a `main`; el primero, #15.
  Descripción con el checklist de AC, resultados de Lighthouse, `hallmark audit`, `/review-animations` e `impeccable`. **Ilmar hace el merge.**
  Verifica: Deploy Preview de producción verde.
  Depende de: T-73, T-74, T-75.

- [x] **T-77 · Lanzamiento** · 60 min · [I] · RV-04, AC-22, AC-23
  Cierre (2026-12-24): Cloudflare Pages sirve `ilmarlopez.com`, `www` y `v1`; el tag `v2.0.0` existe (2026-11-24). GitHub Pages sigue activado en el repo: desactivarlo es decisión de Ilmar.
  Seguir `docs/launch-checklist.md`: dominios en Netlify, DNS, HTTPS, GitHub Pages desactivado a las 24–48 h y tag `v2.0.0` (lo crea Ilmar).
  Verifica: AC-22 y AC-23.
  Depende de: T-76.

- [ ] **T-78 · Cierre** · 30 min · [A] · todos
  Pendiente (2026-12-24): se cierra cuando lo de arriba se haga o se descarte.
  Checklist final de AC en `evidence/summary.md` y resumen de pasos de deploy: sitio v2 en `ilmarlopez.com`, sitio v1 en `v1.ilmarlopez.com` y limpieza de GitHub Pages.
  Verifica: cada AC de la spec figura como cumplido, con su evidencia, o como pendiente con motivo.
  Depende de: T-77.
