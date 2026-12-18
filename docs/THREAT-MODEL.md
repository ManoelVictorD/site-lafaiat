# Modelo de ameaça — site-lafaiat

Site institucional estático da **L'Afaiat**, confecção private label
de moda feminina (Jundiaí — SP), publicado no GitHub Pages em
`manoelvictord.github.io/site-lafaiat` (domínio próprio estacionado — docs/DOMINIO.md). HTML5 + CSS3 + JavaScript, sem build, sem dependências de servidor
de servidor, sem `package.json`. Os formulários (contato e
candidatura) são POSTs nativos ao FormSubmit — o site não processa,
não armazena e não vê nenhum dado enviado.

O ativo aqui é a **confiança da cliente**: o site é a vitrine da
empresa — e os formulários recebem dado pessoal (nome, e-mail,
telefone e currículo em PDF). Uma página desfigurada, um formulário
desviado para outro destino ou um currículo vazado são dano direto à
empresa e às candidatas.

## Ativos

| Ativo | Por que importa |
|---|---|
| **Reputação da L'Afaiat** (conteúdo institucional, portfólio de marcas) | O site é a vitrine; conteúdo trocado ou fora do ar é prejuízo imediato |
| **Formulários** (contato + candidatura com currículo em PDF) | Recebem dado pessoal (LGPD): nome, e-mail, telefone e currículo — o destino tem que ser o FormSubmit da empresa, e só ele |
| **Domínio `lafaiat.com`** (CNAME + DNS/TLS no registrador) | Se o domínio cai, o site some — o monitor de uptime já detecta isso (o domínio está fora do ar desde 06/12 por DNS/TLS no registrador; ação do responsável, fora do repositório — ver §"Fora de escopo") |

## Atacantes e vetores

| Atacante / vetor | O que pode fazer | Controle |
|---|---|---|
| **XSS via formulário** (nome, mensagem ou nome de arquivo com `<script>`, `<img onerror>`, `javascript:`) | O dado digitado volta para a tela? Não há renderização de dado do usuário em nenhuma página: os formulários fazem POST nativo ao FormSubmit (o navegador sai do site) e a validação usa `textContent` (nunca `innerHTML` — `forms.js` só escreve mensagens fixas). O vetor foi testado no teste adversário (A21, 2026-12-07): payloads nos campos não executam nada na página | `textContent` para toda mensagem; CSP `script-src 'self'` (sem `unsafe-inline`/`unsafe-eval`) |
| **Upload malicioso no currículo** (arquivo `.exe` renomeado para `.pdf`, HTML com extensão dupla, PDF de 50 MB) | O arquivo vai para o FormSubmit e para o e-mail da empresa — um executável disfarçado pode ser aberto por engano por quem recebe | Validação no navegador (`forms.js`): só `.pdf` (nome E tipo MIME `application/pdf` ou vazio), no máximo 2 MB. **Limite declarado:** a validação é no navegador (experiência da usuária), não é fronteira de segurança — quem recebe o e-mail deve continuar tratando o anexo como não confiável. O FormSubmit e o antivírus do e-mail são as outras camadas; o site não tem como impor nada no servidor de terceiros |
| **Formulário desviado** (`action` trocada para outro endpoint, ex.: por commit malicioso) | Os dados pessoais das candidatas iriam para um terceiro | `action` fixa no HTML (`https://formsubmit.co/contato@lafaiat.com`); CSP `form-action https://formsubmit.co` (o navegador bloqueia POST para qualquer outro destino); `code-review` via CI (html-validate) a cada push |
| **CDN comprometida** (Font Awesome via cdnjs) | O único recurso de terceiro: se o CDN servir CSS/JS malicioso, ele roda na página | SRI nos links do cdnjs (`integrity` + `crossorigin`); CSP `style-src`/`font-src` restritos a `'self'` + cdnjs. Lucide e Poppins são auto-hospedados (sem CDN) |
| **Dependência de desenvolvimento comprometida** (`html-validate` via `npx --yes`, sem lockfile) | Código malicioso rodando no CI | O `html-validate@8` é instalado por `npx` a cada execução, sem lockfile — **risco aceito e registrado**: não há `package.json` no repo (não há o que versionar); o pacote é baixado do npm oficial e o job só valida HTML (não publica nada, não tem credencial além do token de leitura). Se o projeto ganhar `package.json` um dia, o `html-validate` passa a ser dependência versionada com lockfile |
| **Push direto no main sem CI** | Código sem revisão e sem checks entra no main | Branch protection no `main`: status checks obrigatórios do CI, sem force-push, sem deleção. `enforce_admins: false` — o dono (admin) mantém bypass para os pushes via API, que são o fluxo de publicação deste projeto; a proteção vale contra deleção/force-push e contra colaboradores não-admin |
| **Segredo vazado no repo** | Não há segredo no repo (site estático, sem chave, sem conta) | Gitleaks com histórico completo no CI (bloqueante) |
| **Links quebrados ou destino trocado** | A visitante clica e cai em outro lugar (ou em 404) | Lychee no CI verifica todos os links a cada push (exclusões documentadas em `.lycheeignore`) |
| **Site fora do ar** (domínio, Pages, DNS) | A vitrine some | Monitor de uptime a cada 6 h (abre issue quando o site não responde 200). O domínio `lafaiat.com` está fora do ar desde 06/12 por DNS/TLS no registrador — causa conhecida, ação do responsável, fora do repositório. Reconfirmado ao vivo em 09/12: `http://lafaiat.com/` continua servindo a página "Parked Domain name on Hostinger DNS system" e `https://lafaiat.com/` não responde (HTTP 000 no monitor) — o monitor falha corretamente, porque o site está fora do ar no domínio canônico |

