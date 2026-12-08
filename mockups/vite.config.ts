import { defineConfig } from 'vite';
export default defineConfig({ root: 'mockups', base: './', build: { outDir: '../mockups-dist', emptyOutDir: true, assetsInlineLimit: 0 } });
