# Arrels Compartides — Fase 4: Páginas, calendario y formularios

> Estado: **pendiente de tu OK**. `npm run dev` → <http://localhost:4321/ca/>

## Páginas nuevas
| Página | Ruta | Contenido clave |
|---|---|---|
| El projecte | `/ca/el-projecte/` | Misión, 4 valores, quién participa, por qué la ratafía (línea de tiempo), Fundació |
| L'experiència | `/ca/lexperiencia/` | Ficha, programa, kit ilustrado (7 elementos), +18, **calendario + reserva**, cómo llegar, FAQ |
| Apadrina un noguer | `/ca/apadrina-un-noguer/` | Qué es, el vínculo, Particular / Regal, ventajas de Ambaixador/a, formulario, **tarjeta regalo PDF** |
| Col·labora | `/ca/col-labora/` | Voluntariado, empresas (RSC próximamente), donaciones, formulario por tipo |
| Contacte | `/ca/contacte/` | Formulario, datos, WhatsApp, mapa |
| 404 | cualquier ruta inexistente | Página con estilo propio y enlaces útiles |

## Calendario de reservas
- Lee `src/data/sessions.json`. Muestra los días con sesión y las plazas que quedan (verde = libres, ámbar = últimas ≤3, gris = completa).
- Al elegir una sesión, el formulario se rellena solo y **limita el nº de personas a las plazas libres**. Si está completa → lista de espera.
- Teclado: flechas, Inicio y Fin entre días con sesión.
- **Cal.com** preparado: con `PUBLIC_CALCOM_USER` y `calLink` en una sesión aparece "Reserva amb confirmació immediata" (se abre embebido).
- Sin sesiones futuras → mensaje + formulario "Avisa'm".
- Schema.org `Event` por sesión (solo cuando las fechas ya no sean de ejemplo).

## Tarjeta regalo
Vista previa en vivo mientras se escribe el nombre y el mensaje. Botón "Descarrega la targeta (PDF)": A6 apaisado, generado en el navegador (sin servidor).

## Formularios
Reserva, Avísame, Padrinaje (campos de regalo condicionales), Colabora (campos según tipo), Contacto. Todos con validación accesible, honeypot y RGPD. Sin claves → modo de prueba.

## Otros
- `FOTOS.md`: shot list de 12 fotos con encuadre, luz y sección.
- Mapa de OpenStreetMap que solo se carga al pulsar (sin cookies).

## Verificado
Sin errores JS ni scroll horizontal (1280 y 360 px). Probado: calendario → formulario, límite de personas, lista de espera, flechas de teclado, campos condicionales, descarga de PDF real. Enlaces internos: todos OK menos legales y /es/ (fase 5).
