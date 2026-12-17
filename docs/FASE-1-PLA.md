# Arrels Compartides — Fase 1: Plan

> Estado: **pendiente de tu OK**. No se escribe código hasta que apruebes este documento.
> Copys en catalán (idioma por defecto). La traducción al castellano llega en la fase 5.

---

## 0. Decisiones que necesito de ti

| # | Decisión | Mi recomendación | Alternativa |
|---|---|---|---|
| D1 | Sistema de reservas | **Cal.com con "seats"** (plazas) + calendario propio de la marca que lee `sessions.json` | Solo `sessions.json` + formulario (las plazas se actualizan a mano) |
| D2 | Envío de formularios | **Web3Forms** (250 envíos/mes gratis, sin backend) | Formspree (50/mes gratis) |
| D3 | Analítica | **Plausible** (sin cookies, RGPD más simple; ~9 €/mes) | GA4 (gratis) + banner de consentimiento obligatorio |
| D4 | Imán de leads (receta) | **Brevo** (gratis hasta 300 emails/día, lista real para newsletter) | Web3Forms + enlace directo al PDF (no crea lista) |
| D5 | Hosting | **Netlify** (formularios, redirects i18n y previews fáciles) | Vercel |
| D6 | Islas interactivas | **Preact** (3 KB, mejor Lighthouse) | React |

### Por qué Cal.com (D1)
Una web estática **no puede descontar plazas sola**. Con solo `sessions.json`, dos personas pueden reservar la última plaza a la vez y alguien tiene que editar el archivo a mano después de cada reserva → riesgo real de *overbooking* en la semana de Sant Joan, justo cuando más tráfico hay.

Cal.com (gratis) resuelve:
- Límite de **15 plazas por sesión** de verdad, y muestra "queden X places".
- Email de confirmación y recordatorio automáticos.
- Preguntas personalizadas: nº de personas, "ets Ambaixador/a?", teléfono.
- En el futuro, cobro con Stripe sin rehacer nada.

**Cómo queda:** el calendario visual es nuestro (on-brand, accesible, en CA/ES) y lee `sessions.json` (fechas, hora, estado). Al elegir una sesión se abre el formulario de Cal.com embebido para esa franja. Si Cal.com no está configurado (variable de entorno vacía), la web cae automáticamente al **modo formulario** (Web3Forms) → nunca se rompe.

Límite honesto: con Cal.com gratis, una reserva = 1 asiento. Para grupos de varias personas hay dos opciones: que cada asistente reserve su asiento, o que la reserva de grupo pase por formulario y la confirméis a mano. **Recomiendo:** hasta 4 personas → Cal.com; 5 o más → formulario "reserva de grup".

---

## 1. Arquitectura

### Stack
- **Astro 5** (estático) + **Tailwind CSS 4** + **Preact** solo en: calendario, cuenta atrás, menú móvil, banner de cookies, contadores, selector Lectura fàcil.
- i18n nativo de Astro: `/ca/…` (por defecto, `/` redirige a `/ca/`) y `/es/…`, con `hreflang` y slugs traducidos.
- Fuentes self-hosted (`@fontsource`): DM Sans 700, Open Sans 400/600, **Caveat** 600 (más legible que Gochi Hand en párrafos cortos).
- Imágenes: `astro:assets` → AVIF/WebP + `srcset`.

