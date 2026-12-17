# Arrels Compartides — Fase 3: Página de Inicio

> Estado: **pendiente de tu OK**. Ver: `npm run dev` → <http://localhost:4321/ca/>

## Secciones (en orden)
Lectura fàcil (solo visible si se activa) · Hero · Barra de confianza · Cómo funciona · Temporada de Sant Joan (cuenta atrás + "Avísame") · La historia de un nogal · Impacto · Testimonios · Regala un nogal · Receta (imán de leads) · FAQ · CTA final.

## Global (todas las páginas)
- Cabecera fija: logo, menú, Lectura fàcil, CA/ES, botón Reserva. Menú a pantalla completa en móvil/tablet (Esc para cerrar).
- Botón flotante "Reserva la teva experiència" en móvil; se oculta cuando ya hay un botón de reserva en pantalla.
- Pie: navegación, contacto [PLACEHOLDER], +18 y consumo responsable, legales.

## Lógica
- **Cuenta atrás** calculada en el navegador hasta el próximo 23 de junio. Del 16 al 30 de junio muestra "La temporada ja ha començat!".
- `src/data/site.json → season.bookingOpen`: `false` = formulario "Avisa'm"; `true` = botón de reserva.
- **Formularios**: validación accesible, honeypot, RGPD. Sin claves de servicio → mensaje "Mode de prova".
- **Analítica**: eventos `cta_reserva_click`, `cta_apadrina_click` (con posición), `waitlist_submitted`, `lead_recipe_submitted`, `lang_switch`, `easy_read_toggle`, `foundation_link`.
- **Lectura fàcil**: guarda la preferencia; agranda solo el texto del contenido.
- Schema.org `FAQPage` (solo con respuestas definitivas).

## Verificado
- 360, 768, 1280 y 1440 px sin scroll horizontal (también con Lectura fàcil).
- Sin errores de JavaScript. Menú, Esc, lectura fácil, validación y foco al primer error probados.
- Orden de tabulación: Salta al contingut → logo → menú.

## Limitaciones conocidas
- Los enlaces a las otras páginas y a /es/ dan 404 hasta las fases 4 y 5.
