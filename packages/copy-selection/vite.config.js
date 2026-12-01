import { defineConfig } from 'vite-plus'

export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.js',
      formats: ['es'],
      fileName: 'index',
    },
    minify: true,
  },
})
