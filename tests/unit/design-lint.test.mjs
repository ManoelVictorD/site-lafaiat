// Testes do lint de design (piso-design-lint, 2026-12-22): valor cru
// fora dos tokens reprova, código atual passa, token inexistente
// reprova. O mesmo lint roda no CI (npm run design-lint).
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { lintCss, tokensDefinidos } from '../../scripts/design-lint.mjs';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const definidos = tokensDefinidos(
  readFileSync(join(raiz, 'assets/css/tokens.css'), 'utf8'));

describe('design-lint', () => {
  it('reprova cor crua, fonte literal e token inexistente', () => {
    const ruim = '.x { color: #ff0000; font-family: Arial; ' +
      'background: var(--nao-existe); border: 1px solid white; }';
    const violacoes = lintCss(ruim, 'ruim.css', definidos);
    expect(violacoes.length).toBeGreaterThanOrEqual(4);
    expect(violacoes.join('\n')).toContain('#ff0000');
    expect(violacoes.join('\n')).toContain('Arial');
    expect(violacoes.join('\n')).toContain('--nao-existe');
  });

  it('aprova uso só de tokens', () => {
    const bom = '.x { color: var(--ink); font-family: var(--font-sans); }';
    expect(lintCss(bom, 'bom.css', definidos)).toEqual([]);
  });

  it('folhas atuais do site passam sem violação', () => {
    const folhas = readdirSync(join(raiz, 'assets/css'))
      .filter((nome) => nome.endsWith('.css') &&
        nome !== 'tokens.css' && nome !== 'fonts.css');
    expect(folhas.length).toBeGreaterThan(0);
    for (const folha of folhas) {
      const texto = readFileSync(join(raiz, 'assets/css', folha), 'utf8');
      expect(lintCss(texto, folha, definidos), folha).toEqual([]);
    }
  });
});
