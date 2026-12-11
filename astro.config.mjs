// @ts-check
import { defineConfig } from 'astro/config';
import site from './src/content/site.json' with { type: 'json' };

// Static site. The only server-side code is the Netlify function in
// netlify/functions/ (waitlist form).
export default defineConfig({
  site: site.siteUrl,
  output: 'static',
  trailingSlash: 'ignore',
  build: {
    format: 'directory',
  },
  // Never inline scripts: the Content-Security-Policy only allows 'self' scripts.
  vite: {
    build: { assetsInlineLimit: 0 },
  },
});
