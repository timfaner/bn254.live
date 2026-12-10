import { defineConfig } from 'astro/config';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

// Shared components (registry/components) were once listed as projects:
// keep /projects/<id> working by redirecting it to the component's page.
const componentRedirects = Object.fromEntries(
  readdirSync(r('./registry/components'))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => f.slice(0, -'.yaml'.length))
    .map((id) => [`/projects/${id}`, `/components/${id}/`]),
);

export default defineConfig({
  site: 'https://bn254.live',
  srcDir: './site',
  publicDir: './site/public',
  redirects: {
    ...componentRedirects,
    // The trusted-setup tree had its own page; it is now a section of /components/.
    '/setups': '/components/#setups',
    // The navigation calls the components section "Shared stack".
    '/shared': '/components/',
  },
  vite: {
    resolve: {
      alias: {
        '@schema': r('./schema'),
        '@lib': r('./lib'),
      },
    },
  },
});
