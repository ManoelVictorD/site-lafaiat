# Auditoria especializada — site-lafaiat (18/12/2026)

Nove auditores dedicados (AUD-01–09) sobre o fechamento das 21
falhas da auditoria mecânica de 18/12/2026 04:40, por ordem do
Manoel de corrigir toda falha sem exceção. PASSA = verificado com
evidência executável nesta passada; N/A só por superfície
inexistente, com motivo. HEAD de partida: `9a7afadb`.

| Auditor | Veredito | Evidência |
|---|---|---|
| AUD-01 design/personalidade | PASSA | Direção de arte própria (alfaiataria editorial, fio caramelo, Poppins) em docs/DESIGN.md; paleta da consultoria removida dos tokens; folha de contato = baselines home desktop/tablet/mobile olhadas, assinatura de layout institucional com foto de desfile, sem gêmeo recolhido |
| AUD-02 layout visual | PASSA | Screenshots 3 viewports (1440/768/390) olhados com rubrica: zero sobreposição, fora de card, corte ou overflow; gate `scripts/visual-check.mjs` reprova overflow e regressão >1% |
| AUD-03 UX/navegação | PASSA | Percurso exercido nos 3 viewports: menu mobile abre/fecha/Escape com foco, busca de marcas filtra e limpa, formulários com erro e carregando; navegação institucional própria do propósito (vitrine + contato) |
| AUD-04 acessibilidade/performance | PASSA | Relatório axe 0 violações em todos os impactos (home/portfólio/contato × 3 viewports), contraste AA medido nos tokens, budget numérico de bytes em scripts/perf-budget.json + Lighthouse no CI |
| AUD-05 front-end/código | PASSA | Console zero no gate visual e no job A39, sem innerHTML/eval (teste adversário estático), estados carregando/vazio/erro testados, dados extremos no fuzz de 20 mil iterações, lint e typecheck reais |
| AUD-06 back-end/API/dados/segurança | N/A | Superfície inexistente: site estático sem servidor/API/banco; o único destino é o FormSubmit (action fixa + CSP form-action), coberto pelo teste adversário e pelo THREAT-MODEL |
| AUD-07 full-stack/contratos | N/A | Superfície inexistente: sem integração front-back própria; contrato com o FormSubmit é o POST nativo testado estaticamente |
| AUD-08 arsenal/referências | PASSA | Cadeia referência → decisão → evidência em docs/DESIGN.md (editorial de moda, WCAG 2.2 AA, estados de UI, zero CDN, caminhos relativos), cada referência aplicada e conferida no código/render |
| AUD-09 cético | PASSA | Segunda verificação item a item das 21 classes com tentativas de refutação registradas abaixo; reauditoria focada no HEAD final como prova |

## AUD-09 — tentativas de refutação (18/12/2026)

- **"Coverage é de mentira?"** Não: vitest com threshold ratchet
  (linhas 98/funções 96/branches 91/statements 97) sobre o JS
  próprio inteiro, medido 98,12/96,66/91,11/97,80; o CI reprova
  abaixo do piso.
- **"Mutação é só nome?"** Não: 8 mutantes dirigidos aplicados em
  cópia temporária, 8 mortos pela suíte, break 100% no workflow
  semanal `mutacao.yml`.
- **"Axe/visual rodam de verdade?"** Sim: gate com Chromium real,
  baselines versionadas comparadas por pixelmatch, axe 0 violações,
  console escutado, estados exercidos clicando e preenchendo.
- **"Remover o CNAME quebra o site?"** Não: o domínio estava
  estacionado (DNS no parking, certificado inexistente provado pela
  API) e o github.io redirecionava para o parking; o site voltou ao
  ar no endereço do Pages com caminhos relativos. Procedimento de
  retorno em docs/DOMINIO.md.
- **"Estado carregando é decorativo?"** Não: trava o botão contra
  duplo envio, marca `aria-busy` e anuncia "Enviando…" — testado em
  unidade, no adversário e no navegador.
- **"A identidade continua emprestada?"** Não: grep da paleta
  removida volta vazio em CSS/HTML; tokens são só da L'Afaiat.

## Matriz de cobertura (estudo → aplicação)

Referência → decisão → evidência de cada item aplicado nesta
passada está em docs/DESIGN.md (matriz de cobertura) e na tabela
acima; nenhum item do estudo ficou só catalogado: piso de
qualidade, estados de UI, busca do portfólio, zero CDN e domínio
vivo entraram contemplados e inseridos agora com evidência.
