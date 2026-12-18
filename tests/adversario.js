/* ============================================================
   Teste adversário — site-lafaiat (Node puro, sem dependências)
   A21, baseline v2.3. O adversário aqui é quem preenche os
   formulários (contato e candidatura) com dados hostis: e-mails
   malformados, telefones inválidos, currículos com dupla extensão,
   tipo MIME mentiroso, arquivo gigante e payloads XSS nos campos
   de texto. O forms.js roda de verdade num stub mínimo de DOM
   (módulo `vm`); o teste prova o que o submit permite e o que
   ele bloqueia — e que nenhum dado do usuário vira HTML.

   Uso: node tests/adversario.js (job `test` do ci.yml)
   ============================================================ */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RAIZ = path.resolve(__dirname, '..');
const formsJs = fs.readFileSync(path.join(RAIZ, 'assets/js/forms.js'), 'utf8');

/* ---------- Stub mínimo de DOM ---------- */
class El {
    constructor(tag, id) {
        this.tagName = (tag || 'div').toUpperCase();
        this.id = id || '';
        this.value = '';
        this.type = '';
        this.files = [];
        this.children = [];
        this.attributes = new Map();
        this.listeners = new Map();
        const classes = new Set();
        this.classList = {
            add: (c) => classes.add(c),
            remove: (c) => classes.delete(c),
            contains: (c) => classes.has(c),
            toggle: (c) => { if (classes.has(c)) { classes.delete(c); return false; } classes.add(c); return true; }
        };
        this.hidden = false;
        this.textContent = '';
        this.focused = false;
    }
    setAttribute(nome, valor) { this.attributes.set(nome, String(valor)); }
    getAttribute(nome) { return this.attributes.has(nome) ? this.attributes.get(nome) : null; }
    hasAttribute(nome) { return this.attributes.has(nome); }
    removeAttribute(nome) { this.attributes.delete(nome); }
    addEventListener(tipo, fn) {
        if (!this.listeners.has(tipo)) this.listeners.set(tipo, []);
        this.listeners.get(tipo).push(fn);
    }
    dispatch(tipo, evento) {
        for (const fn of this.listeners.get(tipo) || []) fn(evento);
    }
    appendChild(filho) { this.children.push(filho); return filho; }
    closest() { return this._field || this; }
    remove() { this.removed = true; }
    focus() { this.focused = true; }
}

class FormFalso extends El {
    constructor(id, campos) {
        super('form', id);
        this.campos = campos;
        this.status = new El('p', 'status');
        this.status.hidden = true;
        this.botao = new El('button', 'enviar');
        this.botao.disabled = false;
        this.fallback = new El('div', 'fallback');
        this.fallback.hidden = true;
        for (const c of campos) c._field = new El('div', '');
    }
    querySelector(seletor) {
        if (seletor === '.form-status') return this.status;
        if (seletor === '.form-fallback') return this.fallback;
        if (seletor.includes('button[type="submit"]')) return this.botao;
        return null;
    }
    querySelectorAll() { return this.campos; }
}

function campo({ id, type, value = '', required = false, files = [] }) {
    const el = new El('input', id);
    el.type = type;
    el.files = files;
    // Num navegador real, um <input type="file"> com arquivo tem
    // .value = "C:\fakepath\<nome>" — nunca vazio. Sem isto, o
    // validateField barraria o campo como "obrigatório vazio" antes
    // mesmo de chegar na checagem do arquivo.
    el.value = type === 'file' && files.length > 0
        ? 'C:\\fakepath\\' + files[0].name
        : value;
    if (required) el.setAttribute('required', '');
    return el;
}

function arquivo(nome, type, size) {
    return { name: nome, type, size };
}

