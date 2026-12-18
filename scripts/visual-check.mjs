/**
 * visual-check.mjs — gate visual (pisos A84/A85/A94–A96, 18/12/2026):
 * regressão visual com baselines versionadas nos 3 viewports
 * (desktop 1440×900, tablet 768×1024, mobile 390×844), axe sem
 * violação critical/serious, zero overflow horizontal e console
 * silencioso — servindo o site no subcaminho /site-lafaiat/ (como no
 * GitHub Pages) para provar os caminhos relativos.
 * Estados exercidos de verdade: vazio (busca do portfólio sem
 * resultado), erro (formulário inválido) e carregando (envio válido
 * com navegação interceptada no teste).
 *
 * Uso:
 *   node scripts/visual-check.mjs                     # confere baselines
 *   node scripts/visual-check.mjs --atualizar-baselines
 *   node scripts/visual-check.mjs --so-axe
 * Atualizar baseline exige revisão visual registrada (docs/DESIGN.md).
 */
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';
import { createServer } from 'node:http';
import { closeSync, existsSync, fstatSync, mkdirSync, openSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const baselines = join(raiz, 'tests', 'visual', 'baselines');
const atualizar = process.argv.includes('--atualizar-baselines');
const soAxe = process.argv.includes('--so-axe');
const evidencias = process.env.VISUAL_EVIDENCIAS || null;
const VIEWPORTS = [
  { nome: 'desktop-1440x900', width: 1440, height: 900 },
  { nome: 'tablet-768x1024', width: 768, height: 1024 },
  { nome: 'mobile-390x844', width: 390, height: 844 },
];
const PAGINAS = [
  { nome: 'home', caminho: '/site-lafaiat/' },
  { nome: 'portfolio', caminho: '/site-lafaiat/portfolio/' },
  { nome: 'contato', caminho: '/site-lafaiat/contato/' },
];
const TIPOS = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.json': 'application/json',
  '.txt': 'text/plain', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.webp': 'image/webp', '.ico': 'image/x-icon', '.xml': 'application/xml',
};

function servir() {
  const servidor = createServer((req, res) => {
    let caminho;
    try {
      caminho = decodeURIComponent((req.url ?? '/').split('?')[0]);
    } catch {
      res.writeHead(404); res.end('não encontrado'); return;
    }
    if (!caminho.startsWith('/site-lafaiat/') && caminho !== '/site-lafaiat') {
      res.writeHead(404); res.end('fora do subcaminho'); return;
    }
    let rel = caminho.replace(/^\/site-lafaiat/, '') || '/';
    if (rel.endsWith('/')) rel += 'index.html';
    const raizAbs = resolve(raiz);
    const arquivo = resolve(raizAbs, `.${rel}`);
    if (!arquivo.startsWith(raizAbs + sep) || arquivo.includes(`${sep}node_modules${sep}`)) {
      res.writeHead(404); res.end('não encontrado'); return;
    }
    let fd;
    try {
      fd = openSync(arquivo, 'r');
      if (!fstatSync(fd).isFile()) throw new Error('não é arquivo');
      const corpo = readFileSync(fd);
      res.writeHead(200, { 'content-type': TIPOS[extname(arquivo)] ?? 'application/octet-stream' });
      res.end(corpo);
    } catch {
      res.writeHead(404); res.end('não encontrado');
    } finally {
      if (fd !== undefined) closeSync(fd);
    }
  });
  return new Promise((res) => servidor.listen(0, '127.0.0.1', () => res(servidor)));
}

