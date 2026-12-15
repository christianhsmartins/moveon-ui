import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/react/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  sourcemap: true,
  clean: false, // dist/ também recebe o CSS, gerado antes
  treeshake: true,
  external: ['react', 'react-dom', 'react/jsx-runtime'],
  target: 'es2020',
});
