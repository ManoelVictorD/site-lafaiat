/* ==========================================================================
   L'Afaiat — validação dos formulários (contato e candidatura)
   A validação é feita no navegador antes do envio ao FormSubmit.
   Regras:
   - Campos obrigatórios preenchidos; e-mail em formato válido.
   - Currículo: somente PDF, no máximo 2 MB (o serviço aceita até 10 MB
     no total dos anexos; o limite de 2 MB é o prometido no formulário).
   Estados de UI (18/12/2026): erro por campo + status de erro com
   recuperação (foco no primeiro inválido); carregando no envio válido
   (botão desabilitado, aria-busy, status "Enviando…" com spinner, sem
   layout shift) para a visitante não enviar duas vezes nem achar que
   travou. O campo anti-spam "_honey" é ignorado aqui de propósito: se
   um robô o preencher, o FormSubmit descarta o envio silenciosamente.
   Tipos conferidos por `npm run typecheck` (tsc --noEmit, checkJs).
   ========================================================================== */
(function () {
  'use strict';

  var MAX_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

  /**
   * @param {HTMLInputElement | HTMLTextAreaElement} input
   * @param {string} message
   */
  function showError(input, message) {
    input.setAttribute('aria-invalid', 'true');
    var errorId = input.id + '-error';
    var error = document.getElementById(errorId);
    if (!error) {
      error = document.createElement('p');
      error.id = errorId;
      error.className = 'field-error';
      var field = input.closest('.field');
      if (field) field.appendChild(error);
    }
    error.textContent = message;
    var describedBy = (input.getAttribute('aria-describedby') || '')
      .split(' ')
      .filter(function (id) { return id && id !== errorId; });
    describedBy.push(errorId);
    input.setAttribute('aria-describedby', describedBy.join(' '));
  }

  /** @param {HTMLInputElement | HTMLTextAreaElement} input */
  function clearError(input) {
    input.removeAttribute('aria-invalid');
    var error = document.getElementById(input.id + '-error');
    if (error) error.remove();
  }

  /**
   * @param {HTMLInputElement | HTMLTextAreaElement} input
   * @returns {boolean}
   */
  function validateField(input) {
    var value = input.value.trim();

    if (input.type === 'file' && 'files' in input &&
        input.hasAttribute('required') &&
        (!input.files || input.files.length === 0)) {
      showError(input, 'Anexe seu currículo em PDF.');
      return false;
    }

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

    if (input.type === 'file' && 'files' in input &&
        input.files && input.files.length > 0) {
      var file = /** @type {FileList} */ (input.files)[0];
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

    clearError(input);
    return true;
  }

  /**
   * Estado carregando do envio válido: trava o botão (sem duplo envio),
   * marca aria-busy e anuncia "Enviando…" no status. O POST nativo ao
   * FormSubmit continua igual — isto é só retorno visual imediato.
   * @param {HTMLFormElement} form
   */
  function mostrarCarregando(form) {
    form.setAttribute('aria-busy', 'true');
    var botao = form.querySelector('button[type="submit"], input[type="submit"]');
    if (botao && 'disabled' in botao) {
      botao.disabled = true;
      botao.setAttribute('aria-disabled', 'true');
    }
    var status = /** @type {HTMLElement | null} */ (form.querySelector('.form-status'));
    if (status) {
      status.classList.remove('error');
      status.classList.add('carregando');
      status.hidden = false;
      status.textContent = '';
      var spinner = document.createElement('span');
      spinner.className = 'spinner';
      spinner.setAttribute('aria-hidden', 'true');
      status.appendChild(spinner);
      status.appendChild(document.createTextNode('Enviando… carregando, um instante.'));
    }
  }

  /** @param {HTMLFormElement | null} form */
  function initForm(form) {
    if (!form) return;

    var status = /** @type {HTMLElement | null} */ (form.querySelector('.form-status'));
    var fields = /** @type {Array<HTMLInputElement | HTMLTextAreaElement>} */ (
      Array.prototype.slice.call(
        form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="file"], textarea')
      )
    );

    fields.forEach(function (input) {
      input.addEventListener('input', function () { clearError(input); });
      input.addEventListener('change', function () { clearError(input); });
    });

    form.addEventListener('submit', function (event) {
      var firstInvalid = /** @type {HTMLInputElement | HTMLTextAreaElement | null} */ (null);

      fields.forEach(function (input) {
        if (!validateField(input) && !firstInvalid) firstInvalid = input;
      });

      if (firstInvalid) {
        event.preventDefault();
        if (status) {
          status.textContent = 'Confira os campos destacados e tente novamente.';
          status.classList.remove('carregando');
          status.classList.add('error');
          status.hidden = false;
        }
        /** @type {HTMLElement} */ (firstInvalid).focus();
        return;
      }

      /* Estado carregando + fallback do FormSubmit: o envio continua
         sendo o POST nativo, sem mudança no fluxo quando ele funciona.
         Se o serviço estiver fora do ar, o navegador mostra a página
         de erro e a visitante volta com "Voltar" — aí a nota de
         fallback já está visível, com e-mail e WhatsApp diretos. */
      mostrarCarregando(form);
      var fallback = /** @type {HTMLElement | null} */ (form.querySelector('.form-fallback'));
      if (fallback) {
        fallback.hidden = false;
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initForm(/** @type {HTMLFormElement | null} */ (document.getElementById('contato')));
    initForm(/** @type {HTMLFormElement | null} */ (document.getElementById('candidatura')));
  });

  /* Exporta para testes em Node (vitest/jsdom); no navegador não roda. */
  var mod = /** @type {any} */ (typeof module !== 'undefined' ? module : null);
  if (mod && mod.exports) {
    mod.exports = {
      MAX_FILE_BYTES: MAX_FILE_BYTES,
      validateField: validateField,
      initForm: initForm,
      mostrarCarregando: mostrarCarregando
    };
  }
})();
