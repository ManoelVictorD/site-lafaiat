# Política de Segurança — L'Afaiat

## Versões suportadas

O site é publicado diretamente da branch `main` via GitHub Pages — não há
versões numeradas nem releases. Só a versão atualmente no ar recebe
correções de segurança.

| Versão | Suporte |
| ------ | ------- |
| `main` (site no ar em https://manoelvictord.github.io/site-lafaiat/) | ✅ Suportada |
| Commits antigos / branches | ❌ Sem suporte |

## Como reportar uma vulnerabilidade

**Não abra uma issue pública.** Para reportar uma falha de segurança,
use as **GitHub Security Advisories** do repositório:

👉 https://github.com/ManoelVictorD/site-lafaiat/security/advisories/new

(aba **Security** do repositório → **Report a vulnerability**).

Inclua, se possível:

- descrição da falha e o que um atacante conseguiria fazer com ela;
- a URL ou o arquivo afetado;
- passos para reproduzir;
- se já foi explorada ou divulgada em algum lugar.

**Prazo de resposta:** confirmamos o recebimento em até **72 horas** e
informamos o prazo estimado da correção. Pedimos que a falha não seja
divulgada publicamente até a correção estar no ar.

## Escopo

Este repositório é um **site 100% estático** (HTML + CSS + JavaScript,
sem build e sem dependências de servidor), publicado no GitHub Pages:

- **Não há backend próprio** — não há servidor, banco de dados, sessão,
  autenticação nem API neste repositório.
- **Formulários via FormSubmit** (https://formsubmit.co) — os envios vão
  para `contato@lafaiat.com` através do serviço externo; a segurança do
  processamento e do armazenamento das mensagens é responsabilidade do
  FormSubmit. O que está no nosso escopo: os campos do formulário, a
  validação no navegador (`assets/js/forms.js`) e o anti-spam por
  honeypot (`_honey`).
- **Não há credenciais no repositório** — nenhuma chave, token ou senha
  é commitada. O CI (gitleaks) varre o histórico a cada push/PR e
  qualquer segredo encontrado deve ser revogado e removido do histórico.
- **Dependências de terceiros via CDN** — Google Fonts (Poppins) e Font
  Awesome 6.1.0 (cdnjs, com verificação de integridade SRI). Falhas
  nessas bibliotecas devem ser reportadas aos respectivos projetos;
  se afetarem este site, reporte aqui também para atualizarmos a versão.
- **Camadas adicionais (2026-12-06):** Content-Security-Policy via
  `<meta>` em todas as 13 páginas (as páginas legadas de redirecionamento
  usam hash SHA-256 para o script inline de `location.replace`) e
  `Referrer-Policy: strict-origin-when-cross-origin` via `<meta>`.
  CodeQL com queries `security-extended`; todas as Actions do CI estão
  pinadas por hash de commit (com a tag em comentário) e os jobs rodam
  com permissões mínimas (`contents: read` no workflow;
  `security-events: write` só no job codeql). Limitação conhecida:
  `X-Content-Type-Options`, `Permissions-Policy`,
  `Strict-Transport-Security` e `frame-ancestors`/`X-Frame-Options` não
  podem ser definidos via `<meta>` — só por header HTTP real, que o
  GitHub Pages não oferece. Se o analytics (Plausible/Umami) for ativado
  um dia, a instância precisa ser liberada na CSP (ver
  `docs/analytics.md`).
- Branch `main` protegida (2026-12-06): force-push e deleção bloqueados;
  PRs só entram com os 4 jobs do CI verdes (status checks obrigatórios,
  `strict`). Não há exigência de PR para push direto: o mantenedor
  (admin) continua podendo pushar direto, e o fluxo de push via API
  segue funcionando — verificado por push após a ativação.

Fora de escopo: o conteúdo editorial do site, a caixa de e-mail
`contato@lafaiat.com` e a conta do FormSubmit — esses são gerenciados
pela L'Afaiat fora deste repositório.

## Resposta a incidente

Se uma vulnerabilidade ou incidente for encontrado neste repositório:

1. **Quem age:** Manoel Victor Duarte (mantenedor) — ou quem ele designar,
   em conjunto com a L'Afaiat quando o conteúdo do site estiver envolvido.
2. **Conter:** revogar o segredo/credencial afetado imediatamente (se houver);
   reverter o commit problemático; se o site estiver afetado, corrigir na
   `main` (o Pages republica no push).
3. **Prazo:** vulnerabilidade confirmada de severidade alta/crítica — correção
   em até **24h**; confirmação de recebimento do reporte em até **72h**
   (ver "Como reportar uma vulnerabilidade" acima).
4. **Comunicar:** avisar quem reportou e, se houver visitante afetado,
   comunicar pelo canal do reporte; registrar a correção no CHANGELOG.md.
5. **Registrar:** post-mortem curto no CHANGELOG.md (o que aconteceu, causa,
   correção, como evitar de novo).
