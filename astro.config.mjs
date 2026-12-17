// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://arrelscompartides.example', // [PLACEHOLDER] dominio definitivo
  integrations: [preact()],
  vite: { plugins: [tailwindcss()] },
  i18n: {
    locales: ['ca', 'es'],
    defaultLocale: 'ca',
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
