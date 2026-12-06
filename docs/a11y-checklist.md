# Checklist de acessibilidade — site-lafaiat

Verificação dos itens que NÃO exigem navegador real, feita em
2026-12-06 (P3 do arsenal), com base no
[checklist do a11yproject](https://www.a11yproject.com/checklist/).
O que exige navegador real está marcado como **PENDENTE** no fim —
nada aqui foi marcado como feito sem verificação.

## Conteúdo

- [x] `lang="pt-BR"` no `<html>` das 13 páginas HTML (7 principais
      + 6 de redirecionamento).
- [x] Um único `<h1>` por página principal (7/7) e hierarquia sem
      saltos: `h1 → h2 → h3` (ex.: sobre-nos: `h1`, 4× `h2`, 4× `h3`;
      obrigado: `h1`, `h2`). As 6 páginas de redirecionamento não
      têm títulos — são só um link "clique aqui", correto para elas.
- [x] Todas as imagens têm `alt` (contagem de `alt=` igual à de
      `<img>` em cada página: index 2/2, blog 5/5, contato 2/2,
      portfolio 20/20, sobre-nos 7/7, trabalhe-conosco 2/2,
      obrigado 2/2). Ícones decorativos (Font Awesome / Lucide) com
      `aria-hidden="true"`.
- [x] Todos os links são reconhecíveis: têm texto visível ou
      `aria-label` (23 links com `aria-label`, todos os de ícone;
      nenhum `<a>` só com ícone sem nome acessível). Nenhum link
      `javascript:`.
- [x] Todos os `target="_blank"` (17) têm `rel="noopener"`.
- [x] Skip link "Pular para o conteúdo" → `#content` nas 7 páginas
      principais, com o alvo `id="content"` presente em todas.
- [x] Formulários com `<label for>` em todos os campos, erros com
      `aria-invalid` + `aria-describedby` e status com `role="alert"`
      (`assets/js/forms.js`).

## PENDENTE — exige navegador real (sem Chrome/Firefox nesta VM)

- [ ] Passeio só por teclado no navegador (ordem de tabulação
      visual, skip link na prática, foco visível).
- [ ] Zoom de 200% e reflow em 320px (sem rolagem horizontal).
- [ ] Leitor de tela (NVDA/VoiceOver) nos formulários e no menu.
- [ ] Lighthouse de acessibilidade no site no ar (o job de
      Lighthouse do CI roda em `localhost`; o score no ar depende
      do deploy do Pages).

Re-verificar estes itens quando houver um navegador real disponível.
