import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

const page = (name: string) => resolve(import.meta.dirname, `${name}.html`)

export default defineConfig({
  base: './',
  plugins: [react()],
  resolve: {
    alias: [{ find: 'https://cdn.jsdelivr.net/npm/opentype.js@1.3.4/+esm', replacement: 'opentype.js/dist/opentype.module.js' }],
  },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      input: { agentes: page('agentes'), cv: page('cv'), case: page('case') },
    },
  },
})