/* Carrega o forms.js real num sandbox e dispara DOMContentLoaded. */
function montarFormulario(campos, id = 'contato') {
    const form = new FormFalso(id, campos);
    const elementos = new Map();
    elementos.set(id, form);
    const ouvintesDoc = new Map();
    const documentStub = {
        getElementById: (idBuscado) => elementos.get(idBuscado) || null,
        createElement: (tag) => new El(tag),
        createTextNode: (texto) => ({ textContent: texto }),
        addEventListener: (tipo, fn) => {
            if (!ouvintesDoc.has(tipo)) ouvintesDoc.set(tipo, []);
            ouvintesDoc.get(tipo).push(fn);
        }
    };
    const sandbox = { document: documentStub, console };
    vm.createContext(sandbox);
    vm.runInContext(formsJs, sandbox);
    for (const fn of ouvintesDoc.get('DOMContentLoaded') || []) fn();
    return form;
}

/* Dispara o submit e diz se ele foi bloqueado (preventDefault). */
function submeter(form) {
    let bloqueado = false;
    const evento = { preventDefault: () => { bloqueado = true; } };
    form.dispatch('submit', evento);
    return bloqueado;
}

/* ---------- Mini-framework ---------- */
const testes = [];
function teste(nome, fn) { testes.push({ nome, fn }); }
function afirmar(cond, msg) { if (!cond) throw new Error(msg || 'afirmação falhou'); }

/* ============================================================
   E-mail e telefone
   ============================================================ */

teste('e-mail: válidos passam', () => {
    for (const email of ['nome@exemplo.com', 'a.b+tag@sub.dominio.com.br', 'x@y.io']) {
        const form = montarFormulario([
            campo({ id: 'email', type: 'email', value: email, required: true })
        ]);
        afirmar(!submeter(form), `e-mail válido bloqueado: ${email}`);
    }
});

teste('e-mail: inválidos bloqueiam o submit', () => {
    for (const email of ['sem-arroba', 'a@b', 'a@b.c', 'a b@c.com', '@x.com',
                         'a@@b.com', 'a@', '']) {
        const form = montarFormulario([
            campo({ id: 'email', type: 'email', value: email, required: true })
        ]);
        afirmar(submeter(form), `e-mail inválido passou: ${JSON.stringify(email)}`);
        afirmar(form.campos[0].getAttribute('aria-invalid') === 'true', 'campo inválido sem aria-invalid');
    }
});

teste('e-mail: "a@b..com" passa no regex do cliente (documentado)', () => {
    // O regex aceita ".." no domínio: a validação do cliente é UX,
    // não segurança — o FormSubmit e o destinatário veem o valor
    // original. Registrado como limitação conhecida, não como falha.
    const form = montarFormulario([
        campo({ id: 'email', type: 'email', value: 'a@b..com', required: true })
    ]);
    afirmar(!submeter(form), 'a@b..com deveria passar no regex atual (comportamento documentado)');
});

teste('telefone: menos de 8 dígitos bloqueia; 8+ passa', () => {
    for (const tel of ['1234567', 'abc', '(31) 999', '']) {
        const form = montarFormulario([
            campo({ id: 'telefone', type: 'tel', value: tel, required: true })
        ]);
        afirmar(submeter(form), `telefone inválido passou: ${JSON.stringify(tel)}`);
    }
    for (const tel of ['31999999999', '(31) 99999-9999', '+55 31 99999-9999', '3133334444']) {
        const form = montarFormulario([
            campo({ id: 'telefone', type: 'tel', value: tel, required: true })
        ]);
        afirmar(!submeter(form), `telefone válido bloqueado: ${tel}`);
    }
});

teste('obrigatório vazio bloqueia o submit e foca o primeiro inválido', () => {
    const nome = campo({ id: 'nome', type: 'text', value: '  ', required: true });
    const email = campo({ id: 'email', type: 'email', value: 'a@b.com', required: true });
    const form = montarFormulario([nome, email]);
    afirmar(submeter(form), 'campo obrigatório vazio não bloqueou');
    afirmar(nome.focused, 'o primeiro campo inválido não recebeu foco');
    afirmar(form.status.textContent.includes('Confira os campos'), 'status de erro não apareceu');
});

