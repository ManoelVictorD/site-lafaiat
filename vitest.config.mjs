// Vitest + cobertura com threshold (piso A82, 18/12/2026).
// A medição cobre o JS próprio do site (assets/js, sem o lucide
// vendored). Threshold = ratchet medido na implantação, só sobe;
// meta linhas/funções >= 90, branches >= 85 (ver docs/MATRIZ-TESTES.md).
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.mjs'],
    testTimeout: 30000,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json-summary'],
      include: ['assets/js/main.js', 'assets/js/forms.js', 'assets/js/analytics.js', 'assets/js/frame-buster.js'],
      // Medido 18/12/2026: linhas 98,08 / funcoes 96,66 / branches
      // 91,01 / statements 97,76 — piso logo abaixo do medido.
      thresholds: { lines: 98, functions: 96, branches: 91, statements: 97 },
    },
  },
});
