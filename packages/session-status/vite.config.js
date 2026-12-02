import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import langFiles from '../../dev/vite-lang-files.js'

export default defineConfig({
  plugins: [vue(), tailwindcss(), langFiles('session-status')],
  build: {
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: 'index',
    },
    rollupOptions: {
      external: [/^(vue|lucide|highlight\.js|@wakariyasu\/)/],
    },
    cssCodeSplit: false,
    minify: true,
  },
})
