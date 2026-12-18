/* ==========================================================================
   L'Afaiat — scripts do site
   - Menu mobile (hambúrguer)
   - Ícones Lucide (data-lucide) — carregados com defer; a troca por SVG
     acontece no DOMContentLoaded, depois que o script chega.
   - Rolagem suave: SOMENTE para âncoras internas cujo alvo existe na página.
     Links de navegação entre páginas e botões nunca são interceptados.
   - Busca de marcas do portfólio (18/12/2026): filtra os cards pelo nome,
     com contagem anunciada (aria-live) e estado vazio com próxima ação
     (limpar a busca). Sem JS, todos os cards ficam visíveis.
   Tipos conferidos por `npm run typecheck` (tsc --noEmit, checkJs).
   ========================================================================== */
(function () {
  'use strict';

  /* --- Ícones Lucide --- */
  document.addEventListener('DOMContentLoaded', function () {
    var w = /** @type {any} */ (window);
    if (w.lucide) w.lucide.createIcons();
  });

  /* --- Menu mobile --- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  if (toggle && nav) {
    var botaoMenu = toggle;
    var navegacao = nav;
    botaoMenu.addEventListener('click', function () {
      var open = navegacao.classList.toggle('is-open');
      botaoMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
      botaoMenu.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });

    // Fecha o menu ao tocar em um link (mobile)
    navegacao.addEventListener('click', function (event) {
      var alvo = /** @type {Element | null} */ (event.target);
      if (alvo && alvo.closest('a')) {
        navegacao.classList.remove('is-open');
        botaoMenu.setAttribute('aria-expanded', 'false');
        botaoMenu.setAttribute('aria-label', 'Abrir menu');
      }
    });

    // Fecha o menu com Escape e devolve o foco ao botão (teclado)
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && navegacao.classList.contains('is-open')) {
        navegacao.classList.remove('is-open');
        botaoMenu.setAttribute('aria-expanded', 'false');
        botaoMenu.setAttribute('aria-label', 'Abrir menu');
        if (botaoMenu instanceof HTMLElement) botaoMenu.focus();
      }
    });
  }

  /* --- Rolagem suave apenas para alvos existentes --- */
  document.addEventListener('click', function (event) {
    var alvo = /** @type {Element | null} */ (event.target);
    var link = alvo ? alvo.closest('a[href^="#"]') : null;
    if (!link) return;

    var hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return; // href="#" não leva a lugar nenhum

    var target = document.querySelector(hash);
    if (!target) return; // alvo não existe: não faz nada (e não lança erro)

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    target.setAttribute('tabindex', '-1');
    if (target instanceof HTMLElement) target.focus({ preventScroll: true });
  });

  /* --- Busca de marcas do portfólio --- */
  /**
   * Normaliza para busca: minúsculas, sem acentos, espaços aparados.
   * @param {string} texto
   * @returns {string}
   */
  function normalizar(texto) {
    return texto
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  /**
   * Liga a busca aos cards do portfólio. Estado vazio (nenhuma marca)
   * aparece com a próxima ação (limpar); a contagem é anunciada.
   * @param {Document} doc
   * @returns {boolean} true se a busca foi ligada nesta página
   */
  function initBuscaPortfolio(doc) {
    var campo = /** @type {HTMLInputElement | null} */ (doc.getElementById('busca-marca'));
    var grade = doc.querySelector('.portfolio-grid');
    if (!campo || !grade) return false;
    var campoBusca = campo;
    var cards = Array.prototype.slice.call(grade.querySelectorAll('figure'));
    var vazio = doc.getElementById('portfolio-vazio');
    var contagem = doc.getElementById('portfolio-contagem');
    var limpar = doc.getElementById('portfolio-limpar');

    function aplicar() {
      var termo = normalizar(campoBusca.value);
      var visiveis = 0;
      cards.forEach(function (card) {
        var legenda = card.querySelector('figcaption');
        var nome = normalizar(legenda ? legenda.textContent || '' : '');
        var mostra = termo === '' || nome.indexOf(termo) !== -1;
        card.hidden = !mostra;
        if (mostra) visiveis += 1;
      });
      if (vazio) vazio.hidden = visiveis !== 0;
      if (contagem) {
        contagem.textContent = visiveis === 1
          ? '1 marca encontrada.'
          : visiveis + ' marcas encontradas.';
      }
      return visiveis;
    }

    campoBusca.addEventListener('input', aplicar);
    if (limpar) {
      limpar.addEventListener('click', function () {
        campoBusca.value = '';
        aplicar();
        campoBusca.focus();
      });
    }
    aplicar();
    return true;
  }

  document.addEventListener('DOMContentLoaded', function () {
    initBuscaPortfolio(document);
  });

  /* Exporta as funções puras para testes em Node (vitest/jsdom).
     No navegador, `module` não existe e nada disso roda. */
  var mod = /** @type {any} */ (typeof module !== 'undefined' ? module : null);
  if (mod && mod.exports) {
    mod.exports = { normalizar: normalizar, initBuscaPortfolio: initBuscaPortfolio };
  }
})();
