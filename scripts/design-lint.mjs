// design-lint.mjs: lint de design executável sobre os tokens
// (piso-design-lint, auditoria mecânica 2026-12-22).
//
// Regra: cor e tipografia fora do sistema de tokens reprovam.
// assets/css/tokens.css é a única fonte de valores crus de cor;
// fonts.css define as @font-face. Nas demais folhas:
//   1. literal hexadecimal, rgb()/rgba()/hsl()/hsla() ou cor nomeada
//      reprova: use var(--token);
//   2. font-family literal reprova: use var(--font-sans) ou
//      var(--font-display) (inherit é permitido);
//   3. var(--token) que não existe em tokens.css reprova: token
//      digitado errado não pode virar estilo silenciosamente vazio.
// Uso: node scripts/design-lint.mjs [arquivos...]
// Sem argumentos, varre assets/css/*.css. Sai 1 com qualquer violação.
import { readFileSync, readdirSync } from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONTES_DE_TOKEN = new Set(['tokens.css', 'fonts.css']);
const CORES_NOMEADAS = [
  'white', 'black', 'red', 'green', 'blue', 'yellow', 'orange',
  'purple', 'pink', 'brown', 'gray', 'grey', 'silver', 'gold',
  'beige', 'ivory', 'coral', 'salmon', 'khaki', 'lavender', 'maroon',
  'navy', 'olive', 'teal', 'aqua', 'fuchsia', 'lime', 'magenta', 'cyan',
];

function semComentarios(texto) {
  return texto.replace(/\/\*[\s\S]*?\*\//g, (trecho) =>
    trecho.replace(/[^\n]/g, ' '));
}

export function tokensDefinidos(textoTokens) {
  const definidos = new Set();
  for (const m of semComentarios(textoTokens).matchAll(/(--[a-z0-9-]+)\s*:/gi)) {
    definidos.add(m[1]);
  }
  return definidos;
}

export function lintCss(texto, arquivo, definidos) {
  const violacoes = [];
  const limpo = semComentarios(texto);
  const linhas = limpo.split('\n');
  const padraoCor = new RegExp(
    '#[0-9a-fA-F]{3,8}\\b|\\b(?:rgb|rgba|hsl|hsla)\\s*\\(|' +
    `(?<![-\\w.])(?:${CORES_NOMEADAS.join('|')})(?![-\\w])`, 'g');
  linhas.forEach((linha, indice) => {
    const numero = indice + 1;
    for (const m of linha.matchAll(padraoCor)) {
      violacoes.push(
        `${arquivo}:${numero}: cor crua fora dos tokens: ${m[0].trim()} ` +
        '(use var(--token) de assets/css/tokens.css)');
    }
    const fonte = linha.match(/font-family\s*:\s*([^;]+);/);
    if (fonte && !/^\s*(var\(|inherit\b)/.test(fonte[1])) {
      violacoes.push(
        `${arquivo}:${numero}: font-family literal fora dos tokens: ` +
        `${fonte[1].trim()} (use var(--font-sans) ou var(--font-display))`);
    }
    for (const m of linha.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
      if (!definidos.has(m[1])) {
        violacoes.push(
          `${arquivo}:${numero}: token inexistente em tokens.css: ${m[1]}`);
      }
    }
  });
  return violacoes;
}

function main() {
  const definidos = tokensDefinidos(
    readFileSync(join(raiz, 'assets/css/tokens.css'), 'utf8'));
  const alvos = process.argv.slice(2);
  const arquivos = alvos.length > 0
    ? alvos
    : readdirSync(join(raiz, 'assets/css'))
      .filter((nome) => nome.endsWith('.css') && !FONTES_DE_TOKEN.has(nome))
      .sort()
      .map((nome) => join(raiz, 'assets/css', nome));
  const violacoes = arquivos.flatMap((arquivo) =>
    lintCss(readFileSync(arquivo, 'utf8'), basename(arquivo), definidos));
  if (violacoes.length > 0) {
    console.error('FALHA design-lint: valor cru fora do sistema de tokens');
    for (const v of violacoes) console.error(`  ${v}`);
    process.exit(1);
  }
  console.log(
    `OK design-lint: ${arquivos.length} folha(s) só com tokens ` +
    `(${definidos.size} tokens definidos).`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
}
