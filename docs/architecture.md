# Arquitetura — L'Afaiat

Site institucional da **L'Afaiat**, confecção private label de moda
feminina (Jundiaí — SP), em https://manoelvictord.github.io/site-lafaiat/
(domínio próprio estacionado no registrador — ver `docs/DOMINIO.md`).

> Tudo abaixo descreve o que existe nos arquivos. Nada aqui é plano
> futuro: o que ainda não existe está em "Deliberadamente ausente".

## Visão geral

- **Site 100% estático**: HTML5 + CSS3 + JavaScript, sem build e sem
  dependências de servidor. `package.json` declara só o Lucide vendored
  e as devDependencies do piso de qualidade (não vão ao site).
- **95 arquivos** no repositório (contagem de arquivos após a P1,
  sem o `AUDIT-FIX-REPORT.md`, que não é commitado).
- **Hospedagem**: GitHub Pages com HTTPS forçado. Push na branch
  `main` publica automaticamente. Sem domínio customizado desde
  18/12/2026 (DNS estacionado; retorno em `docs/DOMINIO.md`).
  Caminhos relativos: o site serve na raiz e em `/site-lafaiat/`.
- **`.nojekyll` (vazio, na raiz — P3-08)**: desliga o processamento
  Jekyll do Pages. Sem ele, o Pages ignora diretórios com ponto
  (como `.well-known/`) e o `security.txt` nunca iria ao ar. O
  site não usa templating Jekyll (nenhum `{{`/`{%` no HTML), então
  nada muda na renderização. **Não remover.**
- **CSP (P3-08)**: Content-Security-Policy via `<meta>` nas 13
  páginas HTML (única forma no GitHub Pages, que não permite
  headers customizados). Páginas principais:
  `default-src 'self'; script-src 'self'; style-src 'self';
  font-src 'self'; img-src 'self'; connect-src 'self';
  form-action https://formsubmit.co; object-src 'none'; base-uri
  'self'; upgrade-insecure-requests`. Páginas de redirecionamento:
  mesma base, sem cdnjs/FormSubmit, e `script-src` com o hash
  sha256 do script inline de redirecionamento. JSON-LD não precisa
  de hash/nonce (bloco de dados, não executado). Limitação conhecida:
  `frame-ancestors` é ignorado em CSP via `<meta>` — não há como
  enviar o header no Pages.
- **`security.txt` (P3-08)**: `.well-known/security.txt` com
  `Contact: mailto:contato@lafaiat.com`, `Expires` de 1 ano e
  `Preferred-Languages: pt-BR`. Renovar o `Expires` ao renovar.
- **Formulários (P3-09)**: POST nativo ao FormSubmit, sem
  JavaScript no envio. Se o FormSubmit estiver fora do ar, o
  navegador mostra a página de erro; ao voltar com "Voltar", o
  usuário vê a nota `.form-fallback` (revelada pelo `forms.js` no
  submit válido) com e-mail e WhatsApp diretos. Trocar o POST por
  `fetch` foi avaliado e REJEITADO: mudaria redirect, autoresposta
  e upload de anexo do FormSubmit.
- **Idioma**: `lang="pt-BR"` em todas as páginas.

## Páginas

| Página | Arquivo | URL |
| ------ | ------- | --- |
| Início | `index.html` | `/` |
| Sobre Nós | `sobre-nos/index.html` | `/sobre-nos/` |
| Portfólio | `portfolio/index.html` | `/portfolio/` |
| Blog | `blog/index.html` | `/blog/` |
| Contato | `contato/index.html` | `/contato/` |
| Trabalhe Conosco | `trabalhe-conosco/index.html` | `/trabalhe-conosco/` |
| Agradecimento (pós-formulário) | `obrigado/index.html` | `/obrigado/` |

