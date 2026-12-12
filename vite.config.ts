import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    target: 'es2020',
    cssTarget: 'chrome100',
    assetsInlineLimit: 2048,
    // The `three` chunk is deliberately large and deliberately separate. It is
    // never on the critical path — no scene is imported until one is within
    // 600px of the viewport — so warning about its size every build is noise.
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // Keep the heavy 3D runtime in its own chunk so the document and the
        // first paint never wait on it. The Canvas hosts are lazy-imported,
        // which means this chunk is fetched only once a scene is near view.
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('three') || id.includes('@react-three')) return 'three'
            if (id.includes('react')) return 'react'
          }
          return undefined
        },
      },
    },
  },
})
