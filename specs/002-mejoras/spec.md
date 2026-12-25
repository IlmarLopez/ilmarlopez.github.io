# Spec 002: mejoras del portafolio, primera entrega

Estado: Paso 0 de la Fase 1 aprobado por Ilmar el 2026-12-22. Cada fase siguiente entrega su propio Paso 0 antes de editar.

## Alcance

| Orden | Bloque | Qué entrega |
|---|---|---|
| Fase 1 | Preparación y limpieza | Build estática para cualquier host, skills `netlify-*` fuera, `choreograph` y `animation-performance` dentro |
| Fase 2 | Cloudflare Pages (plan gratis) | Proyectos de v1 (`release/v1`) y v2 (`main`), y cambio de nameservers. Los DNS y la cuenta los maneja Ilmar |
| Fase 3 | PR A: primer cuadro. PR I: "Profundidad" en canvas 2D | Tarjeta principal sólida y con gráfica, nombre más grande, líneas de perspectiva, foco coral e inclinación |
| Fase 4 | PRs B, C, D | Año gigante en el vuelo, pulso por capas en Work, cierre a todo el ancho |
| Fase 4 | PRs E, F, G, H | Tarjeta al compartir y SEO, `/versions` y 404, paletas coral/aurora/lima con transición circular, paleta de comandos Cmd+K |

## Cambios autorizados al sistema (se aplican en su PR, no en la Fase 1)

- `design.md`: selector de paletas, transición circular (hoy crossfade de 220 ms), tipografía del hero (`--text-display` hasta cerca de 7.5rem) y los momentos B, C y D, que amplían la regla de un patrón de scroll por página.
- `specs/001-portafolio-v2/spec.md`: el vuelo deja de ser "sin canvas ni WebGL" y algo puede seguir al puntero (PR I, canvas 2D, sin dependencias nuevas).

## Límites

- v1 intacto: `release/v1`, tag `v1.0.0`, `me_v1.jpg`, `gh-pages`, `v1.ilmarlopez.com` y su proyecto de Cloudflare Pages.
- No se borran fotos ni ramas. No se escriben secretos en el repo.
- Fase 2 (2026-12-22): `ilmarlopez.com`, `www` y `v1` responden con HTTPS desde Cloudflare Pages. Ilmar borró los sitios de Netlify; `netlify.toml` y su MCP salen del repo. Ilmar confirmó que el correo funciona.
- Todo entra por `feat/*` desde `v2` con PR a `v2`; el paso a `main` lo aprueba Ilmar.

## Criterios de aceptación de la Fase 1

- **AC-101.** *Dado* el repo, *cuando* se corre `npm run generate`, *entonces* el sitio estático sale en `dist/`.
- **AC-102.** `/files/cv-en.pdf` responde 301 a `/files/Ilmar-Lopez-CV.pdf`, con la regla en `public/_redirects`.
- **AC-103.** Una URL desconocida responde 404 con `404.html`, sin regla comodín.
- **AC-104.** Los assets con hash (`/_nuxt/`, `/_nuxt/fonts/` y `/_nuxt/builds/meta/`) tienen caché inmutable de un año; ninguna regla cubre `/_nuxt/builds/latest.json`. Sin líneas `!`: Netlify las rechaza.
- **AC-105.** No quedan las 16 skills `netlify-*` ni sus entradas en `skills-lock.json`; las demás skills no cambian.
- **AC-106.** `choreograph` y `animation-performance` están instaladas y fijadas al commit `82d613b` de `emilkowalski/skills`.
- **AC-107.** v1 no cambia.
- **AC-108.** `netlify.toml` y el servidor `netlify` de `.cursor/mcp.json` siguen presentes. *Cumplido en la Fase 1; ya no aplica tras la Fase 2.*

## Criterios de aceptación de la Fase 3

Paso 0 aprobado por Ilmar el 2026-12-22.

### PR A: primer cuadro