Todas as páginas compartilham o mesmo `assets/`: folhas de estilo
por responsabilidade, carregadas nesta ordem em toda página
(`assets/css/fonts.css`, `tokens.css`, `base.css`, `paginas.css`,
`rodape-responsivo.css`, `editorial.css`), dois scripts
(`assets/js/main.js`, `assets/js/forms.js`) e as imagens. Não há CSS
ou JS por página. A antiga folha única `main.css` (957 linhas) foi
extraída em 2026-12-22 preservando a ordem de cascata, com prova por
concatenação idêntica; cor e tipografia só via tokens, cobradas pelo
lint de design (`npm run design-lint`, no CI).

## URLs e redirecionamentos

- URLs canônicas em **kebab-case minúsculo**, com `index.html` dentro
  de cada pasta (`/sobre-nos/`, `/trabalhe-conosco/`, ...).
- As **6 URLs antigas** continuam funcionando como redirecionamentos
  (`Blog/blog.index.html`, `Contato/contato.index.html`,
  `Portifólio/portfolio.index.html`, `Sobre Nós/sobrenos.index.html`,
  `Trabalhe Conosco/trabalheconosco.index.html` e `blog.index.html` na
  raiz): cada uma tem `meta refresh` para a URL nova,
  `window.location.replace()`, `link rel="canonical"` para a URL nova
  e `meta robots noindex`. Existem para não quebrar links e favoritos
  antigos.

## Formulários (FormSubmit)

Os dois formulários (`#contato` em `/contato/`, `#candidatura` em
`/trabalhe-conosco/`) enviam por `POST` para
`https://formsubmit.co/contato@lafaiat.com`, sem backend próprio:

- Campos ocultos: `_subject` (assunto do e-mail), `_template` (`table`),
  `_autoresponse` (resposta automática ao remetente) e `_next`
  (`https://manoelvictord.github.io/site-lafaiat/obrigado/` — para onde o visitante vai após
  enviar).
- Anti-spam: campo honeypot `_honey` (invisível; se preenchido, o
  FormSubmit descarta o envio) + o captcha do próprio FormSubmit.
- Validação no navegador (`assets/js/forms.js`): campos obrigatórios,
  e-mail válido, telefone com DDD; na candidatura, o currículo precisa
  ser **PDF de no máximo 2 MB** — essa checagem é só no navegador, o
  FormSubmit gratuito não valida o anexo no servidor.
- **Ativação obrigatória**: o FormSubmit só entrega os envios depois
  que o endereço `contato@lafaiat.com` confirma o e-mail de ativação
  do serviço (um clique por formulário). Ver o `README.md`.

## Blog

Não há sistema de blog: os **3 artigos completos** vivem numa única
página (`blog/index.html`), cada um num `<article class="post">` com
imagem, `<time datetime>` e texto integral:

1. "Tendências de Moda Outono 2024" (29/04/2024);
2. "Sustentabilidade na Moda" (15/04/2024);
3. "Inovação em Tecidos Tecnológicos" (01/04/2024).

Adicionar um artigo = adicionar um `<article>` nessa página (e, se
for o caso, a imagem em `assets/img/`).

## Imagens

- **28 arquivos distintos** em `assets/img/` (12 na raiz + 16
  logotipos de marcas em `assets/img/marcas/`), sem duplicatas.
- Cada imagem tem uma **versão WebP** ao lado do original
  (`*.webp`, gerada com Pillow, qualidade 82 — 58% menor no total:
  ~2,0 MB → ~0,84 MB). As páginas usam `<picture>` com
  `<source type="image/webp">` e o arquivo original como fallback
  (navegadores sem WebP continuam vendo a imagem).
- Os 3 maiores fotos (`desfile-pb.jpg`, `desfile-pb-recorte.jpg`,
  `valores.jpg`) têm ainda uma variante `-800.webp` e `srcset` com
  `sizes` conforme a largura de exibição. O fundo do hero
  (`background.jpg`) usa `image-set()` no CSS, com declaração JPEG
  antes como fallback.
- `og:image` continua apontando para o JPEG original (rastreadores de
  redes sociais nem sempre aceitam WebP) e o `apple-touch-icon`
  continua PNG.
- Todas as imagens têm `alt` descritivo e `width`/`height`; as abaixo
  da dobra usam `loading="lazy"`.
