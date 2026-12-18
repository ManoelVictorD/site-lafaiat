// Testes de unidade/comportamento do JS próprio (vitest + jsdom).
// Estados de UI cobertos: carregando (envio), vazio (busca sem
// resultado), erro (validação) — além de menu, rolagem e analytics.
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

async function carregar(rel) {
  vi.resetModules();
  await import(rel);
  document.dispatchEvent(new Event('DOMContentLoaded'));
}

function montarPagina() {
  document.body.innerHTML = `
    <button class="nav-toggle" aria-expanded="false" aria-label="Abrir menu"></button>
    <nav id="primary-nav"><ul><li><a href="sobre-nos/">Sobre</a></li></ul></nav>
    <a href="#content">Pular</a><a href="#">Vazio</a><a href="#inexistente">Quebrado</a>
    <main id="content">conteúdo</main>`;
}

describe('main.js — menu e rolagem', () => {
  beforeEach(() => { montarPagina(); });

  it('menu mobile abre, fecha no link e fecha com Escape devolvendo foco', async () => {
    await carregar('../../assets/js/main.js');
    const toggle = document.querySelector('.nav-toggle');
    const nav = document.getElementById('primary-nav');
    toggle.click();
    expect(nav.classList.contains('is-open')).toBe(true);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(toggle.getAttribute('aria-label')).toBe('Fechar menu');
    nav.querySelector('a').click();
    expect(nav.classList.contains('is-open')).toBe(false);
    toggle.click();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' }));
    expect(nav.classList.contains('is-open')).toBe(false);
    expect(document.activeElement).toBe(toggle);
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
  });

  it('rolagem suave só para âncora existente; href="#" e alvo ausente não quebram', async () => {
    await carregar('../../assets/js/main.js');
    const content = document.getElementById('content');
    content.scrollIntoView = vi.fn();
    document.querySelector('a[href="#content"]').click();
    expect(content.scrollIntoView).toHaveBeenCalled();
    expect(document.activeElement).toBe(content);
    document.querySelector('a[href="#"]').click();
    document.querySelector('a[href="#inexistente"]').click();
    document.body.click();
  });

  it('lucide presente é inicializado; ausente não quebra', async () => {
    window.lucide = { createIcons: vi.fn() };
    await carregar('../../assets/js/main.js');
    expect(window.lucide.createIcons).toHaveBeenCalled();
    delete window.lucide;
    await carregar('../../assets/js/main.js');
  });
});

