/* ============================================================
   Fuzz dos formulários — site-lafaiat (A46, auditoria 14/12/2026)
   Node puro, sem dependências. Gerador pseudoaleatório semeado
   (mulberry32, semente fixa = reproduzível) combinando/mutando o
   corpus de tests/fuzz-corpus.json e dirigindo o forms.js REAL
   num stub mínimo de DOM (módulo vm), um campo por iteração.

   Invariantes (falha = exit 1):
   - validateField/submit nunca lança (crash/hang);
   - e-mail aceito casa o formato exigido e não tem espaço;
   - telefone aceito tem >= 8 dígitos;
   - currículo aceito é .pdf, MIME pdf/vazio e <= 2 MB;
   - mensagem de erro nunca ecoa o payload do usuário.
   Uso: node tests/fuzz-forms.js [iteracoes]
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const RAIZ = path.resolve(__dirname, '..');
const formsJs = fs.readFileSync(path.join(RAIZ, 'assets/js/forms.js'), 'utf8');
const corpus = JSON.parse(fs.readFileSync(path.join(__dirname, 'fuzz-corpus.json'), 'utf8')).seeds;

function rng(semente) {
  let e = semente >>> 0;
  return () => {
    e = (e + 0x6d2b79f5) >>> 0;
    let t = e;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const aleatorio = rng(20261214);
const escolher = (arr) => arr[Math.floor(aleatorio() * arr.length)];

function mutar(s) {
  const ops = [
    (x) => x + escolher(corpus),
    (x) => escolher(corpus) + x,
    (x) => x.slice(0, Math.floor(aleatorio() * (x.length + 1))),
    (x) => x.repeat(1 + Math.floor(aleatorio() * 20)),
    (x) => x.split('').map((c) => (aleatorio() < 0.1 ? escolher(['@', '.', ' ', '<', '>', '/', '\\', '\0', '-', '+']) : c)).join(''),
    (x) => x.toUpperCase(),
    (x) => ' ' + x + ' ',
    (x) => x.replace(/@/g, escolher(['@@', '', ' @ ', '[at]'])),
  ];
  let out = s;
  const n = 1 + Math.floor(aleatorio() * 3);
  for (let i = 0; i < n; i++) out = escolher(ops)(out);
  return out.slice(0, 5000);
}

/* Stub mínimo de DOM (mesmo espírito de tests/adversario.js) */
class El {
  constructor(tag, id) {
    this.tagName = (tag || 'div').toUpperCase(); this.id = id || '';
    this.value = ''; this.type = ''; this.files = []; this.children = [];
    this.attributes = new Map(); this.listeners = new Map();
    const cl = new Set(); this.classList = { add: (c) => cl.add(c), remove: (c) => cl.delete(c), contains: (c) => cl.has(c) };
    this.hidden = false; this.textContent = '';
  }
  setAttribute(n, v) { this.attributes.set(n, String(v)); }
  getAttribute(n) { return this.attributes.has(n) ? this.attributes.get(n) : null; }
  hasAttribute(n) { return this.attributes.has(n); }
  removeAttribute(n) { this.attributes.delete(n); }
  addEventListener(t, fn) { (this.listeners.get(t) || this.listeners.set(t, []).get(t)).push(fn); }
  dispatch(t, ev) { for (const fn of this.listeners.get(t) || []) fn(ev); }
  appendChild(f) { this.children.push(f); return f; }
  closest() { return this._field || this; }
  remove() { this.removed = true; }
  focus() {}
}
function montar(campo) {
  const form = new El('form', 'contato');
  form.status = new El('p', 'status'); form.fallback = new El('div', 'fb');
  campo._field = new El('div', '');
  form.querySelector = (s) => (s === '.form-status' ? form.status : s === '.form-fallback' ? form.fallback : null);
  form.querySelectorAll = () => [campo];
  const ouvintes = new Map();
  const documentStub = {
    getElementById: (id) => (id === 'contato' ? form : null),
    createElement: (tag) => new El(tag),
    createTextNode: (texto) => ({ textContent: texto }),
    addEventListener: (t, fn) => { (ouvintes.get(t) || ouvintes.set(t, []).get(t)).push(fn); },
  };
  const sandbox = { document: documentStub, console };
  vm.createContext(sandbox);
  vm.runInContext(formsJs, sandbox);
  for (const fn of ouvintes.get('DOMContentLoaded') || []) fn();
  return form;
}
function submeter(form) {
  let bloqueado = false;
  form.dispatch('submit', { preventDefault: () => { bloqueado = true; } });
  return bloqueado;
}
function campoDe(tipo, valor, files) {
  const el = new El('input', 'campo');
  el.type = tipo; el.files = files || [];
  el.value = tipo === 'file' && el.files.length ? 'C:\\fakepath\\' + el.files[0].name : valor;
  el.setAttribute('required', '');
  return el;
}

const ITER = Number(process.argv[2]) || 20000;
const MAX = 2 * 1024 * 1024;
let aceitos = 0;
for (let i = 0; i < ITER; i++) {
  const tipo = escolher(['email', 'tel', 'text', 'file']);
  const valor = mutar(escolher(corpus));
  let campo;
  if (tipo === 'file') {
    const nome = mutar(escolher(['curriculo.pdf', 'x.exe', 'a.PDF', '.pdf']));
    const mime = escolher(['application/pdf', '', 'text/html', 'application/zip', mutar('application/pdf')]);
    const size = Math.floor(aleatorio() * MAX * 1.5);
    campo = campoDe('file', '', [{ name: nome, type: mime, size }]);
    const bloqueado = submeter(montar(campo));
    if (!bloqueado) {
      aceitos++;
      if (!/\.pdf$/i.test(nome) || !(mime === '' || mime === 'application/pdf') || size > MAX) {
        console.error(`FALHA it=${i} arquivo aceito indevido: nome=${JSON.stringify(nome)} mime=${JSON.stringify(mime)} size=${size}`);
        process.exit(1);
      }
    }
  } else {
    campo = campoDe(tipo, valor);
    const bloqueado = submeter(montar(campo));
    // Remove as mensagens fixas conhecidas (ex.: o exemplo
    // "nome@exemplo.com") antes de procurar eco do payload.
    const erro = campo._field.children.map((c) => c.textContent).join(' ')
      .replace('Informe um e-mail válido, como nome@exemplo.com.', '');
    if (valor.trim().length >= 8 && erro.includes(valor.trim())) {
      console.error(`FALHA it=${i} erro ecoa payload: ${JSON.stringify(valor)}`);
      process.exit(1);
    }
    if (!bloqueado) {
      aceitos++;
      const v = valor.trim();
      if (tipo === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
        console.error(`FALHA it=${i} e-mail aceito indevido: ${JSON.stringify(valor)}`);
        process.exit(1);
      }
      if (tipo === 'tel' && valor.replace(/\D/g, '').length < 8) {
        console.error(`FALHA it=${i} telefone aceito indevido: ${JSON.stringify(valor)}`);
        process.exit(1);
      }
      if (tipo === 'text' && v === '') {
        console.error(`FALHA it=${i} texto obrigatório vazio aceito`);
        process.exit(1);
      }
    }
  }
}
console.log(`fuzz-forms OK: ${ITER} iterações (semente 20261214), ${aceitos} aceitos, 0 crash/aceite indevido.`);
