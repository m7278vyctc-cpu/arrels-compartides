// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { alternatePath } from './src/i18n/utils.ts';

export default defineConfig({
  site: 'https://arrelscompartides.example', // [PLACEHOLDER] dominio definitivo
  integrations: [
    preact(),
    sitemap({
      // Alternativas de idioma con slugs traducidos (el-projecte ↔ el-proyecto…)
      serialize(item) {
        const u = new URL(item.url);
        item.links = [
          { lang: 'ca-ES', url: new URL(alternatePath(u.pathname, 'ca'), u).href },
          { lang: 'es-ES', url: new URL(alternatePath(u.pathname, 'es'), u).href },
          { lang: 'x-default', url: new URL(alternatePath(u.pathname, 'ca'), u).href },
        ];
        return item;
      },
      filter: (page) => !/sistema-disseny|\/404|^https?:\/\/[^/]+\/?$/.test(page),
    }),
  ],
  vite: { plugins: [tailwindcss()] },
  i18n: {
    locales: ['ca', 'es'],
    defaultLocale: 'ca',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
