# Arquitetura — L'Afaiat

Site institucional da **L'Afaiat**, confecção private label de moda
feminina (Jundiaí — SP), em https://lafaiat.com.

> Tudo abaixo descreve o que existe nos arquivos. Nada aqui é plano
> futuro: o que ainda não existe está em "Deliberadamente ausente".

## Visão geral

- **Site 100% estático**: HTML5 + CSS3 + JavaScript, sem build, sem
  dependências de servidor, sem `package.json`.
- **48 arquivos** no repositório (contagem de `git ls-files`).
- **Hospedagem**: GitHub Pages. Push na branch `main` publica
  automaticamente. O domínio é configurado pelo arquivo `CNAME`
  (`lafaiat.com`). Não há etapa de build.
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

Todas as páginas compartilham o mesmo `assets/` — uma única folha de
estilos (`assets/css/main.css`, ~800 linhas), dois scripts
(`assets/js/main.js`, `assets/js/forms.js`) e as imagens. Não há CSS
ou JS por página.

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
  (`https://lafaiat.com/obrigado/` — para onde o visitante vai após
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
- Todas as imagens têm `alt` descritivo e `width`/`height`; as abaixo
  da dobra usam `loading="lazy"`.
- `logotipo.png` é usado no cabeçalho, no rodapé e como
  `apple-touch-icon`; `background.jpg` é o fundo do hero e o
  `og:image` das páginas.

## Acessibilidade e terceiros

- Skip-link "Pular para o conteúdo" (`#content`) em todas as páginas;
  menu mobile (hambúrguer) com `aria-expanded`/`aria-controls`;
  `aria-current="page"` no item corrente do menu; foco visível.
- Contraste ~7:1 nas cores de texto (variáveis `--ink`, `--muted`,
  `--muted-light` em `main.css`).
- Fontes: **Poppins** (Google Fonts, pesos 400;500;600;800).
  Ícones: **Font Awesome 6.1.0** via cdnjs, com verificação de
  integridade SRI.
- Links externos do site (além dos CDNs acima): Facebook e Instagram
  da empresa, `wa.me/551146075155`, `mailto:contato@lafaiat.com` e
  `tel:+551146075155`. O endereço é Av. Fernando Arens, 935 —
  Jundiaí — SP.

## Links externos — o que o verificador de links espera

O CI verifica todos os links (locais e externos) com o lychee
(`.github/workflows/ci.yml`). Duas exceções documentadas em
`.lycheeignore`:

- Os `preconnect` nus `https://fonts.googleapis.com` e
  `https://fonts.gstatic.com` retornam **404 por definição** — são
  dicas de pré-conexão, não páginas. A URL real da folha de estilos
  (`fonts.googleapis.com/css2?...`) é verificada normalmente.
- `mailto:` e `tel:` não são verificáveis por um checador de links.

Verificado em 2026-12-05: todos os links locais resolvem (nenhum
arquivo faltando, âncoras `#content` existem em todas as páginas) e
os externos retornam 2xx/3xx após redirecionamentos (cdnjs 200,
Google Fonts 200, FormSubmit 200, wa.me → 200, Facebook/Instagram →
200 via página de login). A exceção é `lafaiat.com`, que não responde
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

## Deliberadamente ausente

- **Sem `LICENSE`**: site comercial da L'Afaiat — todos os direitos
  reservados. Não é código aberto.
- **Sem `package.json`**: não há testes JS versionados nem build; o
  CI usa `npx`/Actions diretamente.
- **Sem `sitemap.xml`, `robots.txt` e JSON-LD**: previstos para a
  fase P1, fora do escopo desta fundação.
- **Sem backend**: ver "Formulários" — o envio depende do FormSubmit.
