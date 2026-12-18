# Arrels Compartides — web

La web del proyecto social **Arrels Compartides**, de la Fundació Maresme (Mataró). Está en catalán (`/ca/`) y en castellano (`/es/`).

Está hecha con Astro y Tailwind CSS. Es una web estática: no hay servidor ni base de datos. Los formularios, la analítica y las reservas usan servicios externos.

---

## 1. Publicar en Netlify (la primera vez)

1. Sube este proyecto a un repositorio de GitHub.
2. En [Netlify](https://app.netlify.com), elige **Add new site → Import an existing project** y selecciona ese repositorio.
3. Netlify lee `netlify.toml` y rellena solo la configuración:
   - Build command: `npm run build`
   - Publish directory: `dist`
   - Node 22
4. Entra en **Site configuration → Environment variables** y añade las claves del apartado 2.
5. Pulsa **Deploy**. Cada vez que se suba un cambio al repositorio, la web se vuelve a publicar sola.
6. En **Domain management**, conecta el dominio. Después:
   1. Cambia `site` en `astro.config.mjs` por el dominio real. Ahora es `https://arrels-compartides.netlify.app`.
   2. Ejecuta `node scripts/generate-og.mjs` para volver a generar las imágenes que se ven al compartir en redes.
   3. Sube los cambios.

## 2. Variables de entorno

| Variable | Para qué sirve | Si está vacía |
|---|---|---|
| `PUBLIC_WEB3FORMS_KEY` | Recibir por correo los formularios de reserva, padrinaje, colabora y contacto ([web3forms.com](https://web3forms.com)) | Los formularios funcionan en **modo de prueba**: validan, pero no envían nada |
| `PUBLIC_LEAD_ENDPOINT` | Guardar en Brevo los correos de quien pide la receta | El formulario de la receta queda en modo de prueba |
| `PUBLIC_PLAUSIBLE_DOMAIN` | Estadísticas de visitas y clics, sin cookies ([plausible.io](https://plausible.io)) | No se carga ninguna analítica |
| `PUBLIC_CALCOM_USER` | Reservar con Cal.com las sesiones que tienen `calLink` | La reserva se hace con el formulario |

Todas empiezan por `PUBLIC_` porque las usa el navegador. **No pongas nunca aquí contraseñas ni claves privadas.** La clave de Web3Forms es pública por diseño.

Después de cambiar una variable en Netlify, haz **Deploys → Trigger deploy** para que se aplique.

## 3. Editar contenido sin programar

| Qué | Archivo |
|---|---|
| Sesiones de la experiencia (fechas, horas, plazas, cancelaciones) | `src/data/sessions.json` |
| Precios, temporada, contacto, redes sociales, cifras de impacto | `src/data/site.json` |
| Textos de la web | `src/i18n/ca.json` y `src/i18n/es.json` (cambia **siempre los dos**) |
| Aviso legal, privacidad y cookies | `src/content/legal/*.ca.md` y `*.es.md` |
| Logo, favicons | `public/brand/` |

### Sesiones (`sessions.json`)
- `example: true` muestra un aviso de «sesiones de ejemplo» y desactiva los datos de evento para Google. **Antes de abrir reservas, cámbialo a `false` y pon las sesiones reales.**
- Cada sesión tiene estos campos:
  - `date`: fecha, en formato `AAAA-MM-DD`.
  - `start` y `end`: hora de inicio y de fin.
  - `capacity`: plazas totales.
  - `booked`: plazas ya ocupadas.
  - `status`: `oberta` o `cancel·lada`.
  - `calLink`: opcional.
- El calendario marca «últimas plazas» cuando quedan 3 o menos, y «completo» cuando `booked` llega a `capacity`. Si la sesión está completa, ofrece la lista de espera.
- **Las plazas no se actualizan solas.** Cuando entre una reserva, súmala en `booked` y sube el cambio. Netlify publica la web en 1 o 2 minutos.

### Temporada (`site.json`)
- `season.bookingOpen`:
  - `true`: se muestran el calendario y el botón de reserva.
  - `false`: se muestra «avísame cuando abran las reservas».
- Los demás campos de `season` controlan la cuenta atrás hasta Sant Joan.
- Cada `impact[].value` puede valer `null`: entonces se muestra `[00]` como marcador. Pon las cifras reales cuando las tengas.

### Marcadores `[PLACEHOLDER]`
Todo lo que falta aparece en la web resaltado en amarillo y está listado en **`PENDENTS.md`**. No publiques la web mientras queden puntos del apartado «Bloqueantes para publicar».

## 4. Trabajar en local

Necesitas Node 22.

```bash
npm install
```

```bash
cp .env.example .env
```

```bash
npm run dev
```

La web se abre en http://localhost:4321/ca/. Para revisar la versión final:

```bash
npm run build && npm run preview
```

## 5. Analítica: eventos que se registran

Con Plausible activo, cada botón importante envía un evento. Están definidos con `data-track` en el código. Hay que crearlos en Plausible como **Goals → Custom event** con el mismo nombre. La lista completa se saca así:

```bash
grep -rhoE 'data-track="[a-z_]+"|track\(.[a-z_]+' src | sort -u
```

## 6. Calidad comprobada (Fase 6)

- **Lighthouse en móvil:** rendimiento 96–97, accesibilidad 100, buenas prácticas 100, SEO 100. Se han comprobado las 18 páginas.
- **Lighthouse en escritorio:** 100 en las cuatro categorías.
- **Accesibilidad:** axe-core, 0 infracciones de WCAG 2.2 AA en 360 y 1280 px.
- Ninguna página tiene scroll horizontal entre 360 y 1440 px.
- No hay enlaces internos rotos.

Documentación de cada fase: `docs/FASE-1-PLA.md` … `docs/FASE-6-REVISIO.md`. La lista de fotos que hay que hacer está en `FOTOS.md`.

## 7. Estructura

```
src/
  pages/ca|es/      rutas (archivos finos que cargan una vista)
  views/            contenido de cada página
  components/       ui, forms, layout, sections, illustrations, islands (calendario Preact)
  i18n/             textos CA/ES y utilidades de idioma
  data/             site.json, sessions.json
  content/legal/    textos legales en Markdown
  scripts/          formularios, analítica, tarjeta regalo (PDF)
  styles/global.css colores, tipografía y utilidades
public/
  _redirects        idioma de entrada y 404 en castellano
  brand/ og/        logo, favicons e imágenes para redes
scripts/generate-og.mjs  regenera public/og/*.png
netlify.toml        build y cabeceras de Netlify
```
