# Fase 5 — Castellano, SEO, accesibilidad y legal

## Traducción al castellano
- Todas las páginas están en `/es/` con slugs traducidos: el-proyecto, la-experiencia, apadrina-un-nogal, colabora, contacto, aviso-legal, privacidad, cookies.
- `src/i18n/es.json` tiene la misma estructura que `ca.json`. «Ambaixador/a de les Arrels» se mantiene como nombre de marca.
- El contenido de cada página está en `src/views/`. Las rutas `src/pages/ca|es` solo cargan la vista que les toca.
- El selector CA/ES lleva a la página equivalente en el otro idioma (`alternatePath`).

## SEO
- Cada página tiene `canonical` y `hreflang` ca-ES, es-ES y x-default.
- Etiquetas Open Graph y Twitter, con una imagen de 1200×630 por idioma (`public/og/`).
- Datos estructurados (Schema.org):
  - NGO, con Fundació Maresme como `parentOrganization`.
  - BreadcrumbList en las páginas interiores.
  - Event, que solo se activa cuando `sessions.json` tiene `example:false`.
- El sitemap incluye los alternates de idioma de las 18 URL. Las páginas sistema-disseny y 404 quedan fuera.
- `robots.txt` apunta al sitemap.

## Netlify
- `/` lleva a `/es/` si el navegador está en castellano. En cualquier otro caso lleva a `/ca/`.
- 404 propia en cada idioma: `/es/*` muestra `/es/404/`.

## Accesibilidad (WCAG 2.2 AA)
- Auditoría con axe-core en las 19 páginas, a 1280 y a 360 px: **0 infracciones**.
- Correcciones de esta fase:
  - Contraste de los números de pasos y de impacto, y del eyebrow sobre azul.
  - Enlaces subrayados dentro del texto.
  - Nombre accesible del logo.
  - `PhotoPlaceholder` pasa a ser `div` con `role=img`.
  - Landmark para el CTA flotante del móvil.
  - Las tablas legales se pueden enfocar y desplazar.
  - Días sin sesión del calendario.
- Comprobado que no hay scroll horizontal en las páginas ES a 360, 768, 1280 y 1440 px.
- Revisión de enlaces internos: 755 enlaces, ninguno roto.

## Legal
- Aviso legal (LSSI), privacidad (RGPD) y cookies, en CA y ES.
- Privacidad incluye:
  - Una tabla por formulario: datos, finalidad y base legal.
  - Plazos de conservación.
  - Encargados de tratamiento.
  - Derechos de las personas y cómo reclamar ante la AEPD.
- Cookies: la web no usa cookies. Solo guarda en localStorage las preferencias de lectura fácil y de exclusión de la analítica. Los servicios de terceros (mapa, Cal.com) solo se cargan con un clic.
- La página de cookies tiene un botón para excluirse de la analítica.
- Los datos de la entidad están como `[PLACEHOLDER]`. Hay una etiqueta visible «pendiente de revisión legal».

## Capturas
`docs/fase5-es-inici.png`, `fase5-es-movil.png`, `fase5-es-privacidad.png`, `fase5-ca-cookies.png`
