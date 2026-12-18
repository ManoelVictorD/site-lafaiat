# Design — L'Afaiat (direção de arte e evidência)

## Direção de arte (identidade própria)

Confecção private label de moda feminina em Jundiaí-SP: **alfaiataria
editorial** — fotografia de desfile em preto e branco como cena,
preto de desfile + marfim de ateliê, **fio caramelo** (tons terrosos
da coleção de outono do blog) como acento único, Poppins
auto-hospedada com kicker espaçado e régua fina. Navegação clássica
de site institucional (cabeçalho sobre a foto, cards de entrada,
caixa de conteúdo clara nas páginas internas) — o propósito é
vitrine e contato, não aplicativo. Tokens em
`assets/css/tokens.css`; nenhum valor de outra marca: a paleta da
consultoria que vivia nos tokens (sem uso no site) foi removida em
18/12/2026.

Contrastes medidos: acento caramelo `#8a4b2a` sobre branco 6,7:1;
acento claro `#d9a066` sobre preto 8,0:1; texto secundário
`#4d4d4d` sobre branco 8,5:1 (WCAG AA em todos).

## Referência → decisão → evidência (matriz de cobertura)

| Referência estudada | Decisão aplicada | Evidência |
|---|---|---|
| Editorial de moda (kicker espaçado + régua + foto P&B) | Kicker "CONHEÇA A" com fio caramelo, título display, cards marfim com fio superior | Baselines `tests/visual/baselines/home-{desktop,tablet,mobile}-*.png` olhadas em 18/12/2026 |
| WCAG 2.2 AA (foco visível, alvo, contraste, landmarks) | Foco 3px, skip-link, `role="region"` nos intros, axe no gate | axe 0 violações (todos os impactos) em home/portfólio/contato × 3 viewports |
| Estados de UI (carregando/vazio/erro com recuperação) | Busca de marcas com estado vazio + limpar; formulário com erro por campo e carregando com `aria-busy` | `scripts/visual-check.mjs` exerce os três estados em desktop e mobile; testes de unidade cobrem os três |
| Sem dependência externa desnecessária | Ícones de marca via Lucide auto-hospedado; Font Awesome CDN removido; CSP `style-src/font-src 'self'` | Console silencioso no gate visual e no job de console do CI |
| Caminhos relativos para Pages em subcaminho | Todos os `href/src/srcset` e `url()` relativos | Gate visual serve em `/site-lafaiat/`; docs/DOMINIO.md |

Matriz de cobertura do estudo: cada referência acima está
contemplada na decisão e na evidência; item novo de estudo entra
nesta tabela na mesma passada em que for aplicado (inserido agora:
estados de UI e busca do portfólio, 18/12/2026).

## QA visual (3 viewports)

Gate executável: `npm run visual-check` — desktop 1440×900, tablet
768×1024, mobile 390×844; screenshot da home comparada às baselines
versionadas (pixelmatch, tolerância 1%), axe, overflow horizontal
zero, console silencioso e estados exercidos. Atualizar baseline só
com revisão visual registrada aqui: baselines criadas e olhadas em
18/12/2026 (desktop, tablet e mobile sem sobreposição, corte ou
overflow; menu mobile e cards íntegros).
