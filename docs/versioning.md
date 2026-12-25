# Versionado

Cualquier visitante puede ver cada edición del portafolio; la más reciente está en `ilmarlopez.com`. Los requisitos son RV-01 a RV-08 de la spec 001; esto es el proceso vigente, con Cloudflare Pages (spec 002).

## Estado actual

| Versión | Código | Dirección |
|---|---|---|
| v2, actual | `main` | `ilmarlopez.com` y `www.ilmarlopez.com` |
| v1, archivada | `release/v1`, tag `v1.0.0` | `v1.ilmarlopez.com` |

Hay un proyecto de Cloudflare Pages por cada dirección. El tag `v2.0.0` marca el lanzamiento de v2 (2026-11-24); `main` ha seguido avanzando desde entonces.

## Reglas

- Nada entra directo a `main`: `feat/*` desde `v2`, PR a `v2`, y PR de `v2` a `main`.
- `release/*` y los tags son de solo lectura. Sin `push --force` ni reescritura de historial.
- Los tags los crea Ilmar.
- Las versiones archivadas no se actualizan: su `/versions` muestra solo las que existían entonces.

## Publicar una v3

1. Ilmar crea un tag en `main` con el estado final de v2 (por ejemplo `v2.1.0`; `v2.0.0` ya existe y apunta al lanzamiento).
2. Crear la rama `release/v2` desde ese tag.
3. En Cloudflare Pages, crear un proyecto para `release/v2` con los mismos ajustes que el de v2 (comando `npm run generate`, carpeta `dist`, versión de Node de `.nvmrc` y la variable `NUXT_PUBLIC_WEB3FORMS_KEY`).
4. Añadirle el dominio `v2.ilmarlopez.com` y comprobar que responde con HTTPS.
5. En `app/data/versions.ts`, dar de alta v3 como `current` y pasar v2 a `archived` con `https://v2.ilmarlopez.com`.
6. Generar la captura de v3 con `npm run generate && node scripts/versions/capture.mjs`. El script toma la de v2 del sitio recién construido: hay que ajustarlo para que la conserve y capture v3.
7. PR a `v2` (o a la rama de trabajo de v3), y después a `main`.
8. Ilmar crea el tag `v3.0.0`.

Los pasos 3 y 4 se hacen en el panel de Cloudflare; sus ajustes actuales no están en el repo, así que conviene compararlos con los del proyecto de v2 antes de crear el nuevo.

## Variables de entorno

`NUXT_PUBLIC_WEB3FORMS_KEY` se define en cada proyecto de Cloudflare Pages (producción y previews). El sitio es estático: la clave tiene que estar presente al compilar. `.env.example` la lista vacía.