### Estructura de carpetas
```
src/
  components/
    ui/          Button, Card, Badge, Input, Select, Checkbox, Tag, Handwritten
    layout/      Header, Footer, LangSwitcher, MobileCTA, SkipLink, EasyReadToggle
    sections/    Hero, TrustBar, Steps, Impact, Story, Urgency, Testimonials,
                 GiftBlock, LeadMagnet, FAQ, FinalCTA, KitGrid, SessionCalendar…
    forms/       BookingForm, SponsorForm, CollaborateForm, ContactForm, LeadForm
    illustrations/  Noguer, Nous, Mans, Kit, Ampolla… (SVG inline, paleta de marca)
    seo/         SEO.astro, SchemaNGO, SchemaEvent, SchemaProduct
  data/          sessions.json, site.json (preus, contacte, xarxes → tot amb [PLACEHOLDER])
  i18n/          ca.json, es.json, utils.ts
  layouts/       BaseLayout, LegalLayout
  pages/
    ca/  index, el-projecte, lexperiencia, apadrina-un-noguer, col-labora, contacte,
         avis-legal, privacitat, cookies
    es/  index, el-proyecto, la-experiencia, apadrina-un-nogal, colabora, contacto,
         aviso-legal, privacidad, cookies
    404.astro
  styles/        global.css (tokens)
public/brand/    logo, favicon
docs/            este plan, decisiones
FOTOS.md  PENDENTS.md  README.md
```

### Datos editables sin tocar código
- `src/data/sessions.json` → fechas, hora, plazas, estado (`oberta` / `completa` / `cancel·lada`), id de Cal.com.
- `src/data/site.json` → precios, descuento Ambaixador, email, teléfono, WhatsApp, redes, dirección, cifras de impacto.
- `src/i18n/ca.json` / `es.json` → todos los textos.

### Analítica: eventos en los CTA
`cta_reserva_click`, `cta_apadrina_click`, `session_selected`, `booking_submitted`, `sponsor_submitted` (con `modalitat`), `collab_submitted` (con `tipus`), `lead_recipe_submitted`, `lang_switch`, `easy_read_on`, `whatsapp_click`.

---

## 2. Alerta de accesibilidad: la paleta (importante)

He medido el contraste de cada color sobre blanco:

| Color | Sobre #FFF | ¿Texto normal AA (4.5)? |
|---|---|---|
| Turquesa `#1DB4B7` | 2.54 | ❌ |
| Verde planta `#61A229` | 3.13 | ❌ |
| Verde claro `#8CC63F` | 2.05 | ❌ |
| Violeta `#4B5CF0` | 5.14 | ✅ |
| Azul oscuro `#0A3BB0` | 9.27 | ✅ |
| Marrón nuez `#7A4E24` | 7.14 | ✅ |
| Lila texto `#331C54` | 14.64 | ✅ |

**Problema:** el brief pide frases manuscritas en turquesa y botones secundarios en turquesa. Con texto blanco o sobre fondo blanco **no pasan WCAG AA**.

**Propuesta (sin cambiar la identidad):**
- Turquesa `#1DB4B7` se queda para **formas, ilustraciones, fondos y bordes**.
- Nuevo token **`turquesa-text` `#0B7A7D`** (5.13:1) para frases manuscritas y enlaces turquesa. Visualmente es la misma familia, un tono más profundo.
- **Botón secundario:** fondo turquesa `#1DB4B7` + **texto lila `#331C54`** (5.76:1) ✅.
- Verdes solo decorativos; para texto de éxito, `verd-text` `#3F7A1A` (5.24:1).
- Alternativa si queréis la manuscrita en turquesa puro: solo a tamaño grande (≥ 24 px, pide 3:1)… y aun así 2.54 no llega. Por eso recomiendo el token oscuro.

---

## 3. Navegación global

```
CABECERA (fija, fondo blanco; al hacer scroll, sombra sutil)
[Logo horizontal]  El projecte · L'experiència · Apadrina un noguer · Col·labora · Contacte
                   [Lectura fàcil]  [CA | ES]  [ Reserva ]  ← botón azul oscuro
Móvil: logo · [Reserva] · ☰ (menú a pantalla completa)
Móvil, fijo abajo: [ Reserva la teva experiència ]  (se oculta al llegar al formulario de reserva)

PIE (azul oscuro #0A3BB0, texto blanco)
Logo blanco · "Creixem junts des de l'arrel"
Columnas: Navega | L'experiència (dates, kit) | Contacte [PLACEHOLDER] | Xarxes [PLACEHOLDER]
"Un projecte de la Fundació Maresme" → fundaciomaresme.cat
Franja: "Producte per a majors de 18 anys. Beu amb moderació."
Avís legal · Privacitat · Cookies · Configurar cookies
```

