import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset URLs: dist/ works from any sub-path (e.g. surge77.github.io/TJ3D/).
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
  build: {
    // three.js and the R3F stack change rarely; separate chunks stay cached across deploys.
    chunkSizeWarningLimit: 800,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          r3f: ['@react-three/fiber', '@react-three/drei', '@react-three/postprocessing'],
        },
      },
    },
  },
})