/* ============================================================
   Currículo: extensão, MIME e tamanho
   ============================================================ */

teste('currículo: PDF válido (1 MB) passa', () => {
    const form = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true,
               files: [arquivo('curriculo.pdf', 'application/pdf', 1024 * 1024)] })
    ], 'candidatura');
    afirmar(!submeter(form), 'PDF válido bloqueado');
});

teste('currículo: extensões hostis bloqueiam', () => {
    for (const nome of ['curriculo.exe', 'curriculo.pdf.exe', 'curriculo.pdf ',
                        'curriculo.PDF.exe', 'curriculo.doc', 'curriculo.pdf.zip',
                        'curriculo', '.exe']) {
        const form = montarFormulario([
            campo({ id: 'curriculo', type: 'file', required: true,
                   files: [arquivo(nome, 'application/pdf', 1000)] })
        ], 'candidatura');
        afirmar(submeter(form), `arquivo hostil passou: ${JSON.stringify(nome)}`);
    }
});

teste('currículo: PDF com maiúsculas (.PDF) passa; sem extensão do SO passa pelo tipo vazio', () => {
    const form = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true,
               files: [arquivo('CURRICULO.PDF', 'application/pdf', 1000)] })
        ], 'candidatura');
    afirmar(!submeter(form), '.PDF maiúsculo deveria passar (regex case-insensitive)');
});

teste('currículo: MIME mentiroso bloqueia mesmo com nome .pdf', () => {
    for (const tipo of ['application/x-msdownload', 'application/octet-stream',
                        'text/html', 'application/zip']) {
        const form = montarFormulario([
            campo({ id: 'curriculo', type: 'file', required: true,
                   files: [arquivo('curriculo.pdf', tipo, 1000)] })
        ], 'candidatura');
        afirmar(submeter(form), `MIME ${tipo} com nome .pdf passou`);
    }
});

teste('currículo: tipo vazio (navegador sem MIME) passa — documentado', () => {
    // Alguns navegadores/SO não informam o MIME; o código aceita
    // type === '' de propósito. A extensão continua sendo exigida.
    const form = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true,
               files: [arquivo('curriculo.pdf', '', 1000)] })
        ], 'candidatura');
    afirmar(!submeter(form), 'PDF com MIME vazio deveria passar (comportamento documentado)');
});

teste('currículo: acima de 2 MB bloqueia; exatamente 2 MB passa', () => {
    const grande = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true,
               files: [arquivo('curriculo.pdf', 'application/pdf', 2 * 1024 * 1024 + 1)] })
        ], 'candidatura');
    afirmar(submeter(grande), 'arquivo de 2 MB + 1 byte passou');
    const exato = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true,
               files: [arquivo('curriculo.pdf', 'application/pdf', 2 * 1024 * 1024)] })
        ], 'candidatura');
    afirmar(!submeter(exato), 'arquivo de exatamente 2 MB deveria passar');
});

teste('currículo: obrigatório sem anexo bloqueia', () => {
    const form = montarFormulario([
        campo({ id: 'curriculo', type: 'file', required: true, files: [] })
        ], 'candidatura');
    afirmar(submeter(form), 'currículo obrigatório ausente não bloqueou');
});

/* ============================================================
   XSS nos campos de texto: nada vira HTML (textContent only)
   ============================================================ */

teste('texto hostil: payload XSS nos campos passa pelo submit sem virar HTML', () => {
    const form = montarFormulario([
        campo({ id: 'nome', type: 'text', value: '<script>alert(1)</script>', required: true }),
        campo({ id: 'email', type: 'email', value: 'a@b.com', required: true }),
        campo({ id: 'mensagem', type: 'text', value: '<img src=x onerror=alert(2)>', required: true })
    ]);
    // O texto vai para o FormSubmit via POST nativo; o forms.js só o
    // exibe via textContent (mensagens de erro) — nunca via innerHTML.
    afirmar(!submeter(form), 'formulário com texto hostil não deveria ser bloqueado pelo validador');
    afirmar(!form.status.textContent.includes('<script>'), 'status contém marcação');
});

