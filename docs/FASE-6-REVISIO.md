# Fase 6 — Revisión final y despliegue

## Lighthouse

Lighthouse 12, `astro preview` en local, sin compresión. En Netlify el resultado debería ser igual o mejor, porque sirve los archivos comprimidos y con caché.

| Páginas | Móvil (Rend. / Acc. / BP / SEO) | Escritorio |
|---|---|---|
| Inicio CA/ES | 97 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| L'experiència / La experiencia | 96 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Apadrina CA/ES | 97 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Resto (proyecto, colabora, contacto, legales; CA y ES) | 97 / 100 / 100 / 100 | — |

- LCP en móvil (4G simulado): entre 2,1 y 2,4 s.
- CLS: 0,025 como máximo.

## Revisión en móvil
- Se han revisado 20 páginas (incluidas las dos 404) a 320, 360, 390 y 768 px:
  - No hay scroll horizontal en ninguna.
  - No hay errores de JavaScript.
- Áreas táctiles de al menos 24 px. Hay dos excepciones, y las dos son válidas:
  - Los radios: el área táctil es la tarjeta entera, que hace más de 44 px.
  - El enlace «política de privacidad»: está dentro de una frase, y WCAG 2.5.8 exime los enlaces en línea.
- Cambio de esta fase: el enlace «apadrina un noguer» del CTA final pasa a 42 px de alto.

## Enlaces
- 755 enlaces internos (href y src) en todo `dist/`, ninguno roto.

## Despliegue
- `netlify.toml`:
  - Build y Node 22.
  - Cabeceras de seguridad: nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy.
  - Caché de un año para `/_astro/*`.
- `.env.example` con las 4 variables explicadas.
- `README.md` explica:
  - Cómo publicar en Netlify.
  - Las variables de entorno.
  - Cómo editar sesiones, precios y textos sin programar.
  - Qué eventos de analítica hay que crear en Plausible.
  - La estructura del proyecto.

## Antes de abrir al público
Están en `PENDENTS.md`, apartado «Bloqueantes para publicar»:
- Datos legales y revisión legal.
- Las 4 claves de servicio.
- Sesiones reales en `sessions.json`, con `example:false`.
- Precios.
- Dominio y regenerar las imágenes OG.
- Fotos (`FOTOS.md`).
