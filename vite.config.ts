import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { configFromEnv } from './server/chatHandler.ts'
import { apiPlugin } from './server/vitePlugin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load all variables (not only VITE_*) for the server side; none of them reach the client bundle.
  const env = { ...loadEnv(mode, process.cwd(), ''), ...process.env }

  return {
    plugins: [react(), tailwindcss(), apiPlugin(configFromEnv(env))],
    resolve: {
      // html2pdf.js depends on html2canvas, which cannot parse Tailwind v4's oklch() colors.
      alias: { html2canvas: 'html2canvas-pro' },
    },
    build: {
      // The only chunk above the default limit is html2pdf, which is lazy-loaded on export.
      chunkSizeWarningLimit: 1100,
    },
  }
})
