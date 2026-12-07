# Teste adversário — site-lafaiat

Data: 2026-12-07 · Baseline v2.3 (A21) · Executor: teste automatizado
`tests/adversario.js` (17 testes, Node puro, sem dependências — o DOM
necessário é simulado no próprio teste com o módulo `vm`) — roda no
CI no job `test` e localmente com `node tests/adversario.js`.

O adversário aqui é quem preenche os formulários (contato e
candidatura) com dados hostis. O site não processa nada: os
formulários são POSTs nativos ao FormSubmit. O que se prova é que a
validação do navegador barra o que deve barrar, que o destino do
POST não pode ser desviado e que nenhum dado do usuário vira HTML
na página.

## Vetores executados (todos passam)

| # | Vetor | Resultado |
|---|---|---|
| 1 | E-mails válidos (`nome@exemplo.com`, `a.b+tag@sub.dominio.com.br`, `x@y.io`) | Seguro: passam (o controle positivo — o teste prova que o portão abre para quem deve). |
| 2 | E-mails inválidos (`sem-arroba`, `a@b`, `a@b.c`, `a b@c.com`, `@x.com`, `a@@b.com`, `a@`, vazio) | Seguro: bloqueiam o submit + `aria-invalid` no campo. |
| 3 | E-mail `a@b..com` (dois pontos no domínio) | **Documentado:** PASSA no regex do cliente. A validação do cliente é UX, não segurança — o FormSubmit e o destinatário veem o valor original. Limitação conhecida, não falha. |
| 4 | Telefone com menos de 8 dígitos / só letras / vazio | Seguro: bloqueia o submit. |
| 5 | Telefone válido (`31999999999`, `(31) 99999-9999`, `+55 31 99999-9999`) | Seguro: passa. |
| 6 | Campo obrigatório vazio (só espaços) | Seguro: bloqueia, foca o primeiro inválido e mostra o status de erro. |
| 7 | Currículo PDF válido (1 MB) | Seguro: passa. |
| 8 | Extensões hostis (`curriculo.exe`, `curriculo.pdf.exe`, `curriculo.pdf ` com espaço, `.doc`, `.pdf.zip`, sem nome, `.exe`) | Seguro: todas bloqueiam. |
| 9 | `.PDF` maiúsculo | Seguro: passa (o regex é case-insensitive). |
| 10 | MIME mentiroso (`application/x-msdownload`, `application/octet-stream`, `text/html`, `application/zip` com nome `.pdf`) | Seguro: bloqueia — nome E tipo são checados. |
| 11 | MIME vazio (navegador/SO sem MIME) | **Documentado:** passa de propósito — a extensão continua sendo exigida. |
| 12 | Arquivo acima de 2 MB / exatamente 2 MB | Seguro: acima bloqueia, exatamente 2 MB passa. |
| 13 | Currículo obrigatório sem anexo | Seguro: bloqueia. |
| 14 | Payload XSS nos campos de texto (`<script>alert(1)</script>`, `<img onerror>`) | Seguro: o texto vai para o FormSubmit via POST nativo; o `forms.js` só escreve mensagens fixas via `textContent`. Nada executa na página. |
| 15 | Estático: `forms.js` sem `innerHTML`/`eval`/`document.write`/`outerHTML` | Seguro: nenhum uso. |
| 16 | Estático: nenhum JS do site usa `innerHTML`/`eval`/`document.write` (inclui `lucide.min.js`) | Seguro: nenhum uso. |
| 17 | Estático: CSP com `form-action https://formsubmit.co` + `object-src 'none'` + `base-uri 'self'` nas 3 páginas com formulário | Seguro: presente nas 3 páginas. |
| 18 | Estático: os formulários apontam para `https://formsubmit.co/contato@lafaiat.com` via HTTPS | Seguro: os 2 formulários usam exatamente esse destino. |

## Achados

Nenhum vetor encontrou falha real. Duas limitações da validação
do cliente foram registradas como documentação (vetores 3 e 11) —
a validação do navegador é experiência da usuária, não fronteira
de segurança: quem recebe o e-mail deve continuar tratando o anexo
como não confiável, e o FormSubmit/antivírus do e-mail são as
outras camadas.

## Como rodar

```bash
node tests/adversario.js   # 17 testes
```

## Limitações (o que NÃO foi testado)

- O FormSubmit real nunca foi chamado: o teste prova o que o
  navegador envia e o que ele bloqueia antes do envio. O que o
  FormSubmit faz com o dado (armazenamento, antispam, entrega) é
  responsabilidade do serviço, fora do repositório.
- O comportamento real do navegador (FileList, `fakepath`) é
  simulado pelo stub — o stub imita o `value` de um file input com
  arquivo selecionado (`C:\fakepath\<nome>`).
