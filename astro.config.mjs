// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://historic-stories.example.com',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'ur', 'ar'],
    routing: { prefixDefaultLocale: true, redirectToDefaultLocale: false },
  },
});
