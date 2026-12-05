import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
   server: {
    watch: {
      usePolling: true,
      interval: 100, // check every 100ms
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.js',
    css: false,
    include: ['src/**/*.test.{js,jsx}'],
    coverage: {
      provider: 'v8',
      include: ['src/components/Directory/**', 'src/pages/BranchDetail.jsx', 'src/pages/Directory.jsx', 'src/api/directory.js'],
    },
  },
})
