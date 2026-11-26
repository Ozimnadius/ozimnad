// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
    site: 'https://ozimnad.netlify.app',
    i18n: {
        defaultLocale: 'ru',
        locales: ['ru', 'en'],
        routing: { prefixDefaultLocale: false },
    },
});
