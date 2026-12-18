// ESLint (flat) do JS próprio + scripts/testes do piso. O lucide
// vendored (assets/js/lucide.min.js) fica fora de propósito.
import js from '@eslint/js';
import globals from 'globals';

export default [
  js.configs.recommended,
  {
    files: ['assets/js/main.js', 'assets/js/forms.js', 'assets/js/analytics.js', 'assets/js/frame-buster.js'],
    languageOptions: { ecmaVersion: 2022, globals: { ...globals.browser, module: 'readonly' } },
  },
  {
    files: ['scripts/**/*.mjs', 'tests/unit/**/*.mjs', 'vitest.config.mjs', 'eslint.config.mjs'],
    languageOptions: { ecmaVersion: 2022, globals: { ...globals.node, ...globals.browser } },
  },
];
