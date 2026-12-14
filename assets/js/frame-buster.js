/* L'Afaiat — frame-buster (A7/A39, auditoria 14/12/2026).
   O GitHub Pages não permite header CSP, então a proteção contra
   framing (clickjacking) é este script 'self' no <head> das páginas —
   NUNCA a diretiva frame-ancestors na meta CSP (o navegador a ignora
   e denuncia no console, quebrando o console silencioso A39).
   Silencioso por construção: nada é escrito no console. */
(function () {
  'use strict';
  try {
    if (window.top !== window.self) {
      window.top.location = window.self.location;
    }
  } catch (e) {
    try {
      window.self.location = window.self.location.href;
    } catch (e2) {
      /* Sem saída segura: o conteúdo fica no frame, nada vaza. */
    }
  }
})();
