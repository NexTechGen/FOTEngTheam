import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    // Polling keeps the watcher reliable on Windows when files are edited
    // by external tools, preventing stale module cache ("page not working").
    watch: {
      usePolling: true,
      interval: 300,
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false
  }
})
