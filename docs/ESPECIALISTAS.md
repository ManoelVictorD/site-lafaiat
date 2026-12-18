# Especialistas por disciplina — site-lafaiat (A110/F93, 18/12/2026)

Camada adicional aos 9 auditores AUD-01–09 e à auditoria mecânica:
nenhum substitui o outro. Vereditos da passada de fechamento de
18/12/2026 (HEAD de partida `9a7afadb`), cada um com cadeia
referência → decisão → evidência; departamento sem superfície é
N/A justificado, nunca pulado.

| ID | Departamento | Veredito | Referência → decisão → evidência |
|---|---|---|---|
| ESP-01 | Produto/requisitos | PASSA | Vitrine private label com contato/candidatura → páginas institucionais + busca de marcas + formulários; evidência: site vivo no Pages e percurso exercido no gate visual |
| ESP-02 | Arquitetura de software | PASSA | Estático sem build, fronteiras HTML/CSS/JS por página → caminhos relativos servem raiz e subcaminho; evidência: docs/architecture.md e gate servindo em /site-lafaiat/ |
| ESP-03 | UX/UI/design system | PASSA | Editorial de moda → tokens próprios preto/marfim/caramelo, Poppins; evidência: docs/DESIGN.md e baselines olhadas nos 3 viewports |
| ESP-04 | Front-end | PASSA | JS próprio tipado (checkJs) e lintado, console zero, sem innerHTML; evidência: npm run lint/typecheck e job de console A39 |
| ESP-05 | Back-end/API | N/A | Sem servidor/API próprios — superfície inexistente; destino único FormSubmit com action fixa e CSP form-action |
| ESP-06 | Dados/BI | N/A | Sem dataset/dashboard — superfície inexistente; analytics desligado por padrão e validado (assets/js/analytics.js) |
| ESP-07 | Mobile | PASSA | Responsivo 390/768/1440 com menu hambúrguer, alvo de toque e foco; evidência: baselines mobile/tablet e axe nos 3 viewports. Sem PWA reivindicada (site institucional de visita única) |
| ESP-08 | Desktop | N/A | Sem app desktop empacotado — superfície inexistente |
| ESP-09 | IoT/embarcado | N/A | Sem firmware/hardware — superfície inexistente |
| ESP-10 | Cloud/DevOps/SRE | PASSA | Pages com HTTPS forçado, CI completo, custo zero, actions por SHA + actions.lock; evidência: workflows e docs/DOMINIO.md |
| ESP-11 | Segurança ofensiva | PASSA | Teste adversário de formulários (18 casos) + fuzz semeado de 20 mil iterações + ZAP baseline no endereço vivo; evidência: tests/adversario.js, tests/fuzz-forms.js, zap.yml |
| ESP-12 | Segurança defensiva/AppSec | PASSA | CSP restritiva sem CDN, frame-buster, CodeQL/Semgrep, gitleaks/TruffleHog, canário A49, security.txt ao vivo; evidência: CI e THREAT-MODEL |
| ESP-13 | Privacidade/LGPD/governança IA | PASSA | Coleta mínima via formulário com finalidade declarada, analytics desligado, sem IA própria; evidência: docs/analytics.md e THREAT-MODEL |
| ESP-14 | QA/testes todas camadas | PASSA | Unidade+adversário+fuzz, cobertura com threshold, mutação break 100%, axe, regressão visual 3 viewports, console zero; evidência: docs/MATRIZ-TESTES.md e scripts do piso |
| ESP-15 | Performance | PASSA | Budget de bytes medido +15% que reprova (scripts/perf-budget.json) e Lighthouse no CI; hero WebP e fontes locais enxutas |
| ESP-16 | Acessibilidade | PASSA | axe 0 violações em todos os impactos, contraste AA medido, teclado/foco/skip-link, reduced-motion; evidência: gate visual e docs/a11y-checklist.md |
| ESP-17 | Código limpo/higiene | PASSA | ESLint + tsc checkJs reais no CI, sem monolito de código, sem TODO órfão; evidência: job piso do ci.yml |
| ESP-18 | Documentação/DX | PASSA | README, DESIGN, DOMINIO, arquitetura, matriz de testes, threat model e incidente em pt-BR; evidência: docs/ |
| ESP-19 | Release/supply chain | PASSA | Lockfile npm, Dependabot com cooldown (Actions+npm), dependency review, SBOM, Socket, Scorecard, actions por SHA; evidência: CI e dependabot.yml |
| ESP-20 | Observabilidade/incidente | PASSA | Uptime a cada 6h no endereço vivo abrindo issue, ZAP semanal, runbook de incidente; evidência: uptime.yml, zap.yml, docs/INCIDENT-RESPONSE.md |
| ESP-21 | Dados/ML/IA | N/A | Sem modelo/ML/IA própria — superfície inexistente |
