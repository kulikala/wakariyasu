import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
// @ts-ignore the shared plugin is plain JavaScript.
import langFiles from '../../dev/vite-lang-files.js'

export default defineConfig({
  plugins: [vue(), tailwindcss(), langFiles('show-changes')],
  build: {
    lib: {
      entry: 'src/index.ts',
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
