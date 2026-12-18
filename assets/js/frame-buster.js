/* L'Afaiat — frame-buster (A7/A39, auditoria 14/12/2026).
   O GitHub Pages não permite header CSP, então a proteção contra
   framing (clickjacking) é este script 'self' no <head> das páginas —
   NUNCA a diretiva frame-ancestors na meta CSP (o navegador a ignora
   e denuncia no console, quebrando o console silencioso A39).
   Silencioso por construção: nada é escrito no console. */
(function () {
  'use strict';
  try {
    var topo = window.top;
    if (topo && topo !== window.self) {
      topo.location.href = window.self.location.href;
    }
  } catch {
    try {
      window.self.location.replace(window.self.location.href);
    } catch {
      /* Sem saída segura: o conteúdo fica no frame, nada vaza. */
    }
  }
})();