- `logotipo.png` é usado no cabeçalho, no rodapé e como
  `apple-touch-icon`; `background.jpg` é o fundo do hero e o
  `og:image` das páginas.

## Acessibilidade e terceiros

- Skip-link "Pular para o conteúdo" (`#content`) em todas as páginas;
  menu mobile (hambúrguer) com `aria-expanded`/`aria-controls`,
  fechamento com `Escape` devolvendo o foco ao botão;
  `aria-current="page"` no item corrente do menu; foco visível.
- Hierarquia de títulos: um único `h1` por página; o kicker do hero
  ("Conheça a") é um `<p>`, não um título, para não quebrar a ordem.
- Contraste ~7:1 nas cores de texto (tokens `--ink`, `--muted`,
  `--muted-light` em `tokens.css`).
- Formulários: `<label>` em todos os campos, `autocomplete`,
  `aria-invalid` + `aria-describedby` nos erros (gerados por
  `forms.js`), `role="alert"` no status do envio.
- Fontes: **Poppins auto-hospedada** (`assets/fonts/`, woff2 latin,
  pesos 400/500/600/800, `font-display: swap`) — nenhuma requisição
  ao Google Fonts em tempo de execução (LGPD: o IP do visitante não
  vai ao Google só para carregar a fonte).
- Ícones: **Lucide 0.469.0** auto-hospedado (`assets/js/lucide.min.js`,
  `data-lucide` + `createIcons()` em `main.js`) para os ícones de
  interface (menu, telefone, e-mail, endereço); **Font Awesome 6.1.0**
  via cdnjs, com SRI, mantido **só para os ícones de marca**
  (Facebook, Instagram, WhatsApp — o Lucide não tem ícones de marca).
  A remoção do Font Awesome é decisão do cliente (pendente).
- Design tokens: `assets/css/tokens.css` é a fonte única da verdade
  visual (cores, tipografia, raio, largura máxima); as folhas
  consomem as variáveis e o lint de design
  (`scripts/design-lint.mjs`, passo no CI) reprova cor ou
  `font-family` literal fora dos tokens e token inexistente. Padrão
  do arsenal (tokens compartilhados nas superfícies web).
- Links externos do site (além do CDN do Font Awesome): Facebook e
  Instagram da empresa, `wa.me/551146075155`,
  `mailto:contato@lafaiat.com` e `tel:+551146075155`. O endereço é
  Av. Fernando Arens, 935 — Jundiaí — SP.
- Passeio só por teclado em navegador real: **pendente** — não foi
  possível nesta VM (sem navegador); ver `AUDIT-FIX-REPORT.md` (P1).

## Links externos — o que o verificador de links espera

O CI verifica todos os links (locais e externos) com o lychee
(`.github/workflows/ci.yml`). Uma exceção documentada em
`.lycheeignore`:

- `mailto:` e `tel:` não são verificáveis por um checador de links.

As fontes são auto-hospedadas desde a P1 — não há mais links ao
Google Fonts no site (as exclusões antigas dos `preconnect` nus
foram removidas do `.lycheeignore` junto com os links).

Verificado em 2026-12-05: todos os links locais resolvem (nenhum
arquivo faltando, âncoras `#content` existem em todas as páginas) e
os externos retornam 2xx/3xx após redirecionamentos (cdnjs 200,
FormSubmit 200, wa.me → 200, Facebook/Instagram → 200 via página de
login). A exceção é `lafaiat.com`, que não responde
a partir desta VM (proxy) — verificação inconclusiva aqui, não é
prova de indisponibilidade; o CI (runner do GitHub) verifica o site
no ar normalmente.

## Fundação P0 (CI, segurança, validação)

- `.github/workflows/ci.yml` — dispara em `push` e `pull_request`.
  Jobs: `validate` (Node 20, `node --check` nos 2 JS, `html-validate`
  nas 13 páginas HTML, lychee nos links), `codeql` (JavaScript, sem
  autobuild — não há o que compilar) e `gitleaks` (varredura de
  segredos no histórico completo, `fetch-depth: 0`).
- `.github/dependabot.yml` — só `github-actions`, semanal, limite de
  5 PRs abertos. Não há `npm`/`pip`: o repo não tem `package.json`.