**Lectura fàcil:** un interruptor en la cabecera. Cuando se activa, en cada página aparece arriba un bloque con la versión en lectura fácil (frases muy cortas, una idea por línea, pictogramas) y aumenta el tamaño de letra y el interlineado. Se recuerda la preferencia. Los textos de lectura fácil deberían **validarlos personas usuarias de la Fundació** (lo añado a pendientes; es la norma de la metodología).

---

## 4. Wireframes y copys

### 4.1 Inici (`/ca/`)

**Objetivo:** entender el proyecto en 5 s → reservar o apadrinar.

```
[HERO] ─────────────────────────────────────────────────────
 Izquierda (texto)                     Derecha (ilustración)
 H1  Fem ratafia. Fem arrels.           Noguer geomètric amb arrels,
     Fem comunitat.                     dues mans (turquesa + violeta,
 Sub  Una experiència als noguers de    blau fosc on es creuen)
      Mataró on persones amb            + hueco de foto [data-placeholder]
      discapacitat, gent gran i veïns
      fem ratafia junts.
 [Reserva la teva experiència] (CTA azul)  [Apadrina un noguer] (turquesa)
 manuscrita: "Només 15 places per sessió"
──────────────────────────────────────────────────────────────
[BARRA DE CONFIANÇA]  logo Fundació · "Un projecte de la Fundació Maresme · 60 anys acompanyant persones"
──────────────────────────────────────────────────────────────
[COM FUNCIONA — 3 passos con iconos]
──────────────────────────────────────────────────────────────
[URGÈNCIA]  Temporada de Sant Joan · cuenta atrás hasta el 23/06 · "Places limitades"
──────────────────────────────────────────────────────────────
[LA HISTÒRIA D'UN NOGUER]  4 viñetas en línea: nen/a → noguer → padrí → ampolla
──────────────────────────────────────────────────────────────
[IMPACTE]  4 contadores [PLACEHOLDER]
──────────────────────────────────────────────────────────────
[TESTIMONIS]  3 tarjetas [PLACEHOLDER]
──────────────────────────────────────────────────────────────
[REGALA UN NOGUER]  bloque de color violeta + ilustración tarjeta regalo
──────────────────────────────────────────────────────────────
[IMANT DE LEADS]  receta descargable a cambio del email
──────────────────────────────────────────────────────────────
[FAQ]  6 preguntas en acordeón
──────────────────────────────────────────────────────────────
[CTA FINAL]
```

**Copys:**

- **Hero**
  - H1: **Fem ratafia. Fem arrels. Fem comunitat.**
  - Sub: Una experiència als noguers de Mataró on persones amb discapacitat intel·lectual, gent gran i veïns fem ratafia junts.
  - CTA 1: **Reserva la teva experiència** · CTA 2: **Apadrina un noguer**
  - Manuscrita: *Només 15 places per sessió*

- **Barra de confiança:** Un projecte de la Fundació Maresme · 60 anys acompanyant persones

- **Com funciona**
  - Títol: Una hora que fa arrels
  1. **Vine als noguers.** Et rebem al nostre terreny de Mataró, entre arbres i bona gent.
  2. **Aprèn a fer ratafia.** Les persones del projecte t'ensenyen la recepta tradicional, pas a pas.
  3. **Emporta't el kit.** Marxes amb tot el necessari per fer la teva ratafia a casa.
  - Peu: 1 hora · Grups de 10 a 15 persones · Kit inclòs

