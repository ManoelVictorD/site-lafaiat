# Analytics e monitoramento de uptime — L'Afaiat

Status (P2, 2026-12-05): **desativado por padrão — nada é medido hoje**.
Não existe instância auto-hospedada de Plausible/Umami, e a regra de custo
zero proíbe assinar o cloud pago. Este documento registra o que já está
pronto (o carregador com flag) e o que falta para ligar a medição.

## O que existe hoje

- `assets/js/analytics.js` — carregador de analytics com flag de
  configuração, carregado em todas as páginas (antes do `</body>`).
  Com a configuração padrão (`enabled: false`) ele é **inerte**: não
  injeta script nenhum, não faz nenhuma requisição, não envia nada.
- O carregador só injeta o script quando a configuração está completa
  **e** válida: `enabled: true`, provedor `plausible` ou `umami`,
  `scriptUrl` em HTTPS e `siteId` preenchido. Qualquer outro estado
  (campo vazio, HTTP, provedor desconhecido) = nada é carregado.
- Cobertura por testes: o comportamento da flag é testado localmente
  (a suíte do portfólio testa o mesmo carregador; aqui a checagem é
  `node --check` no CI + verificação manual do DOM).

## Como ativar (quando houver uma instância auto-hospedada)

Plausible e Umami são analytics **sem cookies e sem dados pessoais**
(é o ponto: amigáveis à LGPD — nada de Google Analytics). Os dois têm
edição auto-hospedável gratuita; subir um deles é pré-requisito.

1. **Subir a instância** (num servidor próprio ou VPS — custo zero de
   licença; o servidor em si é decisão à parte):
   - Plausible Community Edition — guia em
     <https://plausible.io/self-hosted-web-analytics> e repositório em
     <https://github.com/plausible/community-edition> (Docker Compose).
   - Umami — guia de instalação (Docker + PostgreSQL) em
     <https://docs.umami.is/docs> e repositório em
     <https://github.com/umami-software/umami>.
2. **Criar o site no painel** da instância e anotar:
   - Plausible: o domínio do site (`lafaiat.com`) e a URL do script
     (`https://<sua-instancia>/js/script.js`).
   - Umami: o website-id (UUID) e a URL do script
     (`https://<sua-instancia>/script.js`).
3. **Editar só o `CONFIG`** no topo de `assets/js/analytics.js`:
   `enabled: true`, `provider`, `scriptUrl` e `siteId` com os valores
   do passo 2. Nada mais precisa mudar.
4. **Testar**: abrir o site, confirmar no painel que as visitas
   aparecem e conferir no DevTools que só há requisições para a
   instância configurada (nenhum terceiro novo).
5. **Liberar a instância na CSP (obrigatório — P3-08, 2026-12-06):**
   o site agora tem Content-Security-Policy via `<meta>` em todas
   as páginas, e ela NÃO inclui a origem da instância (não existia
   quando a CSP foi escrita). Sem este passo o script de analytics
   é bloqueado e nada é medido. Nas 7 páginas principais, trocar
   `script-src 'self'` por `script-src 'self' https://<sua-instancia>`
   e `connect-src 'self'` por
   `connect-src 'self' https://<sua-instancia>` (mesma origem do
   `scriptUrl`; nada mais). As 6 páginas de redirecionamento não
   carregam o `analytics.js` e não precisam mudar.

## Por que Plausible/Umami (LGPD)

- Sem cookies, sem fingerprinting, sem dado pessoal; IP anonimizado.
- Os dados ficam na instância própria — nada é enviado a terceiro.
- É o mesmo padrão adotado no `meu-portfolio` (o carregador é o mesmo;
  só muda a configuração por site).

## Monitoramento de uptime

**Status: sem instância ainda — o site não é monitorado hoje.** A
abordagem definida (mesmo tratamento do analytics: documentar agora,
ligar quando houver onde hospedar):

- **Ferramenta:** [Uptime Kuma](https://github.com/louislam/uptime-kuma)
  (open-source, auto-hospedado, gratuito — vem do `awesome-selfhosted`).
  Subida com Docker, conforme o README do projeto:
  `docker run -d --restart=always -p 3001:3001 -v uptime-kuma:/app/data --name uptime-kuma louislam/uptime-kuma:2`
- **O que monitorar quando existir:** `https://lafaiat.com/` e as
  páginas principais (`/sobre-nos/`, `/portfolio/`, `/blog/`,
  `/contato/`, `/trabalhe-conosco/`), a cada 60 s, com alerta (e-mail
  ou webhook) quando uma página ficar fora do ar.
- **O que NÃO fazer:** não assinar monitor pago (regra de custo zero)
  e não apontar nenhum monitor para uma URL que não existe.

## O que NÃO fazer

- Nunca apontar `scriptUrl` para um endpoint que não existe (o site
  passaria a gerar erro de rede em todas as páginas).
- Nunca assinar plano pago de Plausible/Umami ou de uptime para
  "resolver rápido" — a decisão é auto-hospedar ou manter desligado.
