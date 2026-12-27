import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({ base: './', plugins: [react(), VitePWA({ registerType: 'autoUpdate', manifest: { name: '独角兽大冒险生日会 · Einhorn-Abenteuer', short_name: '独角兽生日会', id: './', start_url: './', display: 'standalone', background_color: '#b0708f', theme_color: '#b0708f', icons: [{src:'icon-192.png',sizes:'192x192',type:'image/png'},{src:'icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'}] }, workbox: { globPatterns: ['**/*.{js,css,html,webp,woff2,mp3,png}'], globIgnores: ['art/**'], maximumFileSizeToCacheInBytes: 6_000_000, navigateFallback: 'index.html' } })] });
