/* ==========================================================================
   L'Afaiat — scripts do site
   - Menu mobile (hambúrguer)
   - Ícones Lucide (data-lucide) — carregados com defer; a troca por SVG
     acontece no DOMContentLoaded, depois que o script chega.
   - Rolagem suave: SOMENTE para âncoras internas cujo alvo existe na página.
     Links de navegação entre páginas e botões nunca são interceptados.
   ========================================================================== */
(function () {
  'use strict';

  /* --- Ícones Lucide --- */
  document.addEventListener('DOMContentLoaded', function () {
    if (window.lucide) lucide.createIcons();
  });

  /* --- Menu mobile --- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('primary-nav');

  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });

    // Fecha o menu ao tocar em um link (mobile)
    nav.addEventListener('click', function (event) {
      if (event.target.closest('a')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
      }
    });

    // Fecha o menu com Escape e devolve o foco ao botão (teclado)
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        nav.classList.remove('is-open');
        toggle.setAttribute('aria-expanded', 'false');
        toggle.setAttribute('aria-label', 'Abrir menu');
        toggle.focus();
      }
    });
  }

  /* --- Rolagem suave apenas para alvos existentes --- */
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a[href^="#"]');
    if (!link) return;

    var hash = link.getAttribute('href');
    if (!hash || hash.length < 2) return; // href="#" não leva a lugar nenhum

    var target = document.querySelector(hash);
    if (!target) return; // alvo não existe: não faz nada (e não lança erro)

    event.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    if (typeof target.focus === 'function') {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
  });
})();
