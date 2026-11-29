import { defineConfig } from 'vitest/config';

// Testes das regras PURAS (sem React Native). Rodar com: npm test
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    environment: 'node',
  },
});
