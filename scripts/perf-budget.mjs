// perf-budget.mjs — orçamento de performance medido (piso A86):
// bytes do que a home carrega (HTML+CSS+JS próprio+fontes+hero).
// Budget = medido + folga registrada em scripts/perf-budget.json;
// estourar reprova (exit 1). Complementa o Lighthouse do CI.
import { readFileSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(raiz, 'scripts/perf-budget.json'), 'utf8'));
let falhas = 0;
for (const item of config.itens) {
  const bytes = item.arquivos.reduce((soma, f) => soma + statSync(join(raiz, f)).size, 0);
  const kb = (bytes / 1024).toFixed(1);
  const ok = bytes <= item.budgetBytes;
  console.log(`${ok ? 'OK  ' : 'FALHA'} ${item.nome}: ${kb} KB (budget ${(item.budgetBytes / 1024).toFixed(1)} KB)`);
  if (!ok) falhas += 1;
}
if (falhas) { console.error(`FALHA: ${falhas} item(ns) acima do budget.`); process.exit(1); }
console.log('OK: orçamento de performance dentro do budget medido.');
