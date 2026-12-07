import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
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
      external: [/^(vue|lucide|highlight\.js|utfpack|@wakariyasu\/)/],
      // Vite keeps the whitespace of an ES library; minify the output too.
      output: { minify: true },
    },
    cssCodeSplit: false,
    minify: true,
  },
})
