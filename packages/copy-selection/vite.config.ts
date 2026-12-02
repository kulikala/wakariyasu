import { defineConfig } from 'vite-plus'

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es'],
      fileName: 'index',
    },
    minify: true,
    // Vite keeps the whitespace of an ES library; minify the output too.
    rollupOptions: { output: { minify: true } },
  },
})
