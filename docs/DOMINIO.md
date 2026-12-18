# Domínio e endereço vivo — decisão de 18/12/2026

## Estado provado

- O site vive em **https://manoelvictord.github.io/site-lafaiat/**
  (GitHub Pages, HTTPS forçado, `security.txt` servido em
  `/.well-known/security.txt`).
- O domínio próprio `lafaiat.com` continua **estacionado no
  registrador**: em 18/12/2026 o DNS público (consulta DoH) respondia
  `A 2.57.91.91` (parking da Hostinger) e `www` como CNAME para o
  próprio domínio — nenhum registro aponta para o GitHub Pages
  (185.199.108–111.153). Com o DNS fora do Pages, o certificado TLS
  do domínio **não existe**: a API do Pages respondeu
  `404 "The certificate does not exist yet"` ao tentar
  `https_enforced=true` com o CNAME presente, e o endereço
  `github.io` redirecionava (301) para `http://lafaiat.com/`, a
  página de parking. Na prática, a vitrine estava fora do ar.

## Decisão (referência → decisão → evidência)

Referência: auditoria mecânica de 18/12/2026 04:40 (classes
`gh-pages-status`, `pages-home-200`, `security-txt-live` reprovadas
pelo 301) e a ordem de corrigir toda falha sem exceção.
Decisão: remover o domínio customizado do Pages (arquivo `CNAME`
excluído + `cname: null` e `https_enforced: true` via API) e servir
no endereço `github.io`, convertendo todos os caminhos absolutos
(`/assets/...`, `/sobre-nos/`) para relativos — o site funciona no
subcaminho `/site-lafaiat/` e continua funcionando na raiz quando o
domínio voltar. URLs canônicas, `og:`, JSON-LD, sitemap, robots e o
`_next` dos formulários apontam para o endereço vivo; o e-mail
`contato@lafaiat.com` não muda.
Evidência: gate visual servindo em `/site-lafaiat/` verde
(`scripts/visual-check.mjs`), reauditoria focada e checks ao vivo
registrados na passada de fechamento de 18/12/2026.

## Como voltar ao domínio próprio (quando o DNS for apontado)

1. No registrador: registros `A` do ápice para
   185.199.108.153, 185.199.109.153, 185.199.110.153 e
   185.199.111.153; `www` como CNAME para `manoelvictord.github.io`.
2. Recriar o arquivo `CNAME` com `lafaiat.com` e configurar o
   domínio customizado no Pages (Settings → Pages ou API).
3. Aguardar o certificado provisionar e só então ativar
   `https_enforced`.
4. Trocar as URLs canônicas/sitemap/robots/`_next` de volta para
   `https://lafaiat.com/` e os alvos de uptime/ZAP
   (`.github/workflows/uptime.yml`, `zap.yml`).
5. Reauditar: home e `security.txt` em 200 no domínio, sem 301.

Nada disso exige mudar código: os caminhos relativos servem nos
dois endereços.
