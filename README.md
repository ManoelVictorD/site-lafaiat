# L'Afaiat — Site institucional

Site estático da **L'Afaiat**, confecção private label de moda feminina (Jundiaí — SP).
Publicado em **https://manoelvictord.github.io/site-lafaiat/** via GitHub Pages.
O domínio próprio `lafaiat.com` está estacionado no registrador (DNS fora
do Pages); decisão, prova e procedimento de retorno em `docs/DOMINIO.md`.

## Páginas

| Página | URL |
|---|---|
| Início | `/` |
| Sobre Nós | `/sobre-nos/` |
| Portfólio | `/portfolio/` |
| Blog | `/blog/` |
| Contato | `/contato/` |
| Trabalhe Conosco | `/trabalhe-conosco/` |
| Agradecimento (pós-formulário) | `/obrigado/` |

## Tecnologias

- **HTML5 + CSS3 + JavaScript** (sem build, sem dependências de servidor)
- **Poppins auto-hospedada** (`assets/fonts/`, woff2) e **tokens de design
  próprios** (`assets/css/tokens.css`, ver `docs/DESIGN.md`); **Lucide**
  auto-hospedado para todos os ícones (sem CDN externo)
- **Imagens WebP** com `srcset` e fallback JPEG/PNG original
  (`assets/img/*.webp`); `sitemap.xml`, `robots.txt` e JSON-LD (Organization)