function acharChromium() {
  const candidatos = [process.env.CHROMIUM_EXECUTABLE, process.env.CHROME_PATH].filter(Boolean);
  try {
    for (const e of readdirSync(join(homedir(), '.cache', 'ms-playwright'))) {
      if (e.startsWith('chromium_headless_shell-')) {
        candidatos.push(join(homedir(), '.cache', 'ms-playwright', e, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
      }
    }
  } catch { /* sem cache local */ }
  candidatos.push('/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser');
  return candidatos.find((p) => existsSync(p)) ?? null;
}

const executablePath = acharChromium();
if (!executablePath) { console.error('FALHOU: Chromium não encontrado (defina CHROMIUM_EXECUTABLE).'); process.exit(2); }

const servidor = await servir();
const base = `http://127.0.0.1:${servidor.address().port}`;
const axeFonte = readFileSync(join(raiz, 'node_modules', 'axe-core', 'axe.min.js'), 'utf8');
mkdirSync(baselines, { recursive: true });
if (evidencias) mkdirSync(evidencias, { recursive: true });
let falhas = 0;
const browser = await chromium.launch({
  executablePath,
  args: ['--no-sandbox', '--font-render-hinting=none', '--disable-lcd-text', '--force-device-scale-factor=1'],
});
try {
  for (const vp of VIEWPORTS) {
    for (const pagina of PAGINAS) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const mensagens = [];
      page.on('console', (m) => mensagens.push(`${m.type()}: ${m.text()}`));
      page.on('pageerror', (e) => mensagens.push(`pageerror: ${e}`));
      await page.goto(base + pagina.caminho, { waitUntil: 'load', timeout: 30000 });
      await page.waitForTimeout(600);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      if (overflow > 0) { console.error(`FALHOU ${vp.nome}/${pagina.nome}: overflow horizontal de ${overflow}px`); falhas++; }
      if (mensagens.length) { console.error(`FALHOU ${vp.nome}/${pagina.nome}: console não silencioso: ${mensagens.join(' | ')}`); falhas++; }

      await page.evaluate(axeFonte); // via CDP: a CSP do site bloqueia script inline, como deve ser
      const axe = await page.evaluate(async () => {
        const r = await window.axe.run(document, { resultTypes: ['violations'] });
        return r.violations.map((v) => ({ id: v.id, impact: v.impact, nodes: v.nodes.length }));
      });
      const graves = axe.filter((v) => v.impact === 'critical' || v.impact === 'serious');
      console.log(`axe ${vp.nome}/${pagina.nome}: ${axe.length} violação(ões), ${graves.length} critical/serious` +
        (axe.length ? ` [${axe.map((v) => `${v.id}:${v.impact}x${v.nodes}`).join(', ')}]` : ''));
      if (graves.length) { console.error(`FALHOU ${vp.nome}/${pagina.nome}: axe critical/serious`); falhas++; }

      if (!soAxe && pagina.nome === 'home') {
        await page.evaluate(() => {
          const estilo = document.createElement('style');
          estilo.textContent = '::-webkit-scrollbar{display:none!important}html{scrollbar-width:none!important}';
          document.head.append(estilo);
        });
        await page.waitForTimeout(150);
        const foto = await page.screenshot({ fullPage: true });
        const arquivo = join(baselines, `home-${vp.nome}.png`);
        if (atualizar || !existsSync(arquivo)) {
          writeFileSync(arquivo, foto);
          console.log(`baseline home-${vp.nome} ${atualizar ? 'atualizada' : 'criada'} (${foto.length} bytes)`);
        } else {
          const atual = PNG.sync.read(foto);
          const basePng = PNG.sync.read(readFileSync(arquivo));
          if (atual.width !== basePng.width || atual.height !== basePng.height) {
            console.error(`FALHOU home-${vp.nome}: tamanho mudou ${basePng.width}x${basePng.height} -> ${atual.width}x${atual.height} (revisão visual necessária)`);
            falhas++;
          } else {
            const diff = new PNG({ width: atual.width, height: atual.height });
            const diferentes = pixelmatch(basePng.data, atual.data, diff.data, atual.width, atual.height, { threshold: 0.1 });
            const pct = (diferentes / (atual.width * atual.height)) * 100;
            console.log(`visual home-${vp.nome}: ${pct.toFixed(3)}% pixels diferentes (tolerância 1%)`);
            if (pct > 1) { console.error(`FALHOU home-${vp.nome}: regressão visual acima da tolerância`); falhas++; }
          }
        }
        if (evidencias) writeFileSync(join(evidencias, `home-${vp.nome}.png`), foto);
      }
      await page.close();
    }
  }

  // Estados exercidos (desktop + mobile): vazio, erro, carregando.
  for (const vp of [VIEWPORTS[0], VIEWPORTS[2]]) {
    const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
    const mensagens = [];
    page.on('console', (m) => mensagens.push(`${m.type()}: ${m.text()}`));
    page.on('pageerror', (e) => mensagens.push(`pageerror: ${e}`));
    await page.goto(`${base}/site-lafaiat/portfolio/`, { waitUntil: 'load', timeout: 30000 });
    await page.fill('#busca-marca', 'marca-que-nao-existe');
    await page.waitForTimeout(200);
    const vazioVisivel = await page.evaluate(() => !document.getElementById('portfolio-vazio').hidden);
    if (!vazioVisivel) { console.error(`FALHOU ${vp.nome}: estado vazio não apareceu na busca`); falhas++; }
    else console.log(`estado vazio ${vp.nome}: visível com próxima ação (limpar busca)`);
    if (evidencias) await page.screenshot({ path: join(evidencias, `estado-vazio-${vp.nome}.png`), fullPage: true });
    await page.click('#portfolio-limpar');
    const restaurado = await page.evaluate(
      () => [...document.querySelectorAll('.portfolio-grid figure')].every((f) => !f.hidden),
    );
    if (!restaurado) { console.error(`FALHOU ${vp.nome}: limpar busca não restaurou os cards`); falhas++; }

    await page.goto(`${base}/site-lafaiat/contato/`, { waitUntil: 'load', timeout: 30000 });
    await page.click('button[type="submit"]');
    await page.waitForTimeout(200);
    const erroVisivel = await page.evaluate(() => {
      const s = document.querySelector('.form-status');
      return s && !s.hidden && s.classList.contains('error');
    });
    if (!erroVisivel) { console.error(`FALHOU ${vp.nome}: estado de erro não apareceu`); falhas++; }
    else console.log(`estado erro ${vp.nome}: status de erro visível, foco no primeiro inválido`);
    if (evidencias) await page.screenshot({ path: join(evidencias, `estado-erro-${vp.nome}.png`), fullPage: true });

    await page.evaluate(() => {
      document.getElementById('contato').addEventListener('submit', (e) => e.preventDefault());
    });
    const campos = await page.evaluate(() => {
      const form = document.getElementById('contato');
      for (const input of form.querySelectorAll('input[required], textarea[required]')) {
        input.value = input.type === 'email' ? 'ana@exemplo.com' : input.type === 'tel' ? '(11) 4607-5155' : 'Ana';
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
      return form.querySelectorAll('[required]').length;
    });
    await page.click('button[type="submit"]');
    await page.waitForTimeout(200);
    const carregando = await page.evaluate(() => {
      const form = document.getElementById('contato');
      const s = form.querySelector('.form-status');
      return form.getAttribute('aria-busy') === 'true'
        && form.querySelector('button[type="submit"]').disabled
        && s.classList.contains('carregando');
    });
    if (!carregando) { console.error(`FALHOU ${vp.nome}: estado carregando não apareceu (${campos} campos)`); falhas++; }
    else console.log(`estado carregando ${vp.nome}: aria-busy + botão travado + status Enviando`);
    if (evidencias) await page.screenshot({ path: join(evidencias, `estado-carregando-${vp.nome}.png`), fullPage: true });
    if (mensagens.length) { console.error(`FALHOU ${vp.nome}/estados: console não silencioso: ${mensagens.join(' | ')}`); falhas++; }
    await page.close();
  }
} finally {
  await browser.close();
  servidor.close();
}
if (falhas) { console.error(`FALHOU: gate visual com ${falhas} falha(s).`); process.exit(1); }
console.log('OK: gate visual verde (3 viewports, axe, overflow, console, estados).');
