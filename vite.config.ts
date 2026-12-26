import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import paquet from './package.json' with { type: 'json' }
import { defineConfig } from 'vitest/config'

/**
 * Manifeste de la PWA. Chemins relatifs (base './') : l'app fonctionne à la racine d'un domaine comme dans un
 * sous-dossier (GitHub Pages). Couleurs neutres (aucune couleur politique) ; aucune URL externe.
 */
export const manifeste = {
  id: './',
  name: 'Boussole 2027',
  short_name: 'Boussole 2027',
  description:
    'Se faire un avis éclairé, sourcé et personnel avant 2027. Fonctionne hors ligne ; aucune donnée ne quitte ton appareil.',
  lang: 'fr',
  dir: 'ltr' as const,
  start_url: './',
  scope: './',
  display: 'standalone' as const,
  background_color: '#f5f7fa',
  theme_color: '#2f4a66',
  categories: ['education', 'news'],
  icons: [
    { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
  ],
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  define: { __VERSION__: JSON.stringify(paquet.version) },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: manifeste,
      includeAssets: ['favicon.svg', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'],
      workbox: {
        // Tout le contenu est dans un seul fichier : il doit rester lisible hors ligne.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // Precache de tout le build (le contenu JSON est déjà dans le bundle) : aucune requête réseau à l'exécution.
        globPatterns: ['**/*.{js,css,html,svg,png,json,webmanifest,ico}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
      },
    }),
  ],
  test: {
    include: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'scripts/**/*.test.ts'],
    environment: 'node',
  },
})