- **AC-109.** A 1280×800 el nombre mide 120 px (52 px a 390 px de ancho), termina en un punto coral y sus letras no tocan la primera tarjeta en ningún ancho de `verify:hero`. El texto del `h1` no cambia.
- **AC-110.** *Dado* el vuelo en reposo, *cuando* se ve el primer cuadro, *entonces* la primera tarjeta está a tinta plena, con Period, Duration en su valor final y la gráfica dibujada. Las tarjetas de atrás conservan su atenuación y cuentan al llegar.

### PR I: «Profundidad» en canvas 2D

- **AC-111.** Con pocos núcleos, poca memoria, ahorro de datos, menos de 48 rem, puntero táctil, reduced-motion o sin JS, el código de las líneas no se pide y el hero se ve completo sobre su degradado.
- **AC-112.** Con capacidad hay un solo lienzo, decorativo, que no captura el puntero y no pasa de 1.5 píxeles por px. No hay errores de consola.
- **AC-113.** Ninguna línea pinta sobre el nombre, la frase, los botones ni la regla, en reposo o con el puntero encima, en claro y oscuro.
- **AC-114.** La primera tarjeta se inclina 3° como máximo y queda plana al llegar al frente.
- **AC-115.** En reposo no se pide ningún cuadro de animación. Si el código no llega, el hero queda completo y no hay excepciones.

## Criterios de aceptación de la Fase 4

### PR B: el año en el vuelo

Paso 0 aprobado por Ilmar el 2026-12-22. Fase 3 aprobada ese mismo día.

- **AC-116.** *Dado* el vuelo en reposo, *cuando* se ve el primer cuadro, *entonces* no se ve ningún año.
- **AC-117.** Con cada rol al frente se ve, detrás de las tarjetas, el último año de ese rol: el actual del visitante en el rol en curso, después 2021 y 2017. Con UTT, que no tiene fechas, no se ve ninguno. Nunca se ven dos a la vez y solo cambian `opacity` y `transform`, siguiendo la cámara.
- **AC-118.** El año es decorativo: no es texto de la página, no lo leen los lectores de pantalla, no recibe clics y no pisa la regla de profundidad. La tarjeta al frente no lo tapa: en pantalla apaisada va en dos renglones a su izquierda; en vertical, en uno debajo. Va alineado con la regla de profundidad. Durante el paso entre dos roles, la tarjeta que sale pasa por delante. No aparece sin JS, con reduced-motion, con colores forzados, en vertical por debajo de 48 rem de ancho o 56 rem de alto, ni en apaisado por debajo de 75 rem de ancho; tampoco cuando quedaría de menos de 120 px.

### PR C: el pulso por capas en Work

Paso 0 aprobado por Ilmar el 2026-12-23 (apertura M-10 y M-11 más el pulso M-21).

- **AC-119.** La pila se abre y pasa el pulso una vez al verse por primera vez, y otra por cada proyecto elegido. Elegir otro a la mitad la reinicia en la pila nueva, sin saltos ni dos a la vez.
- **AC-120.** El pulso sube de la base a la cima, en coral, en claro y oscuro, y solo cambian `opacity` y `transform`.
- **AC-121.** Sin JS, con reduced-motion, en impresión o si el script no llega, la pila se ve abierta y quieta. Con colores forzados no hay pulso.
- **AC-122.** La pila nunca se cierra a la vista, tampoco al abrir la página en `/#work`.
- **AC-123.** Las etiquetas siguen sin recortarse (AC-28), no hay dependencias nuevas y se cumplen los presupuestos de rendimiento.

### PR D: cierre a todo el ancho

Paso 0 aprobado por Ilmar el 2026-12-23 (opción A, con la entrada animada M-22).

- **AC-124.** Contact y el pie forman un solo campo grafito de borde a borde, en claro y oscuro, sin scroll horizontal; la pregunta se ve entera desde 320 px, con el signo de interrogación en coral.
- **AC-125.** Sobre el grafito, texto, enlaces y botón cumplen el contraste AA, también con el puntero encima, y el foco es coral.
- **AC-126.** La pregunta sube línea por línea una sola vez al verse, cuando la página ya está quieta, y solo cambia `transform`. Sin JS, con reduced-motion o en impresión está quieta; nunca se oculta si ya está a la vista.
- **AC-127.** «Say hi», el CV, la marca de llegada de la nav y los presupuestos de rendimiento siguen como antes.