teste('estático: forms.js não usa innerHTML, eval nem document.write', () => {
    afirmar(!/innerHTML/.test(formsJs), 'forms.js usa innerHTML');
    afirmar(!/\beval\s*\(/.test(formsJs), 'forms.js usa eval');
    afirmar(!/document\.write/.test(formsJs), 'forms.js usa document.write');
    afirmar(!/outerHTML/.test(formsJs), 'forms.js usa outerHTML');
});

teste('estático: nenhum JS do site usa innerHTML/eval/document.write', () => {
    const dir = path.join(RAIZ, 'assets/js');
    for (const nome of fs.readdirSync(dir)) {
        if (!nome.endsWith('.js')) continue;
        const codigo = fs.readFileSync(path.join(dir, nome), 'utf8');
        afirmar(!/innerHTML/.test(codigo), `${nome} usa innerHTML`);
        afirmar(!/\beval\s*\(/.test(codigo), `${nome} usa eval`);
        afirmar(!/document\.write/.test(codigo), `${nome} usa document.write`);
    }
});

/* ============================================================
   CSP + destino do form: o POST só pode ir para o FormSubmit
   ============================================================ */

teste('estático: CSP com form-action https://formsubmit.co nas páginas com formulário', () => {
    for (const pagina of ['index.html', 'contato/index.html', 'trabalhe-conosco/index.html']) {
        const conteudo = fs.readFileSync(path.join(RAIZ, pagina), 'utf8');
        afirmar(/form-action https:\/\/formsubmit\.co/.test(conteudo), `${pagina} sem form-action para o FormSubmit na CSP`);
        afirmar(/object-src 'none'/.test(conteudo), `${pagina} sem object-src 'none' na CSP`);
        afirmar(/base-uri 'self'/.test(conteudo), `${pagina} sem base-uri 'self' na CSP`);
    }
});

teste('estático: os formulários apontam para o FormSubmit via HTTPS', () => {
    for (const pagina of ['contato/index.html', 'trabalhe-conosco/index.html']) {
        const conteudo = fs.readFileSync(path.join(RAIZ, pagina), 'utf8');
        const actions = [...conteudo.matchAll(/<form[^>]*action="([^"]+)"/g)].map((m) => m[1]);
        afirmar(actions.length > 0, `${pagina} sem form com action`);
        for (const action of actions) {
            afirmar(action === 'https://formsubmit.co/contato@lafaiat.com', `${pagina}: action inesperado: ${action}`);
        }
    }
});

teste('estado carregando: envio válido trava o botão e anuncia Enviando', () => {
    const form = montarFormulario([
        campo({ id: 'nome', type: 'text', value: 'Ana', required: true }),
        campo({ id: 'email', type: 'email', value: 'a@b.com', required: true })
    ]);
    afirmar(!submeter(form), 'envio válido bloqueado');
    afirmar(form.botao.disabled === true, 'botão não foi desabilitado no carregando');
    afirmar(form.getAttribute('aria-busy') === 'true', 'form sem aria-busy no carregando');
    afirmar(form.status.classList.contains('carregando'), 'status sem classe carregando');
    afirmar(form.status.hidden === false, 'status carregando escondido');
});

/* ---------- Execução ---------- */
let passaram = 0;
const falhas = [];
for (const { nome, fn } of testes) {
    try {
        fn();
        passaram += 1;
        console.log(`PASS  ${nome}`);
    } catch (erro) {
        falhas.push({ nome, erro });
        console.log(`FAIL  ${nome}\n      ${erro.message}`);
    }
}
console.log(`\n${passaram}/${testes.length} testes passaram.`);
if (falhas.length > 0) {
    console.log(`${falhas.length} falha(s).`);
    process.exit(1);
}
