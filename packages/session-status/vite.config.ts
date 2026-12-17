import { defineConfig } from 'vite-plus'
import vue from '@vitejs/plugin-vue'
import tailwindcss from '@tailwindcss/vite'
import langFiles from '../../dev/vite-lang-files.js'
import scopedPreflight from '../../dev/scoped-preflight.js'

export default defineConfig({
  plugins: [scopedPreflight(), vue(), tailwindcss(), langFiles('session-status')],
  build: {
    lib: {
      // index draws the page from the report in the document; components exports the parts without drawing anything;
      // elements registers the wk- custom elements.
      entry: { index: 'src/index.ts', components: 'src/components.ts', elements: 'src/elements.ts' },
      formats: ['es'],
      fileName: (_format, name) => name + '.js',
    },
    rollupOptions: {
      external: [/^(vue|lucide|marked|highlight\.js|@wakariyasu\/)/],
      // Vite keeps the whitespace of an ES library; minify the output too. The two entries share one file of parts,
      // under a fixed name so that a page can pin it by name and hash.
      output: {
        minify: true,
        chunkFileNames: 'parts.js',
        // Every module of src/ except the entries that only start something (index, elements) goes into the one shared file, so that the three entries import
        // one parts.js and not a chain of chunks.
        manualChunks: id => (/\/src\//.test(id) && !/\/src\/(index|elements)\.ts$/.test(id) ? 'parts' : undefined),
      },
    },
    cssCodeSplit: false,
    minify: true,
  },
})
