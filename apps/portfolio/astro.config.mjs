// @ts-check
import { defineConfig } from 'astro/config';

import { site } from './src/config/site';

import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: site.url,

  server: {
      allowedHosts: ["ferhaan.laptop"],
  },

  integrations: [sitemap()],
});