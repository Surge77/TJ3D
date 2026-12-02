import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // Relative asset URLs: dist/ works from any sub-path (e.g. surge77.github.io/TJ3D/).
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
})