describe('main.js — busca do portfólio (estado vazio)', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <input type="text" id="busca-marca">
      <p id="portfolio-contagem" aria-live="polite"></p>
      <div class="estado-vazio" id="portfolio-vazio" hidden>
        <h2>Nenhuma marca encontrada</h2>
        <button type="button" id="portfolio-limpar">Limpar busca</button>
      </div>
      <div class="portfolio-grid">
        <figure><figcaption>Carol Bassi</figcaption></figure>
        <figure><figcaption>Mabô</figcaption></figure>
        <figure><figcaption>Slou</figcaption></figure>
      </div>`;
  });

  it('filtra sem acento/caixa, conta, mostra vazio e limpa com próxima ação', async () => {
    await carregar('../../assets/js/main.js');
    const campo = document.getElementById('busca-marca');
    const figuras = [...document.querySelectorAll('.portfolio-grid figure')];
    expect(document.getElementById('portfolio-contagem').textContent).toContain('3 marcas');
    campo.value = 'mabo';
    campo.dispatchEvent(new Event('input'));
    expect(figuras.map((f) => f.hidden)).toEqual([true, false, true]);
    expect(document.getElementById('portfolio-contagem').textContent).toContain('1 marca encontrada');
    campo.value = 'zzz-inexistente';
    campo.dispatchEvent(new Event('input'));
    expect(document.getElementById('portfolio-vazio').hidden).toBe(false);
    expect(document.getElementById('portfolio-contagem').textContent).toContain('0 marcas');
    document.getElementById('portfolio-limpar').click();
    expect(campo.value).toBe('');
    expect(figuras.every((f) => !f.hidden)).toBe(true);
    expect(document.getElementById('portfolio-vazio').hidden).toBe(true);
    expect(document.activeElement).toBe(campo);
  });

  it('página sem busca não quebra', async () => {
    document.body.innerHTML = '<p>outra página</p>';
    await carregar('../../assets/js/main.js');
  });
});

function montarFormulario() {
  document.body.innerHTML = `
    <form id="contato" action="https://formsubmit.co/contato@lafaiat.com" method="POST">
      <p class="form-status" hidden></p>
      <div class="field"><label for="nome">Nome</label>
        <input type="text" id="nome" required></div>
      <div class="field"><label for="email">E-mail</label>
        <input type="email" id="email" required></div>
      <div class="field"><label for="telefone">Telefone</label>
        <input type="tel" id="telefone"></div>
      <p class="form-hint form-fallback" hidden>fallback</p>
      <div class="form-actions"><button class="btn" type="submit">Enviar</button></div>
    </form>
    <form id="candidatura" action="https://formsubmit.co/contato@lafaiat.com" method="POST">
      <p class="form-status" hidden></p>
      <div class="field"><label for="curriculo">Currículo</label>
        <input type="file" id="curriculo" required></div>
      <div class="form-actions"><button class="btn" type="submit">Enviar candidatura</button></div>
    </form>`;
}

function submeter(form) {
  const evento = new Event('submit', { cancelable: true });
  form.dispatchEvent(evento);
  return evento.defaultPrevented;
}

describe('forms.js — estados erro e carregando', () => {
  beforeEach(() => { montarFormulario(); });

  it('erro: obrigatório vazio bloqueia, marca campo, foca e anuncia', async () => {
    await carregar('../../assets/js/forms.js');
    const form = document.getElementById('contato');
    expect(submeter(form)).toBe(true);
    const nome = document.getElementById('nome');
    expect(nome.getAttribute('aria-invalid')).toBe('true');
    expect(document.getElementById('nome-error').textContent).toContain('obrigatório');
    expect(document.activeElement).toBe(nome);
    const status = form.querySelector('.form-status');
    expect(status.classList.contains('error')).toBe(true);
    expect(status.hidden).toBe(false);
    nome.value = 'Ana';
    nome.dispatchEvent(new Event('input'));
    expect(nome.getAttribute('aria-invalid')).toBeNull();
    expect(document.getElementById('nome-error')).toBeNull();
  });

  it('erro: e-mail e telefone inválidos; válidos passam', async () => {
    await carregar('../../assets/js/forms.js');
    const form = document.getElementById('contato');
    document.getElementById('nome').value = 'Ana';
    const email = document.getElementById('email');
    email.value = 'sem-arroba';
    expect(submeter(form)).toBe(true);
    expect(document.getElementById('email-error').textContent).toContain('e-mail válido');
    email.value = 'ana@exemplo.com';
    const tel = document.getElementById('telefone');
    tel.value = '123';
    expect(submeter(form)).toBe(true);
    expect(document.getElementById('telefone-error').textContent).toContain('telefone válido');
    tel.value = '(11) 4607-5155';
    expect(submeter(form)).toBe(false);
  });

  it('carregando: envio válido trava botão, aria-busy e status Enviando', async () => {
    await carregar('../../assets/js/forms.js');
    const form = document.getElementById('contato');
    document.getElementById('nome').value = 'Ana';
    document.getElementById('email').value = 'ana@exemplo.com';
    expect(submeter(form)).toBe(false);
    expect(form.getAttribute('aria-busy')).toBe('true');
    const botao = form.querySelector('button[type="submit"]');
    expect(botao.disabled).toBe(true);
    const status = form.querySelector('.form-status');
    expect(status.classList.contains('carregando')).toBe(true);
    expect(status.textContent).toContain('Enviando');
    expect(status.querySelector('.spinner')).not.toBeNull();
    expect(form.querySelector('.form-fallback').hidden).toBe(false);
  });

  it('currículo: sem anexo, extensão errada, MIME errado, grande demais e PDF válido', async () => {
    await carregar('../../assets/js/forms.js');
    const form = document.getElementById('candidatura');
    const input = document.getElementById('curriculo');
    const definir = (arquivo) => {
      Object.defineProperty(input, 'files', { value: arquivo ? [arquivo] : [], configurable: true });
      Object.defineProperty(input, 'value', { value: arquivo ? 'C:\\fakepath\\' + arquivo.name : '', configurable: true });
    };
    definir(null);
    expect(submeter(form)).toBe(true);
    expect(document.getElementById('curriculo-error').textContent).toContain('Anexe');
    definir({ name: 'cv.exe', type: 'application/pdf', size: 10 });
    expect(submeter(form)).toBe(true);
    definir({ name: 'cv.pdf', type: 'text/html', size: 10 });
    expect(submeter(form)).toBe(true);
    definir({ name: 'cv.pdf', type: 'application/pdf', size: 2 * 1024 * 1024 + 1 });
    expect(submeter(form)).toBe(true);
    expect(document.getElementById('curriculo-error').textContent).toContain('2 MB');
    definir({ name: 'cv.PDF', type: '', size: 1024 });
    expect(submeter(form)).toBe(false);
  });
});

describe('analytics.js — desligado por padrão, config validada', () => {
  it('config padrão não injeta nada', () => {
    delete require.cache[require.resolve('../../assets/js/analytics.js')];
    const analytics = require('../../assets/js/analytics.js');
    expect(analytics.CONFIG.enabled).toBe(false);
    expect(document.head.querySelector('script[data-domain]')).toBeNull();
  });

  it('isValidConfig/scriptAttributes/init cobrem provedor e rejeições', () => {
    const analytics = require('../../assets/js/analytics.js');
    const ok = { enabled: true, provider: 'plausible', scriptUrl: 'https://analytics.exemplo.com/js/script.js', siteId: 'exemplo.com' };
    expect(analytics.isValidConfig(ok)).toBe(true);
    expect(analytics.scriptAttributes(ok)).toEqual({ src: ok.scriptUrl, 'data-domain': 'exemplo.com' });
    const umami = { ...ok, provider: 'umami', siteId: 'uuid-123' };
    expect(analytics.scriptAttributes(umami)['data-website-id']).toBe('uuid-123');
    for (const ruim of [null, {}, { ...ok, enabled: false }, { ...ok, provider: 'ga' },
      { ...ok, scriptUrl: 'http://x.com/a.js' }, { ...ok, scriptUrl: 'https://' },
      { ...ok, siteId: '  ' }, { ...ok, siteId: 'a b' }, { ...ok, siteId: "a'b" },
      { ...ok, scriptUrl: 42 }, { ...ok, siteId: 42 }]) {
      expect(analytics.isValidConfig(ruim)).toBe(false);
      expect(analytics.scriptAttributes(ruim)).toBeNull();
    }
    expect(analytics.init(document, ok)).toBe(true);
    const injetado = document.head.querySelector('script[data-domain="exemplo.com"]');
    expect(injetado).not.toBeNull();
    injetado.remove();
    expect(analytics.init(document, { ...ok, enabled: false })).toBe(false);
    expect(analytics.init(null, ok)).toBe(false);
  });
});

describe('frame-buster.js', () => {
  it('fora de frame não faz nada e não lança', async () => {
    await carregar('../../assets/js/frame-buster.js');
    expect(window.top).toBe(window.self);
  });
});

describe('ramos defensivos (branches)', () => {
  it('main sem toggle/nav e busca sem contagem/vazio/limpar não quebra', async () => {
    document.body.innerHTML = `
      <input type="text" id="busca-marca">
      <div class="portfolio-grid"><figure><figcaption>Slou</figcaption></figure></div>`;
    await carregar('../../assets/js/main.js');
    const campo = document.getElementById('busca-marca');
    campo.value = 'nada';
    campo.dispatchEvent(new Event('input'));
    expect(document.querySelector('figure').hidden).toBe(true);
  });

  it('forms sem status/fallback/botão e campo sem .field não quebra', async () => {
    document.body.innerHTML = `
      <form id="contato"><input type="text" id="nome" required></form>`;
    await carregar('../../assets/js/forms.js');
    const form = document.getElementById('contato');
    expect(submeter(form)).toBe(true);
    document.getElementById('nome').value = 'Ana';
    expect(submeter(form)).toBe(false);
    expect(form.getAttribute('aria-busy')).toBe('true');
  });

  it('analytics init com documento sem head usa getElementsByTagName', () => {
    const analytics = require('../../assets/js/analytics.js');
    const ok = { enabled: true, provider: 'umami', scriptUrl: 'https://a.exemplo.com/s.js', siteId: 'id-1' };
    const filhos = [];
    const docFalso = {
      head: null,
      getElementsByTagName: () => [{ appendChild: (s) => filhos.push(s) }],
      createElement: () => ({ attrs: {}, setAttribute(k, v) { this.attrs[k] = v; } }),
    };
    expect(analytics.init(docFalso, ok)).toBe(true);
    expect(filhos[0].attrs['data-website-id']).toBe('id-1');
    expect(analytics.init({ head: null, getElementsByTagName: () => [] }, ok)).toBe(false);
    expect(analytics.init({}, ok)).toBe(false);
  });
});