- **Urgència**
  - Títol: La ratafia té la seva hora
  - Text: Les nous es cullen tendres, per Sant Joan. Per això les experiències només es fan la segona quinzena de juny.
  - Cuenta atrás: Falten **[dd] dies** per Sant Joan
  - CTA: Reserva la teva plaça
  - Fuera de temporada (julio–mayo): Aquest any ja hem collit. **Avisa'm quan obrin les reserves** → [email] [Avisa'm]

- **La història d'un noguer**
  - Títol: La història d'un noguer
  1. **En [PLACEHOLDER: nom fictici]** cuida el seu noguer cada setmana, amb l'escola de la Fundació.
  2. **El noguer creix** i, per Sant Joan, ens dona nous verdes.
  3. **La seva padrina, l'Anna [PLACEHOLDER]**, l'acompanya des de lluny i rep notícies de l'arbre.
  4. **Les nous es tornen ratafia**, i la ratafia, en una trobada entre veïns.
  - Tancament manuscrit: *Cada ampolla té una arrel. I cada arrel, un nom.*
  - CTA: Apadrina un noguer

- **Impacte** (todo `[PLACEHOLDER]`, marcado visualmente como "dades d'exemple" hasta tener cifras reales)
  - [00] persones participants · [00] noguers cuidats · [00] padrins i padrines · [00] kits elaborats