Hasta el PR E, Lighthouse SEO queda bajo 95 por la meta descripción que falta (y, en la vista previa, por su `noindex`). Ilmar acepta solo esos dos fallos en los PR B a D, sin cambiar presupuestos.

### PR E: tarjeta al compartir y SEO

Paso 0 aprobado por Ilmar el 2026-12-24: tarjeta grafito con el nombre (en vez de la captura del hero de T-46) y la foto `me_v2`, que también es la imagen del JSON-LD. `me.jpg` se conserva. La foto no se muestra en la página. Después de ver la vista en WhatsApp, Ilmar pidió no repetir: la tarjeta lleva solo nombre y foto, la descripción no dice nombre ni puesto y no hay `og:site_name`.

- **AC-128.** El HTML de `/` trae descripción, canonical, Open Graph, Twitter y JSON-LD sin ejecutar JavaScript, una vez cada uno, y siguen tras hidratar.
- **AC-129.** `og:image` responde 200, mide 1200×630 y pesa menos de 600 KB.
- **AC-130.** El JSON-LD es válido y coincide con lo que dice la página. La tarjeta y la foto no llevan metadatos.
- **AC-131.** `sitemap.xml` y `robots.txt` responden 200; `robots.txt` apunta al sitemap. La 404 no lleva el canonical ni los datos de la home.
- **AC-132.** Lighthouse SEO de 95 o más en local, sin cambios visibles en la página, dependencias nuevas ni JavaScript añadido.

### PR F: `/versions` y 404

Paso 0 aprobado por Ilmar el 2026-12-24, con libertad en el diseño. v1 no se toca: solo se enlaza y se le toma una captura. v2 se muestra con «December 2026»; v1 sin fecha.

- **AC-133.** `/versions` se genera con su contenido, con v2 primero, cada captura en WebP y con texto alternativo.
- **AC-134.** Una dirección inexistente responde 404 con la página propia y `noindex`.
- **AC-135.** Desde ambas páginas la nav lleva a las secciones del inicio; al volver, el vuelo, la pila de Work y el cierre funcionan.
- **AC-136.** `/versions` tiene título, descripción y canonical propios, sin JSON-LD, y está en el sitemap. El pie enlaza «All versions».
- **AC-137.** Contraste AA en claro y oscuro, nada cortado desde 320 px, Lighthouse de 95 o más y todo quieto con reduced-motion.

### PR G: paletas de color y transición circular

Paso 0 aprobado por Ilmar el 2026-12-24, con los colores propuestos (la spec solo daba los nombres). Aurora es violeta con un resplandor turquesa; lima, verde lima con uno amarillo.

- **AC-138.** La paleta elegida se guarda, sobrevive a recargas y páginas, y está puesta antes del primer cuadro. Sin valor, con uno inválido o sin almacenamiento, es coral.
- **AC-139.** En claro y oscuro, las tres dan 3:1 del acento sobre el fondo y sobre el grafito, 4.5:1 del texto sobre el acento y 3:1 del foco sobre el fondo; axe no encuentra fallos graves.
- **AC-140.** Al cambiar de paleta o de tema con el puntero, el color nuevo se abre en círculo desde el control. Con teclado, reduced-motion o sin View Transitions es instantáneo. Un clic durante el círculo no se pierde.
- **AC-141.** Sin JS la página es coral y los puntos no aparecen.
- **AC-142.** Las líneas del hero toman el color nuevo sin mover el puntero; desde 320 px caben el nombre, los puntos (objetivos de 24 px) y el interruptor; con colores forzados no hay puntos. Sin dependencias nuevas y dentro de los presupuestos de rendimiento.

### PR H: paleta de comandos

Paso 0 aprobado por Ilmar el 2026-12-24, con dos agregados: las paletas de color como comandos y el «Skip to content» que la spec 001 pedía (RF-02) y faltaba.

