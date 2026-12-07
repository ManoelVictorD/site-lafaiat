# Resposta a incidentes — site-lafaiat

Data: 2026-12-07 · Baseline v2.3 (A26)

## Quem age

O site é da L'Afaiat (cliente) e é mantido por Manoel Victor
Duarte. Quem detecta, contém e registra é o mantenedor — e a
cliente (responsável pela empresa) é avisada sempre que o
incidente tocar nos formulários ou nos dados das candidatas. O
site é estático e sem backend — a maioria dos incidentes se
resolve com revert + novo deploy. O domínio (`lafaiat.com`) é
responsabilidade de quem administra o registrador, não do
repositório.

## Como detectar

- Monitor de uptime (a cada 6 h, abre issue quando o site não
  responde 200).
- CI vermelho, Dependabot, secret scanning ou CodeQL com alerta
  novo.
- A cliente avisando que o formulário não chega, que o site está
  fora do ar ou que o conteúdo está errado.
- E-mail da empresa recebendo anexo suspeito (executável
  disfarçado de PDF).

## Contenção (nesta ordem)

1. **Reverta o commit suspeito** (revert no `main` + push). O
   GitHub Pages republica em minutos.
2. **Se o formulário estiver desviado** (`action` trocada ou
   destino fora do FormSubmit): reverta imediatamente e confira a
   CSP (`form-action https://formsubmit.co`) — o navegador já
   bloqueia POST para outro destino, mas o revert tira o HTML
   ruim do ar.
3. **Se um anexo malicioso chegou por e-mail**: não abra o anexo;
   apague o e-mail da caixa de entrada e avise a cliente para
   fazer o mesmo. O anexo nunca é executado na máquina de quem
   recebe.
4. **Se o site estiver fora do ar**: confira o monitor de uptime
   e o status do GitHub Pages; se for DNS/TLS no registrador
   (caso conhecido desde 06/12), a ação é do responsável pelo
   domínio — avise-o com o diagnóstico do monitor.
5. **Se um segredo vazar num commit**: revogue-o na origem
   imediatamente (não basta apagar do repo).

## Classificação e prazo

| Severidade | Exemplo | Prazo para conter |
|---|---|---|
| Crítica | Formulário desviado (dados das candidatas indo para terceiro); site com phishing | Imediato (minutos) — e avisar a cliente na hora |
| Alta | Anexo malicioso recebido; site fora do ar em horário comercial | Até 4 h |
| Média | CI vermelho, alerta Dependabot, link quebrado | Até 24 h |
| Baixa | Documentação desatualizada, aviso de depreciação | Próxima janela de manutenção |

## Comunicação

- **A cliente é avisada em todo incidente crítico ou alto** —
  por ela passam os dados das candidatas (LGPD). Se houver dado
  pessoal de candidata exposto ou desviado, avalie a comunicação
  à ANPD e às titulares nos prazos legais e registre a avaliação
  na issue.
- Não há outros usuários finais a avisar.

## Registro (obrigatório — nenhum incidente some sem registro)

Abra uma issue no repositório com:

- data/hora (America/Sao_Paulo), como foi detectado, quem avisou;
- o que aconteceu (URLs, commits, prints — sem colar dados
  pessoais de candidatas nem anexos);
- contenção aplicada e horário de cada passo;
- causa raiz (quando conhecida) e correção aplicada (commit);
- o que muda para não repetir (teste, alerta, controle novo).

## Pós-incidente

- Rode o teste adversário (`node tests/adversario.js`) + a
  validação de HTML antes de republicar.
- Reavalie o `THREAT-MODEL.md` se o incidente revelar um vetor
  novo — o modelo de ameaça é atualizado, não arquivado.
