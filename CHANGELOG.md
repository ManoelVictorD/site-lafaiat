# CHANGELOG — site-lafaiat

## 2026-12-18 — Fechamento das 21 falhas da auditoria mecânica

- Site de volta ao ar em manoelvictord.github.io/site-lafaiat (HTTPS
  forçado): domínio próprio estacionado no registrador, CNAME
  removido com prova, caminhos relativos (docs/DOMINIO.md).
- Identidade própria nos tokens (preto/marfim/fio caramelo); paleta
  da consultoria removida; Font Awesome CDN removido (Lucide local).
- Busca de marcas no portfólio com estado vazio; formulário com
  estado carregando (aria-busy, botão travado) e erro em pt-BR
  (novalidate + validação própria).
- Piso executável: ESLint, typecheck checkJs, cobertura com
  threshold, mutação break 100%, axe + regressão visual nos 3
  viewports, budget de bytes; uptime/ZAP no endereço vivo.
- docs/DESIGN.md, docs/DOMINIO.md, docs/AUDITORIA-ESPECIALIZADA.md
  (AUD-01–09) e docs/ESPECIALISTAS.md (ESP-01–21).

## 2026-12-06 — P3 (configurações finais)

- CSP via meta tag no `index.html`.
- `security.txt` em `.well-known/security.txt`.
- Fallback do FormSubmit em `assets/js/forms.js` (aviso quando o envio falha).
- `docs/a11y-checklist.md` (checklist de acessibilidade).

## 2026-12-05 — P1 (por repo)

- Sitemap.xml (7 URLs), robots.txt e JSON-LD no `index.html`.
- Imagens WebP com `srcset`/`image-set` (32 arquivos `.webp`).
- Fontes auto-hospedadas (`assets/css/fonts.css`); sem Google Fonts externo.
- Seção "Na passarela" em `portfolio/index.html`.
- Formulários com FormSubmit; `aria-current` no nav; página `obrigado/`
  com `og:image` e `og:description`; `lang="pt-BR"`.
- Lucide (`assets/js/lucide.min.js` + `createIcons`); `tokens.css`
  compartilhado com o portfolio; `docs/analytics.md`.

## 2026-12-05 — P0 (fundação)

- CI (html-validate, lychee, Lighthouse, CodeQL, Gitleaks), Dependabot,
  `SECURITY.md`, `docs/architecture.md`, GitHub Pages habilitado.
