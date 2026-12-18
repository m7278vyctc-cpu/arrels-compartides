# PENDENTS — Arrels Compartides

Datos que faltan. En la web aparecen como `[PLACEHOLDER]`. Marca `[x]` cuando esté resuelto.

## Bloqueantes para publicar
- [x] Logo oficial recibido (JPG) e integrado.
- [ ] Logo en **SVG o PNG con fondo transparente** (mejor nitidez; ahora el fondo se ha quitado por software a partir del JPG).
- [ ] Precio de la experiencia
- [ ] Precio del padrinaje Particular (anual)
- [ ] Precio del padrinaje Regal
- [ ] Descuento "Ambaixador/a de les Arrels" (% o importe)
- [ ] Fechas y horarios de las sesiones de junio
- [ ] Dirección exacta del terreno en Mataró
- [ ] Email, teléfono, WhatsApp
- [ ] Datos legales del responsable: razón social, NIF, domicilio, contacto DPO
- [ ] Revisión legal de aviso legal, privacidad y cookies (textos base en `src/content/legal/`, marcados con la etiqueta «pendiente de revisión legal»)
- [ ] Confirmar la ubicación y el contrato de encargado de tratamiento de Web3Forms y Cal.com (posible transferencia fuera de la UE; mencionado en privacidad)

## Antes de publicar (reservas)
- [ ] Sustituir las **sesiones de ejemplo** de `src/data/sessions.json` por las reales y poner `"example": false`.
- [ ] Revisar `bookingOpen` en `src/data/site.json` (`true` = se puede reservar; `false` = formulario "Avisa'm").
- [ ] Actualizar `booked` en `sessions.json` a medida que entren reservas (o activar Cal.com con `PUBLIC_CALCOM_USER` + `calLink` por sesión).
- [ ] La web es estática: tras editar `sessions.json` hay que volver a publicar (Netlify lo hace solo al guardar en GitHub).

## Contenido
- [ ] Redes sociales (URLs)
- [ ] Cifras de impacto reales (participantes, nogales, padrinos, kits)
- [ ] Testimonios reales (con consentimiento por escrito)
- [ ] Programa minuto a minuto de la experiencia (ahora hay uno provisional)
- [ ] Qué pasa si llueve
- [ ] Política de cambios y cancelaciones
- [ ] Coordenadas del terreno para el mapa (`src/components/ui/MapEmbed.astro`)
- [ ] Nombre ficticio del niño/a para la historia del nogal y la etiqueta "Noguer nº"
- [ ] Política de edad de la experiencia (¿pueden venir menores acompañados?)
- [ ] Accesibilidad del terreno (suelo, rampas, lavabo adaptado, aparcamiento)
- [ ] Otros beneficios de Ambaixador/a (¿invitación a la recogida? ¿certificado?)
- [ ] Vías de donación (IBAN, Bizum, enlace) y desgravación fiscal
- [ ] Confirmar la frase "60 anys acompanyant persones" con la Fundació
- [ ] Validación de los textos de Lectura fàcil por personas usuarias de la Fundació
- [ ] Fotos reales (ver `FOTOS.md`, fase 4)

## Técnico
- [ ] Ilustración del hero: las manos siguen siendo una versión simplificada; se puede redibujar en el estilo del logo oficial
- [ ] Claves de servicios (variables de entorno): `PUBLIC_WEB3FORMS_KEY`, `PUBLIC_LEAD_ENDPOINT` (Brevo), `PUBLIC_PLAUSIBLE_DOMAIN`. Sin ellas los formularios funcionan en **modo de prueba**.
- [ ] PDF de la receta tradicional ilustrada (imán de leads)

## Decisiones técnicas (ver `docs/FASE-1-PLA.md`, sección 0)
- [x] D1 Reservas: Cal.com + calendario propio (aprobado)
- [x] D2 Formularios: Web3Forms (aprobado)
- [x] D3 Analítica: Plausible (aprobado)
- [x] D4 Imán de leads: Brevo (aprobado)
- [x] D5 Hosting: Netlify (aprobado)
- [x] D6 Islas: Preact (aprobado)
- [ ] Gestión de grupos de 5+ personas en la reserva
- [ ] ¿Cobro online (Stripe) para experiencia y padrinaje? Ahora: solo solicitud.
- [ ] Dominio de la web: cambiar `site` en `astro.config.mjs` (ahora `arrels-compartides.netlify.app`; los QR ya impresos siguen funcionando porque Netlify redirige al dominio nuevo) y regenerar las imágenes para redes con `node scripts/generate-og.mjs`
