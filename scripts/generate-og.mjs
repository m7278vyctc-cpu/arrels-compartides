/**
 * Genera las imágenes para compartir en redes (Open Graph, 1200×630) en CA y ES.
 * Uso: node scripts/generate-og.mjs   (requiere Playwright/Chromium)
 * Cuando haya fotos reales, se puede cambiar el fondo por F01 o F12 (ver FOTOS.md).
 */
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readFileSync } from 'node:fs';

// Playwright puede estar instalado global o localmente
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
// Recursos incrustados como data: URI (setContent no puede leer file://)
const f = (p) => {
  const mime = p.endsWith('.woff2') ? 'font/woff2' : 'image/png';
  return `data:${mime};base64,${readFileSync(path.join(root, p)).toString('base64')}`;
};
const texts = {
  ca: { t: ['Fem ratafia.', 'Fem arrels.', 'Fem comunitat.'], s: 'Experiència als noguers de Mataró · Fundació Maresme' },
  es: { t: ['Hacemos ratafía.', 'Hacemos raíces.', 'Hacemos comunidad.'], s: 'Experiencia en los nogales de Mataró · Fundació Maresme' },
};

const html = ({ t, s }) => `<!doctype html><html><head><style>
@font-face{font-family:'DM Sans';font-weight:700;src:url(${f('node_modules/@fontsource/dm-sans/files/dm-sans-latin-700-normal.woff2')})}
@font-face{font-family:'Open Sans';font-weight:600;src:url(${f('node_modules/@fontsource/open-sans/files/open-sans-latin-600-normal.woff2')})}
*{margin:0;box-sizing:border-box}
body{width:1200px;height:630px;overflow:hidden;background:#fff;font-family:'DM Sans';color:#331C54;position:relative}
.c{position:absolute;border-radius:50%}
.wrap{position:absolute;left:80px;top:64px;width:600px}
.brand{display:flex;align-items:center;gap:18px;font-size:30px;line-height:1.05}
.brand b{display:block;color:#0B7A7D}
h1{margin-top:48px;font-size:62px;line-height:1.06;letter-spacing:-1px}
h1 span:nth-child(2){color:#0B7A7D}
p{margin-top:30px;font-family:'Open Sans';font-weight:600;font-size:23px;color:#5B4A75}
.disc{position:absolute;right:70px;top:85px;width:440px;height:440px;border-radius:50%;background:#fff;box-shadow:0 20px 50px rgba(51,28,84,.15)}
.mark{position:absolute;right:110px;top:125px;width:360px;height:360px}
</style></head><body>
<svg width="1200" height="630" style="position:absolute;inset:0">
 <defs><clipPath id="a"><circle cx="1010" cy="120" r="240"/></clipPath></defs>
 <circle cx="900" cy="330" r="260" fill="#E6F6F6"/>
 <circle cx="1010" cy="120" r="240" fill="#1DB4B7" opacity=".9"/>
 <circle cx="1150" cy="420" r="150" fill="#4B5CF0"/>
 <circle cx="1150" cy="420" r="150" fill="#0A3BB0" clip-path="url(#a)"/>
 <rect x="0" y="600" width="1200" height="30" fill="#0A3BB0"/>
</svg>
<div class="disc"></div><img class="mark" src="${f('public/brand/logo-mark-512.png')}">
<div class="wrap">
 <div class="brand"><img src="${f('public/brand/logo-mark-128.png')}" width="76" height="76"><div>Arrels<b>Compartides</b></div></div>
 <h1>${t.map((x) => `<span>${x}</span>`).join('<br>')}</h1>
 <p>${s}</p>
</div></body></html>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [lang, tx] of Object.entries(texts)) {
  await page.setContent(html(tx), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: path.join(root, `public/og/og-${lang}.png`) });
  console.log(`public/og/og-${lang}.png`);
}
await browser.close();
