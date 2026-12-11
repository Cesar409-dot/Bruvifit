import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/chart.js')) return 'charts'
          if (id.includes('node_modules/react')) return 'vendor'
          return undefined
        },
      },
    },
  },
})
