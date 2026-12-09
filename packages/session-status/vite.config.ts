import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import langFiles from '../../dev/vite-lang-files.js'

export default defineConfig({
  plugins: [vue(), tailwindcss(), langFiles('session-status')],
  build: {
    lib: {
      // index draws the page from the report in the document; components exports the parts without drawing anything.
      entry: { index: 'src/index.ts', components: 'src/components.ts' },
      formats: ['es'],
      fileName: (_format, name) => name + '.js',
    },
    rollupOptions: {
      external: [/^(vue|lucide|highlight\.js|@wakariyasu\/)/],
      // Vite keeps the whitespace of an ES library; minify the output too. The two entries share one file of parts,
      // under a fixed name so that a page can pin it by name and hash.
      output: { minify: true, chunkFileNames: 'parts.js' },
    },
    cssCodeSplit: false,
    minify: true,
  },
})