- **FormSubmit** (https://formsubmit.co) para os formulários — gratuito, sem conta
- Hospedagem: **GitHub Pages** (estática)

## Estrutura

```
├── index.html                 # Página inicial
├── blog/                      # Blog
├── contato/                   # Contato (formulário)
├── portfolio/                 # Portfólio de marcas
├── sobre-nos/                 # História, missão, visão e valores
├── trabalhe-conosco/          # Candidatura (formulário + anexo de currículo)
├── obrigado/                  # Página de agradecimento pós-envio
├── sitemap.xml                # Mapa do site (7 URLs canônicas)
├── robots.txt                 # Allow all + endereço do sitemap
├── assets/
│   ├── css/base.css           # Base, cabeçalho e botões
│   ├── css/paginas.css        # Hero, seções, cards e formulários
│   ├── css/rodape-responsivo.css # Rodapé e responsivo
│   ├── css/editorial.css      # Refinamentos editoriais e estados
│   ├── css/fonts.css          # @font-face da Poppins auto-hospedada
│   ├── css/tokens.css         # Design tokens (cores, tipografia, medidas)
│   ├── fonts/                 # Poppins woff2 (latin, 400/500/600/800)
│   ├── js/main.js             # Menu mobile + rolagem suave + Lucide
│   ├── js/forms.js            # Validação dos formulários
│   ├── js/lucide.min.js       # Lucide 0.469.0 (UMD, auto-hospedado)
│   └── img/                   # Imagens (uma cópia de cada; marcas em img/marcas/)
│                              # + versão .webp de cada uma (srcset nos 3 maiores)
├── favicon.ico
├── docs/                      # DESIGN, DOMINIO, auditoria, especialistas
├── scripts/                   # gate visual, mutação, budget, console
└── tests/                     # unidade, adversário, fuzz, baselines visuais
```

Os arquivos `Blog/`, `Contato/`, `Portifólio/`, `Sobre Nós/`, `Trabalhe Conosco/` e
`blog.index.html` (raiz) são apenas **redirecionamentos** para as novas URLs —
existem para não quebrar links e favoritos antigos.

## Formulários (FormSubmit — gratuito)

Os dois formulários enviam para **contato@lafaiat.com** via FormSubmit, com:

- Resposta automática ao remetente (`_autoresponse`)
- Proteção anti-spam: reCAPTCHA do FormSubmit + campo honeypot (`_honey`)
- Assunto personalizado e template de tabela no e-mail
- Redirecionamento para `/obrigado/` após o envio
- O formulário de candidatura aceita anexo em PDF (máx. 2 MB; o serviço aceita
  até 10 MB no total dos anexos)

**Limitação — validação do PDF é só no navegador:** a checagem do anexo (só
PDF, máx. 2 MB) acontece apenas no navegador do visitante
(`assets/js/forms.js`). O FormSubmit (plano gratuito) **não valida o tipo de
arquivo no servidor** — um envio com JavaScript desativado ou burlado poderia
entregar um arquivo que não seja PDF. Garantia no servidor exigiria um backend
próprio ou um serviço com validação de anexo.

### ⚠️ Ativação obrigatória (único passo manual)

**Antes dos formulários funcionarem, o FormSubmit precisa ser ativado uma única
vez:** quando o primeiro envio acontecer, o FormSubmit manda um e-mail de
confirmação para **contato@lafaiat.com** pedindo para confirmar o endereço.
**Enquanto esse e-mail não for confirmado (um clique), os envios NÃO chegam.**

Passos:
1. Abra o site e envie um teste em cada formulário (contato e candidatura).
2. Abra a caixa de entrada de contato@lafaiat.com e confirme os dois e-mails
   do FormSubmit ("Please confirm your email address" / "Activate form").
3. Pronto: os envios passam a chegar normalmente, sem mais nenhuma ação.

Se um envio for perdido, o arquivo de envios do FormSubmit guarda as mensagens
por 30 dias (anexos não ficam no arquivo — só no e-mail).

## Pré-visualização local

O site usa caminhos relativos, então funciona na raiz e no subcaminho
`/site-lafaiat/` do Pages. Para testar localmente, sirva a pasta raiz:

```bash
python3 -m http.server 8000
# abrir http://localhost:8000/
```

## Publicação

Push na branch `main` publica automaticamente no GitHub Pages. Não há etapa de
build. Endereço vivo e retorno ao domínio próprio: `docs/DOMINIO.md`.

## Qualidade (piso executável)

`npm ci --ignore-scripts` instala só as devDependencies do piso (o site
publicado não tem build nem dependência de runtime além do Lucide
vendored). Gates: `npm run lint`, `npm run typecheck` (tsc checkJs),
`npm run test:coverage` (threshold ratchet), `npm run mutation`
(break 100%), `npm run visual-check` (3 viewports + axe + console +
estados), `npm run perf-budget`.

### ⚠️ Procedimento de commit — LEIA ANTES DE COMMITAR

**Não commite só o que está staged.** As páginas reescritas, o CSS/JS novo, os
redirecionamentos, o `README.md`, o `.gitignore`, o `favicon.ico` e a página
`/obrigado/` estão **untracked** (não aparecem no `git add` padrão de arquivos
modificados); o index contém só renomeações e deleções. Um commit apenas do
staged publicaria as deleções/renomeações **sem** o CSS/JS e as páginas novas
— um site quebrado no ar.

Procedimento correto:

```bash
git add -A
git status   # conferir: devem aparecer os 95 arquivos do site
git commit   # só depois da conferência acima
```

O `AUDIT-FIX-REPORT.md` **não** entra nesse total de 95 — ele só é commitado
se houver decisão expressa para isso (ver o relatório, seção "Correções
pós-revisão").

- **Canary token (A49):** tripwire de detecção — https://canarytokens.com/images/static/stuff/65ylrhdwrhppq5hc94w2gwuy9/index.html — se alguém acessar essa URL, um alerta vai para o e-mail de monitoramento do mantenedor.

## Licença

Site comercial da L'Afaiat — **todos os direitos reservados**. Não há licença de
código aberto neste repositório.

## Próximos passos

- Confirmar a ativação do FormSubmit (e-mail de confirmação para
  `contato@lafaiat.com`) para que os envios dos formulários cheguem
  — sem essa confirmação, os envios não chegam (ver "Formulários").
- Decidir sobre validação de anexo no servidor: hoje a checagem do PDF
  (só PDF, máx. 2 MB) é só no navegador; garantia no servidor exigiria
  um backend próprio ou um serviço com validação de anexo.
- Manter as Actions do CI atualizadas via Dependabot (revisão semanal) e o
  Scorecard acompanhado (workflow `scorecard.yml`).


Matriz de camadas de testes (baseline A65): [docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md).