- **AC-143.** ⌘K y Ctrl+K abren y cierran la paleta en el inicio, `/versions` y 404; Esc y un clic fuera la cierran y el foco vuelve a donde estaba. Sobre «Say hi» el atajo no hace nada: Ctrl+K sigue siendo del campo de texto.
- **AC-144.** Escribir filtra, las flechas dan la vuelta, Enter y el clic ejecutan, cada comando hace lo suyo y, sin resultados, lo dice.
- **AC-145.** Combobox y listbox con `aria-activedescendant`; axe no encuentra fallos graves.
- **AC-146.** El código no se pide hasta el primer uso, el JavaScript inicial sigue en 120 KB o menos y nada se anima.
- **AC-147.** La pista del pie y la tecla ⌘K de la nav (agregada el mismo día, a petición de Ilmar, para que se descubra) solo aparecen con puntero fino y JavaScript; la de la nav desde 40 rem, sin chocar con nada. Desde el 2026-12-24 (a petición de Ilmar) va entre los enlaces y los puntos de color, con lupa y tecla, separada de los ajustes por una línea.
- **AC-148.** El primer Tab muestra «Skip to content» y lleva al contenido, también sin JavaScript.

### PR I: About con retrato de código

Ilmar eligió sobre prototipos, el 2026-12-24: el retrato escrito con líneas de código, la foto de la oficina (playera negra) y el texto «ligero», con las mismas palabras y orden y dos frases en negritas. La tarjeta al compartir y la imagen del JSON-LD pasan a esta foto, en lugar de la `me_v2` del PR E.

- **AC-149.** Sin JavaScript, al imprimir, con colores forzados y sin canvas se ve la foto completa y quieta; titular y texto a la izquierda y retrato a la derecha, apilados en 60 rem o menos, sin scroll horizontal desde 320 px.
- **AC-150.** El retrato se escribe una sola vez, al llegar a verse; uno que ya estaba a la vista, o con reduced-motion, está completo desde el principio.
- **AC-151.** Puntero y dedo abren una lente sobre la foto; clic, toque y botón la muestran entera y vuelven al código (lo que se revela lo define AC-157). Con teclado no hay animación, y apoyar el dedo para hacer scroll no abre la lente.
- **AC-152.** El retrato se repinta con el tema y la paleta, también si cambian mientras está fuera de la vista.
- **AC-153.** Foto diferida con medidas explícitas, código del dibujo pedido solo al acercarse, sin dependencias nuevas y dentro de los presupuestos de rendimiento.

### Cierre: gráfica con colores forzados y documentos

Aprobado por Ilmar el 2026-12-24.

- **AC-154.** Con colores forzados, en claro y oscuro, la gráfica de las tarjetas conserva las tres barras (la del rol en el color del texto, las demás en gris), las líneas de año y la línea de hoy.
- **AC-155.** Con colores forzados se distinguen el proyecto elegido en Work, la sección marcada en la barra, la posición en la regla de profundidad y el comando elegido en la paleta.
- **AC-156.** Con el texto al 200 % las etiquetas de año de la gráfica no se enciman, en teléfono ni en escritorio.

## Vista de la foto en About (2026-12-24)

En claro, la foto entera con su óvalo dejaba la playera gris y la cabeza suelta: ahí solo la cara pasa a ser foto.

- **AC-157.** La lente muestra la fotografía en cualquier punto del retrato. Al pulsar el botón o hacer clic: en claro, solo la cara (del cabello a la barbilla) pasa a ser foto y el contorno y los hombros siguen en código; en oscuro se ve la fotografía completa. Cambiar de tema con la foto abierta cambia de una vista a la otra. (Ajustado el 2026-12-24 a petición de Ilmar.)

## Pruebas

`npm run typecheck && npm run generate && npm run verify`. `verify:redirects` comprueba además el contenido de `dist/_redirects` y `dist/_headers`. El comportamiento de las cabeceras en un host real se comprueba con `curl -I` sobre la vista previa.

## Criterios de rendimiento de la entrega

JS inicial de 120 KB gzip o menos, Lighthouse móvil 95 o más, CLS menor a 0.05 e INP menor a 200 ms.
