// mutation-check.mjs — piso A83 (18/12/2026): mutação dirigida nos
// módulos críticos do site. Cada mutante nomeado é aplicado numa cópia
// temporária e a suíte de unidade tem que matá-lo (falhar). Mutante
// vivo = teste fraco = exit 1. Score mínimo (break) = 100% dos
// mutantes dirigidos mortos; ampliar a lista é a próxima subida do
// ratchet (meta registrada em docs/MATRIZ-TESTES.md).
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const CONFIG = {
  thresholds: { high: 100, low: 100, break: 100 },
  testCmd: ['./node_modules/.bin/vitest', 'run', 'tests/unit/site.test.mjs'],
  mutants: [
    ['assets/js/forms.js', 'var MAX_FILE_BYTES = 2 * 1024 * 1024;', 'var MAX_FILE_BYTES = 20 * 1024 * 1024;', 'currículo gigante aceito'],
    ['assets/js/forms.js', "if (digits.length < 8) {", "if (digits.length < 3) {", 'telefone curto aceito'],
    ['assets/js/forms.js', "var nameOk = /\\.pdf$/i.test(file.name);", 'var nameOk = true;', 'extensão hostil aceita'],
    ['assets/js/forms.js', "botao.disabled = true;", 'botao.disabled = false;', 'carregando sem travar o botão (duplo envio)'],
    ['assets/js/main.js', "var mostra = termo === '' || nome.indexOf(termo) !== -1;", 'var mostra = true;', 'busca do portfólio não filtra'],
    ['assets/js/main.js', "if (vazio) vazio.hidden = visiveis !== 0;", 'if (vazio) vazio.hidden = true;', 'estado vazio nunca aparece'],
    ['assets/js/analytics.js', "if (!cfg || cfg.enabled !== true) {", 'if (!cfg) {', 'analytics liga sem enabled'],
    ['assets/js/analytics.js', "cfg.scriptUrl.indexOf('https://') !== 0", "cfg.scriptUrl.indexOf('http') !== 0", 'analytics aceita script http'],
  ],
};

let vivos = 0;
for (const [arquivo, original, mutado, descricao] of CONFIG.mutants) {
  const tmp = mkdtempSync(join(tmpdir(), 'lafaiat-mut-'));
  try {
    cpSync(raiz, tmp, {
      recursive: true,
      filter: (s) => !s.includes('node_modules') && !s.includes('/.git') && !s.includes('/coverage'),
    });
    if (existsSync(join(raiz, 'node_modules'))) {
      spawnSync('ln', ['-s', join(raiz, 'node_modules'), join(tmp, 'node_modules')]);
    }
    const alvo = join(tmp, arquivo);
    const fonte = readFileSync(alvo, 'utf8');
    if (!fonte.includes(original)) {
      console.error(`ERRO: trecho do mutante não encontrado em ${arquivo}: ${original}`);
      process.exit(2);
    }
    writeFileSync(alvo, fonte.replace(original, mutado));
    const proc = spawnSync(CONFIG.testCmd[0], CONFIG.testCmd.slice(1), {
      cwd: tmp, encoding: 'utf8', timeout: 300000,
    });
    const morto = proc.status !== 0;
    console.log(`${morto ? 'MORTO' : 'VIVO '} — ${descricao}`);
    if (!morto) vivos += 1;
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}
const score = ((CONFIG.mutants.length - vivos) / CONFIG.mutants.length) * 100;
console.log(`mutation score dirigido: ${score.toFixed(1)}% (break ${CONFIG.thresholds.break}%)`);
if (score < CONFIG.thresholds.break) {
  console.error(`FALHA: ${vivos} mutante(s) vivo(s).`);
  process.exit(1);
}
console.log(`OK: ${CONFIG.mutants.length}/${CONFIG.mutants.length} mutantes mortos.`);
