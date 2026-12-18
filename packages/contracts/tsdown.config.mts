import { defineConfig } from 'tsdown'

// Dois formatos porque a api (Nest) é CommonJS e o web (Vite) é ESM.
export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  fixedExtension: true,
  dts: true,
  clean: true,
})