- `SECURITY.md` — como reportar vulnerabilidades (GitHub Security
  Advisories, nunca issue pública; confirmação em até 72h).
- `.htmlvalidate.json` — `html-validate:recommended` com uma única
  regra desligada: **`tel-non-breaking`**. Ela exigiria trocar o
  telefone do rodapé `(11) 4607-5155` por `&nbsp;`/`&#8209;` — uma
  exigência tipográfica sem efeito visível para o visitante, que
  custaria editar as 7 páginas por zero benefício. Todo o resto do
  `recommended` é aplicado; sem essa regra o site passa com 0 erros.
- `.lycheeignore` — ver a seção "Links externos" acima.

## P1 (2026-12-05, arsenal)

- **SEO**: `sitemap.xml` (7 URLs canônicas), `robots.txt` e JSON-LD
  (`Organization`) em todas as páginas — ver a seção "SEO" acima.
- **Imagens**: WebP + `srcset`/`image-set` com fallback para o
  original — ver a seção "Imagens" acima.
- **Fontes auto-hospedadas**: Poppins woff2 em `assets/fonts/` +
  `assets/css/fonts.css`; nenhuma requisição ao Google Fonts.
- **Design tokens + Lucide**: `assets/css/tokens.css` e Lucide
  0.469.0 auto-hospedado; Font Awesome mantido só para ícones de
  marca (decisão do cliente pendente).
- **Acessibilidade**: hierarquia de títulos corrigida (kicker do hero
  virou `<p>`), fechamento do menu mobile com `Escape`, associação de
  erros do formulário já existente (`aria-describedby`); passeio só
  por teclado em navegador real pendente (sem navegador nesta VM).
- **CI**: o job `validate` (html-validate + lychee) já existia no P0.
  Job `lighthouse` novo: serve o site localmente no runner
  (`python3 -m http.server`) e audita as 6 páginas principais com
  `treosh/lighthouse-ci-action@v12`, sem budgets — relata os scores
  (artefato + link público temporário) sem quebrar o CI por flutuação.
  Verificado localmente antes do push (Chrome 161 nesta VM):
  home 94/96/96/100, contato 100/96/96/100, portfolio 93/96/96/100,
  sobre-nos 79/96/96/100 (performance/acessibilidade/boas
  práticas/SEO). Os 96 de acessibilidade/boas práticas no local são
  artefato da VM (o proxy bloqueia o cdnjs do Font Awesome para o
  Chrome, o que derruba `errors-in-console` e `target-size`); no
  runner do CI o CDN carrega normalmente.

## Deliberadamente ausente

- **Sem `LICENSE`**: site comercial da L'Afaiat — todos os direitos
  reservados. Não é código aberto.
- **Sem `package.json`**: não há testes JS versionados nem build; o
  CI usa `npx`/Actions diretamente.
- **Sem backend**: ver "Formulários" — o envio depende do FormSubmit.
- **Sem analytics nem monitoramento de uptime**: P2 (transversal).

## Fechamento de 18/12/2026 (21 falhas da auditoria mecânica)

- **Domínio vivo**: CNAME removido com prova (DNS no parking,
  certificado inexistente) e site servindo no Pages com HTTPS
  forçado — `docs/DOMINIO.md`.
- **Identidade própria**: tokens só da L'Afaiat (preto/marfim/fio
  caramelo), Font Awesome CDN removido (Lucide auto-hospedado),
  CSP sem origem externa — `docs/DESIGN.md`.
- **Estados de UI**: busca de marcas com estado vazio, formulário
  com erro por campo e carregando (`aria-busy`, botão travado).
- **Piso executável**: lint, typecheck checkJs, cobertura com
  threshold, mutação break 100%, axe + regressão visual nos 3
  viewports, budget de bytes — jobs `piso` (ci.yml) e `mutacao.yml`.
- **Auditorias**: `docs/AUDITORIA-ESPECIALIZADA.md` (AUD-01–09) e
  `docs/ESPECIALISTAS.md` (ESP-01–21).
