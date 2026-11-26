// @ts-check
import { defineConfig } from 'astro/config';
import node from '@astrojs/node';

// Dominio público opcional (ej. seyprautomotriz.com). Si se define al compilar, Astro
// confía en las cabeceras X-Forwarded-* de tu proxy para ese dominio.
const domain = process.env.SITE_DOMAIN?.trim();

export default defineConfig({
  output: 'server',
  adapter: node({
    mode: 'standalone',
    // Límite de tamaño de las peticiones (subida de fotos desde el panel)
    bodySizeLimit: 50 * 1024 * 1024,
  }),
  security: {
    // La protección contra envíos desde otros sitios (CSRF) la hace src/middleware.ts
    // comparando Origin con Host, para que funcione igual por IP, dominio o detrás de proxy.
    checkOrigin: false,
    allowedDomains: domain
      ? [{ hostname: domain, protocol: 'https' }, { hostname: `www.${domain}`, protocol: 'https' }]
      : [],
  },
  server: { host: true, port: 4321 },
});