## Licença — proprietária (não é código aberto)

O repositório tem um arquivo `LICENSE` **proprietário** (não MIT, não
Apache): é o site de uma empresa cliente (L'Afaiat), não um projeto
aberto do Manoel. O código não é licenciado para reuso público —
"Copyright (c) 2026 L'Afaiat. Todos os direitos reservados." A licença
proprietária foi adicionada em 09/12/2026 por ordem do Manoel
(resolução da auditoria dupla de 09/12, frente 4) para fechar o alerta
Scorecard `LicenseID` #2 **sem** entregar o código da cliente como
aberto — uma licença MIT faria exatamente isso, e não foi combinada.

- Histórico: até 09/12/2026 o repositório não tinha `LICENSE` de
  propósito, e o alerta `LicenseID` #2 ficava aberto por essa decisão
  (registrado aqui e na auditoria dupla de 09/12). A passada 1 da
  auditoria o listou como gap sem ler esta seção; a "correção" MIT
  exigiria decisão do Manoel e acordo da cliente, e não foi feita.
  Também confirmado ao vivo em 09/12 que não há alerta
  `PinnedDependenciesID` neste repositório (só `LicenseID` +
  maturidade: `FuzzingID`, `CIIBestPracticesID`, `CodeReviewID`).

## OSSF Scorecard

- Alertas abertos no code scanning (2026-12-07, verificação via API):
  `CIIBestPracticesID`, `CodeReviewID`, `LicenseID`, `FuzzingID`.
- `LicenseID` — **resolvido em 09/12/2026**: `LICENSE` proprietária adicionada (commit `41f1459`); o alerta #2 fecha quando o Scorecard republicar sobre o novo HEAD (ver §Licença acima).
- `CIIBestPracticesID` — **por desenho**: cadastro manual no OpenSSF
  Best Practices (badge). Processo externo, não defeito do código.
- `CodeReviewID` — **por desenho**: repositório de um único
  mantenedor; pushes diretos no `main` (a branch protection exige
  status checks, não revisão por PR — não há segundo revisor).
- `FuzzingID` — **por desenho**: não há o que fuzzar (site estático,
  sem parser, sem backend, sem `eval`; a única entrada é o
  formulário, que sai por POST para terceiro).
- O Scorecard é somente leitura (medição, não portão).

## zizmor (auditoria de workflows, A34)

- Primeira execução: 2026-12-07, `zizmor 1.33.1`, sobre
  `.github/workflows/` (modo offline).
- Achados e correção:
  - `artipacked` (médio, 4 ocorrências): checkouts sem
    `persist-credentials: false` — **corrigido** em todos os jobs.
  - `template-injection` (informativo, 2 ocorrências, `uptime.yml`):
    `${{ steps.check.outputs.http_code }}` interpolado direto no
    `run:` — **corrigido**: o valor vai por variável de ambiente
    (`HTTP_CODE`) e o `run:` usa `$HTTP_CODE`.
- Após as correções, nova execução do zizmor: **0 achados**.

## O que este projeto NÃO protege (fora de escopo, declarado)

- **O FormSubmit**: o serviço recebe os dados dos formulários; o
  site não controla como ele armazena, protege ou descarta esses
  dados. A escolha do FormSubmit (gratuito, sem conta) é da cliente;
  a alternativa (backend próprio com LGPD) é evolução futura, não
  deste repositório.
- **O domínio `lafaiat.com`**: DNS/TLS vivem no registrador, fora do
  GitHub. O domínio está fora do ar desde 06/12 por esse motivo — a
  correção é ação do responsável pelo domínio, não do repositório. O
  monitor de uptime detecta e alerta.
- **O GitHub Pages**: a hospedagem é serviço de terceiro; a CSP é
  via `<meta>` (o Pages não permite headers customizados), então
  `frame-ancestors` não se aplica.

## Controles resumidos

Site estático · sem backend · sem segredo · formulários por POST
nativo ao FormSubmit (CSP `form-action` trava o destino) ·
validação de arquivo no navegador (PDF, 2 MB) · `textContent` para
toda mensagem (nunca `innerHTML` com dados) · CSP via `<meta>` ·
SRI no CDN · Gitleaks + CodeQL `security-extended` + Lychee +
Lighthouse no CI · SBOM CycloneDX por push/PR (Trivy fs) · actions
fixadas por SHA + `actions.lock` verificado no CI · branch
protection no `main` · zizmor limpo · uptime monitorado.

## Correção da auditoria de baseline v2.3 — 2026-12-07

- **A34 (`actions.lock`) — corrigido:** `.github/workflows/actions.lock`
  gerado a partir dos workflows + job `lockfile` no CI
  (`gh actions-lock --verify`, bloqueante).
- **THREAT-MODEL.md — corrigido:** este documento (não existia).
- **A21 (teste adversário) — corrigido:** `docs/TESTE-ADVERSARIO.md`
  com os vetores tentados e o resultado de cada um + testes
  executáveis em `tests/adversario.js` (Node puro, sem dependência
  externa — o DOM necessário é simulado no próprio teste; rodam no CI
  no job `test` e localmente com `node tests/adversario.js`).
- **A26 (plano de incidente) — corrigido:** `docs/INCIDENT-RESPONSE.md`.
- **A32 (Node 20 → 24.22.3) — corrigido:** `node-version: 24.22.3` no CI
  (o Node 20 atingiu fim de vida em 30/04/2026; 24.22.3 é o patch de
  segurança vigente, baseline v2.3 — atualizado de `22` em 09/12/2026,
  auditoria dupla passada 2, para o runtime ficar pinado na versão
  exata, igual aos demais repos do programa).
- **A32 (Node 24.22.3 → 24.24.0) — atualizado 10/12/2026 (auditoria dupla, baseline v2.7):**
  `node-version: 24.24.0` no CI (release de segurança de 09/dez/2026, 17 CVEs — os mínimos
  vigentes passaram a ser Node ≥ 22.24.0 / 24.24.0 / 26.15.0).
- **A39 (console silencioso) — corrigido:** job `console` no CI
  (09/12/2026, auditoria dupla passada 2 — o job faltou na passada 1).
  Serve os arquivos localmente (`python3 -m http.server`) e os abre no
  Chrome do runner via `scripts/console-check.mjs` (adaptado de
  radar-vivo): home, `/contato/` e `/blog/`, zero mensagens. O check é
  LOCAL de propósito — o site ao vivo está fora do ar (DNS estacionado,
  ver §Domínio); o job prova que os arquivos do repositório abrem com
  console silencioso.
- **A25 (SBOM) — corrigido:** job `sbom` no CI (Trivy fs, formato
  CycloneDX, artefato com retenção de 90 dias). Não há `package.json`,
  então `npm sbom` não se aplica — o SBOM cobre o conteúdo do
  repositório (HTML/CSS/JS e o `html-validate` transitório do CI não
  entra no SBOM; ver nota sobre o `npx` na tabela acima).
- **Licença proprietária — corrigido em 09/12/2026:** `LICENSE` proprietário adicionado (commit `41f1459`, resolução da auditoria dupla, frente 4); ver §Licença acima.
- **Scorecard — investigado:** os 4 checks abertos são por desenho
  ou por decisão (ver §OSSF Scorecard) — não é detecção desatualizada.


## Canary token — tripwire de detecção (A49, plantada 11/12/2026)

- **URL:** https://canarytokens.com/images/static/stuff/65ylrhdwrhppq5hc94w2gwuy9/index.html (tipo URL, nunca credencial)
- **Alerta:** victorduarterabelo@gmail.com — se a URL for acessada, um alerta vai para o e-mail de monitoramento.
