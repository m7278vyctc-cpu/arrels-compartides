# Arrels Compartides — Fase 2: Sistema de diseño

> Estado: **pendiente de tu OK**.
> Referencia viva: `npm run dev` → <http://localhost:4321/ca/sistema-disseny/> (página interna, `noindex`).

## Qué hay

| Pieza | Archivo |
|---|---|
| Tokens (color, tipografía, radios, sombras, movimiento) | `src/styles/global.css` |
| Logo provisional (horizontal, símbolo, blanco) | `src/components/ui/Logo.astro`, `public/favicon.svg` |
| Botón (primary, secondary, outline, ghost, inverse; md/lg; disabled) | `src/components/ui/Button.astro` |
| Tarjeta (7 tonos, interactiva, forma decorativa) | `src/components/ui/Card.astro` |
| Etiqueta (plazas, +18, Ambaixador, dato de ejemplo…) | `src/components/ui/Badge.astro` |
| Frase manuscrita | `src/components/ui/Handwritten.astro` |
| Hueco de foto (`data-placeholder`) | `src/components/ui/PhotoPlaceholder.astro` |
| 24 iconos propios | `src/components/ui/Icon.astro` |
| Formularios: texto/textarea, select, checkbox, radio-tarjeta | `src/components/forms/*` |
| Ilustraciones: nogal, nuez verde, botella | `src/components/illustrations/*` |

## Decisiones de diseño

- **Tokens de texto nuevos** (aprobados en fase 1): `turquesa-text #0B7A7D`, `verd-text #3F7A1A`, `lila-soft #5B4A75`. Todas las combinaciones texto/fondo usadas ≥ 4.5:1.
- **El tercer color:** las formas decorativas son sólidas y la intersección se pinta con un color real (clipPath), no con transparencias. Turquesa + violeta = azul oscuro, como en el logo.
- **Regla:** las formas decorativas nunca van detrás de texto (en móvil se reducen).
- **Manuscrita:** Caveat 600, máximo una por sección y nunca en botones.
- **Botones:** mínimo 44 px de alto, un solo CTA principal por bloque.
- **Formularios:** label siempre visible, "(opcional)" marcado, error con icono + texto (no solo color), `aria-describedby` / `aria-invalid`, honeypot.
- **Foco:** contorno violeta de 3 px en todo; blanco sobre fondos oscuros.
- **Movimiento:** aparición al hacer scroll y hover en tarjetas; se desactiva con `prefers-reduced-motion`.
- **Lectura fàcil:** ya preparado en CSS (`html[data-easy-read]`: letra +19 %, más interlineado).

## Verificado
- Build sin errores.
- Sin scroll horizontal a 360 px ni a 1280 px.
- Contraste de todas las etiquetas y avisos ≥ 5.7:1.