- **Testimonis**
  - Títol: Ho diuen ells
  - 3 tarjetas con badge "Testimoni d'exemple": cita, nombre de pila o iniciales, rol (participant de l'experiència / padrina / voluntari).

- **Regala un noguer**
  - Títol: Un regal que creix
  - Text: Apadrina un noguer a nom d'algú que estimes. Rebrà una targeta regal i es convertirà en Ambaixador/a de les Arrels.
  - Manuscrita: *Per Nadal, per un aniversari o perquè sí.*
  - CTA: Regala un noguer

- **Imant de leads**
  - Títol: Descarrega la recepta tradicional de ratafia
  - Text: Il·lustrada, pas a pas i amb els trucs de casa. T'arriba al correu.
  - Camps: Correu electrònic · ☐ Accepto la política de privacitat · ☐ Vull rebre novetats del projecte (opcional)
  - Botó: Envia'm la recepta
  - Nota: Contingut per a majors de 18 anys.

- **FAQ**
  1. *Quant dura l'experiència?* Una hora.
  2. *Quanta gent hi ha a cada grup?* Entre 10 i 15 persones.
  3. *Cal saber fer res?* No. T'ho ensenyem tot.
  4. *Es tasta la ratafia?* No. Elaborem la ratafia i te l'emportes en forma de kit. Els productes amb alcohol són només per a majors de 18 anys. Les persones usuàries de la Fundació participen en l'elaboració, però no en consumeixen.
  5. *Puc venir amb nens?* [PLACEHOLDER — cal definir política d'edat de l'experiència]
  6. *El terreny és accessible?* [PLACEHOLDER — cal confirmar accés per a cadires de rodes]

- **CTA final**
  - Títol: Aquest juny, vine a fer arrels
  - CTA: Reserva la teva experiència · enllaç secundari: o apadrina un noguer

---

### 4.2 El projecte (`/ca/el-projecte`)

```
[HERO CURT]  H1 + intro + ilustración de manos
[MISSIÓ]  texto + foto placeholder
[VALORS]  4 tarjetas con icono
[QUI HI PARTICIPA]  3 colectivos
[PER QUÈ LA RATAFIA]  tradición + calendario visual Sant Joan → Sant Pere → 40 dies
[FUNDACIÓ MARESME]  logo + texto + enlace externo
[CTA]
```

**Copys:**
- H1: **Creixem junts des de l'arrel**
- Intro: Arrels Compartides és un projecte sense ànim de lucre de la Fundació Maresme. Fem ratafia artesana amb les nous verdes dels nostres noguers de Mataró. I la fem amb persones que sovint queden fora: persones amb discapacitat intel·lectual, persones que viuen en pisos tutelats i gent gran.
- **Missió:** Volem que cada persona tingui un lloc on aportar, aprendre i ser reconeguda. Un camp de noguers és el nostre punt de trobada. La ratafia, l'excusa.
- **Valors**
  - **Inclusió.** Cadascú hi té un paper. Ningú hi sobra.
  - **Acompanyament.** No fem per les persones. Fem amb elles.
  - **Comunitat.** Un noguer uneix qui el cuida, qui l'apadrina i qui ve a collir.
  - **Tradició.** Recuperem una recepta catalana i la passem a noves mans.
- **Qui hi participa**
  - Persones amb discapacitat intel·lectual
  - Persones que viuen en pisos tutelats
  - Gent gran
  - Nens i nenes de l'escola d'educació especial de la Fundació, que cuiden els noguers
- **Per què la ratafia**
  - Text: La ratafia és un licor tradicional català. Es fa amb nous verdes, herbes i espècies. Les nous es cullen per Sant Joan, quan encara són tendres i no tenen la closca dura. Després, el licor reposa uns 40 dies "a sol i serena".
  - Línia de temps: **23-24 juny** Sant Joan · **24-29 juny** temporada de collita · **+40 dies** a sol i serena · **Tardor** la ratafia és a punt
  - Manuscrita: *Una recepta de l'àvia, en mans noves.*
- **Fundació Maresme:** Arrels Compartides neix de la Fundació Maresme, que des de fa 60 anys acompanya persones amb discapacitat intel·lectual i les seves famílies al Maresme. → **Coneix la Fundació** (fundaciomaresme.cat, abre en pestaña nueva)
- CTA: Vine a conèixer-nos · [Reserva la teva experiència]

---

### 4.3 L'experiència (`/ca/lexperiencia`)

```
[HERO]  H1 + ficha (5 chips)
[EL PROGRAMA]  timeline minuto a minuto [PLACEHOLDER]
[EL KIT]  grid de 8 elementos ilustrados
[AVÍS +18]  banda marrón nuez
[CALENDARI]  meses jun → selector de días con sesiones → plazas restantes
[FORMULARI DE RESERVA]  (Cal.com embed o formulario propio)
[COM ARRIBAR]  mapa + accesibilidad
[FAQ experiència]
```

**Copys:**
- H1: **Una hora entre noguers**
- Sub: Vine al nostre terreny de Mataró, coneix les persones del projecte i aprèn a fer ratafia com s'ha fet sempre.
- **Fitxa:** ⏱ 1 hora · 👥 10-15 persones · 📍 Mataró · 💶 [PREU] · 🎁 Kit inclòs
  *(iconos SVG propios, no emojis)*
- **Programa** (editable, `[PLACEHOLDER]`)
  - 0'–10' Benvinguda i presentació del projecte
  - 10'–25' Passeig pels noguers
  - 25'–50' Taller: preparem la ratafia
  - 50'–60' Lliurament del kit i comiat
- **El kit**
  - Títol: Tot el que necessites per fer-la a casa
  - Nous verdes tendres (unes 3 per litre)
  - Aiguardent o anís
  - Herbes: herba de Sant Joan, farigola, romaní, marialluïsa, fonoll, camamilla
  - Espècies: canyella, clau, nou moscada
  - Pell de cítric
  - Sucre o almívar
  - Recepta il·lustrada
- **Avís +18:** El kit conté alcohol i és només per a majors de 18 anys. Les persones usuàries de la Fundació participen en l'elaboració, però no en consumeixen. Beu amb moderació.
- **Calendari**
  - Títol: Tria la teva sessió
  - Estats: **Queden [n] places** · **Últimes places** (≤ 3) · **Completa** · **Llista d'espera**
  - Fuera de temporada: Les reserves de [any] encara no són obertes. [Avisa'm]
- **Formulari de reserva** (modo formulario o preguntas de Cal.com)
  - Nom i cognoms · Correu electrònic · Telèfon · Nombre de persones (1-15) · Sessió (preseleccionada) · Ets Ambaixador/a de les Arrels? (Sí / No → "T'aplicarem el preu especial") · Necessitats d'accessibilitat (opcional) · ☐ Accepto la política de privacitat · ☐ Confirmo que les persones que reben el kit són majors de 18 anys
  - Botó: **Confirma la reserva**
  - Èxit: Ja hi ets! T'hem enviat un correu amb tots els detalls. Ens veiem als noguers.
- **Com arribar**
  - Adreça: [PLACEHOLDER]
  - Accessibilitat del terreny: [PLACEHOLDER — tipus de terra, rampes, lavabo adaptat, aparcament]
  - Mapa embebido (OpenStreetMap, sin cookies) con carga al hacer clic.

---

### 4.4 Apadrina un noguer (`/ca/apadrina-un-noguer`)

```
[HERO]  H1 + ilustración árbol con nombre en etiqueta
[QUÈ VOL DIR APADRINAR]  3 puntos
[EL VINCLE]  storytelling niño/a + nogal (nombres ficticios)
[MODALITATS]  2 tarjetas lado a lado
[BENEFICIS]  Ambaixador/a de les Arrels
[FORMULARI]  con selector de modalidad (si Regal → campos extra)
[FAQ padrinatge]
```

**Copys:**
- H1: **Apadrina un noguer. Fes créixer una arrel.**
- Sub: Cada noguer té un nen o una nena que el cuida. Tu el pots acompanyar.
- **Què vol dir apadrinar**
  - Dones suport a un noguer concret i al projecte durant un any.
  - Reps notícies del teu arbre: com creix, quan floreix, quan dona nous.
  - Et converteixes en **Ambaixador/a de les Arrels**.
- **El vincle**
  - Text: Els noguers els cuiden els nens i nenes de l'escola d'educació especial de la Fundació. Els reguen, els observen i els veuen créixer. Quan apadrines un noguer, formes part d'aquesta història.
  - Nota visible: *Per protegir els infants, no publiquem noms ni fotos reals.*
- **Modalitats**
  - **Particular** — [PREU]/any — Per a tu. Apadrina un noguer i fes-ne el seguiment tot l'any. → [Apadrina]
  - **Regal** — [PREU] — Per a algú especial. Rebràs una targeta regal en PDF per imprimir o enviar. → [Regala]
- **Beneficis Ambaixador/a de les Arrels**
  - Preu especial a les experiències i els kits ([PLACEHOLDER: % descompte])
  - Notícies del teu noguer
  - Certificat d'Ambaixador/a
  - [PLACEHOLDER — altres avantatges, p. ex. invitació a la collita]
- **Formulari**
  - Modalitat (Particular / Regal) · Nom i cognoms · Correu · Telèfon (opcional)
  - Si Regal: Nom de la persona que el rep · Missatge per a la targeta (màx. 200 caràcters) · Com vols la targeta? (L'envieu vosaltres per correu / La descarrego jo)
  - ☐ Accepto la política de privacitat
  - Botó: **Vull apadrinar** / **Vull regalar un noguer**
  - Èxit: Gràcies! Ja formes part de les Arrels. Et contactarem per completar el padrinatge.
- Nota: el cobro no se automatiza en esta web; el formulario genera la solicitud y la Fundació gestiona el pago. Si queréis cobro online, se puede añadir Stripe más adelante → lo apunto en pendientes.

**Tarjeta regalo PDF:** plantilla on-brand generada en el navegador con el nombre y el mensaje (sin servidor). Diseño en fase 4.

---

### 4.5 Col·labora (`/ca/col-labora`)

```
[HERO]  H1
[3 VIES]  Voluntariat · Empreses · Donacions (tarjetas con ancla)
[VOLUNTARIAT]  qué haces, cuándo
[EMPRESES]  bloque "Pack RSC — properament"
[DONACIONS]  [PLACEHOLDER: IBAN / Bizum / enlace donación Fundació]
[FORMULARI SEGMENTAT]
```

**Copys:**
- H1: **Fes créixer les arrels amb nosaltres**
- Sub: Hi ha moltes maneres de sumar. Tria la teva.
- **Voluntariat:** Ajuda'ns a la collita, als tallers o a cuidar el terreny. No cal experiència, només ganes. Sobretot ens fas falta la segona quinzena de juny.
- **Empreses:** Porta el teu equip als noguers o regala kits solidaris als teus clients. *Estem preparant un pack de responsabilitat social. Escriu-nos i t'expliquem com serà.*
- **Donacions:** Cada aportació ajuda a cuidar els noguers i a fer créixer el projecte. [PLACEHOLDER — vies de donació i desgravació fiscal]
- **Formulari:** Tipus de col·laboració (Voluntariat / Empresa / Donació / Altres) → campos condicionales: Disponibilitat (voluntariat) · Empresa i nombre de persones (empresa) · Nom · Correu · Telèfon · Missatge · ☐ Privacitat
  - Botó: **Envia**
  - Èxit: Gràcies per voler sumar! Et respondrem aviat.

---

### 4.6 Contacte (`/ca/contacte`)

- H1: **Parlem?**
- Sub: Escriu-nos i et respondrem com més aviat millor.
- Columna izquierda: formulario (Nom · Correu · Assumpte · Missatge · ☐ Privacitat · [Envia])
- Columna derecha: Correu [PLACEHOLDER] · Telèfon [PLACEHOLDER] · [Escriu-nos per WhatsApp] [PLACEHOLDER] · Adreça [PLACEHOLDER] · mapa · xarxes [PLACEHOLDER]

---

### 4.7 Legales

Avís legal · Política de privacitat (RGPD/LOPDGDD) · Política de cookies.
Plantillas estructuradas con los datos del responsable en `[PLACEHOLDER]` (razón social, NIF, domicilio, DPO). ⚠️ **Deben revisarlas la Fundació o un asesor legal antes de publicar**; yo dejo la estructura y los textos base.

### 4.8 Pàgina 404

- Ilustración: una nou que ha rodolat fora del camí.
- H1: **Aquesta nou ha rodolat massa lluny**
- Text: La pàgina que busques no existeix o ha canviat de lloc.
- CTA: Torna a l'inici · enlaces rápidos a L'experiència y Apadrina.

---

## 5. SEO (avance; se implementa en fase 5)

| Página | Title (CA) | Keyword principal |
|---|---|---|
| Inici | Arrels Compartides · Experiència de ratafia als noguers de Mataró | ratafia Mataró |
| El projecte | El projecte · Arrels Compartides, Fundació Maresme | projecte social Maresme |
| L'experiència | Experiència als noguers del Maresme · Fes ratafia | experiència noguers Maresme |
| Apadrina | Apadrina un noguer · Regal solidari al Maresme | apadrinar un arbre, regal solidari Maresme |
| Col·labora | Voluntariat i col·laboració · Arrels Compartides | voluntariat Mataró |

Schema.org: `NGO` (con `parentOrganization` Fundació Maresme) en todas · `Event` por cada sesión de `sessions.json` · `Product` para padrinaje y kit (precio solo cuando esté definido).

---

## 6. Lo que NO voy a inventar

Todo lo siguiente queda en `[PLACEHOLDER]` y en `PENDENTS.md`: precios, descuento, fechas y horas, dirección, contacto, redes, cifras de impacto, testimonios, nombres de niños/as, política de edad, accesibilidad del terreno, datos legales, vías de donación.

---

## 7. Siguiente paso

Cuando me des el OK (y respondas a D1–D6, o aceptes mis recomendaciones), paso a la **Fase 2: sistema de diseño** — montaré el proyecto Astro y te enseñaré una página de muestra con tokens, tipografías, botones, tarjetas y formularios.
