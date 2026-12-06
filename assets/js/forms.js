/* ==========================================================================
   L'Afaiat — validação dos formulários (contato e candidatura)
   A validação é feita no navegador antes do envio ao FormSubmit.
   Regras:
   - Campos obrigatórios preenchidos; e-mail em formato válido.
   - Currículo: somente PDF, no máximo 2 MB (o serviço aceita até 10 MB
     no total dos anexos; o limite de 2 MB é o prometido no formulário).
   O campo anti-spam "_honey" é ignorado aqui de propósito: se um robô o
   preencher, o FormSubmit descarta o envio silenciosamente.
   ========================================================================== */
(function () {
  'use strict';

  var MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

  function showError(input, message) {
    input.setAttribute('aria-invalid', 'true');
    var errorId = input.id + '-error';
    var error = document.getElementById(errorId);
    if (!error) {
      error = document.createElement('p');
      error.id = errorId;
      error.className = 'field-error';
      input.closest('.field').appendChild(error);
    }
    error.textContent = message;
    var describedBy = (input.getAttribute('aria-describedby') || '')
      .split(' ')
      .filter(function (id) { return id && id !== errorId; });
    describedBy.push(errorId);
    input.setAttribute('aria-describedby', describedBy.join(' '));
  }

  function clearError(input) {
    input.removeAttribute('aria-invalid');
    var error = document.getElementById(input.id + '-error');
    if (error) error.remove();
  }

  function validateField(input) {
    var value = input.value.trim();

    if (input.hasAttribute('required') && value === '') {
      showError(input, 'Este campo é obrigatório.');
      return false;
    }

    if (input.type === 'email' && value !== '') {
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
      if (!emailOk) {
        showError(input, 'Informe um e-mail válido, como nome@exemplo.com.');
        return false;
      }
    }

    if (input.type === 'tel' && value !== '') {
      var digits = value.replace(/\D/g, '');
      if (digits.length < 8) {
        showError(input, 'Informe um telefone válido, com DDD.');
        return false;
      }
    }

    if (input.type === 'file' && input.files.length > 0) {
      var file = input.files[0];
      var nameOk = /\.pdf$/i.test(file.name);
      var typeOk = file.type === '' || file.type === 'application/pdf';
      if (!nameOk || !typeOk) {
        showError(input, 'O currículo precisa estar em PDF.');
        return false;
      }
      if (file.size > MAX_FILE_BYTES) {
        showError(input, 'O arquivo precisa ter no máximo 2 MB.');
        return false;
      }
    }

    if (input.type === 'file' && input.hasAttribute('required') && input.files.length === 0) {
      showError(input, 'Anexe seu currículo em PDF.');
      return false;
    }

    clearError(input);
    return true;
  }

  function initForm(form) {
    if (!form) return;

    var status = form.querySelector('.form-status');
    var fields = Array.prototype.slice.call(
      form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="file"], textarea')
    );

    fields.forEach(function (input) {
      input.addEventListener('input', function () { clearError(input); });
      input.addEventListener('change', function () { clearError(input); });
    });

    form.addEventListener('submit', function (event) {
      var firstInvalid = null;

      fields.forEach(function (input) {
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        event.preventDefault();
        if (status) {
          status.textContent = 'Confira os campos destacados e tente novamente.';
          status.classList.add('error');
          status.hidden = false;
        }
        firstInvalid.focus();
        return;
      }

      /* P3-09 — fallback do FormSubmit (mínimo e seguro): o envio
         continua sendo o POST nativo ao FormSubmit, sem nenhuma
         mudança no fluxo quando ele funciona. Se o serviço estiver
         fora do ar, o navegador mostra a página de erro e o usuário
         volta com "Voltar" — aí esta nota já está visível, com o
         e-mail e o WhatsApp diretos. Detectar a falha de outro
         jeito exigiria trocar o POST por fetch (muda redirect,
         autoresposta e upload de anexo do FormSubmit), por isso
         NÃO foi feito: risco maior que o benefício. */
      var fallback = form.querySelector('.form-fallback');
      if (fallback) {
        fallback.hidden = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initForm(document.getElementById('contato'));
    initForm(document.getElementById('candidatura'));
  });
})();
