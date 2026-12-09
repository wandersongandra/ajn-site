(() => {
  'use strict';

  const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
  const REQUEST_TIMEOUT_MS = 15 * 1000;
  const allowedExtensions = new Set(['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png']);

  function getFileError(file) {
    if (!file) return '';
    const extension = file.name?.split('.').pop()?.toLowerCase() || '';
    if (!allowedExtensions.has(extension)) return 'Escolha um arquivo PDF, DOC, DOCX, JPG ou PNG.';
    if (file.size > MAX_ATTACHMENT_BYTES) return 'O anexo deve ter no máximo 5 MB.';
    return '';
  }

  function isValidPhone(value) {
    const raw = value.trim();
    if (!/^\+?[0-9\s()-]+$/.test(raw)) return false;
    if (/[()]/.test(raw.replace(/\([0-9]+\)/g, ''))) return false;
    const digits = raw.replace(/[^0-9]/g, '');
    if (raw.startsWith('+')) {
      if (digits.startsWith('55')) return /^55[1-9]{2}\d{8,9}$/.test(digits);
      return /^[1-9]\d{7,14}$/.test(digits);
    }
    return /^[1-9]{2}\d{8,9}$/.test(digits);
  }

  function isSecureEndpoint(value) {
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password;
    } catch {
      return false;
    }
  }

  function createSubmissionId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `ajn-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }

  function setStatus(status, message, state) {
    status.textContent = message;
    status.dataset.state = state;
    status.focus();
  }

  document.querySelectorAll('[data-contact-form]').forEach((form) => {
    const status = form.querySelector('[data-contact-status]');
    const submit = form.querySelector('button[type="submit"]');
    const attachment = form.querySelector('input[type="file"]');
    const phone = form.querySelector('input[name="telefone"]');
    const source = form.querySelector('select[name="como_nos_conheceu"]');
    let submitting = false;
    let retrySubmissionId = '';
    let retrySnapshot = '';

    if (!status || !submit || !phone || !source) return;
    submit.disabled = false;
    phone.addEventListener('input', () => phone.setCustomValidity(''));
    const sourceErrorMessage = 'Selecione como você conheceu a AJN.';
    const showSourceError = () => {
      status.textContent = sourceErrorMessage;
      status.dataset.state = 'error';
    };
    source.addEventListener('invalid', () => {
      if (!source.value && form.querySelector(':invalid') === source) showSourceError();
    });
    source.addEventListener('change', () => {
      if (source.value && status.dataset.state === 'error' && status.textContent === sourceErrorMessage) {
        status.textContent = '';
        delete status.dataset.state;
      }
    });

    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (submitting) return;
      if (!source.value) {
        showSourceError();
        source.focus();
        return;
      }
      if (!form.checkValidity()) return;

      const honeypot = form.querySelector('input[name="website"]');
      if (honeypot?.value) {
        setStatus(status, 'Não foi possível enviar agora. Use o WhatsApp ou o e-mail da AJN.', 'error');
        return;
      }

      if (!isValidPhone(phone.value)) {
        const error = 'Informe um telefone com DDD e 10 ou 11 dígitos, ou um número internacional começando por +DDI.';
        phone.setCustomValidity(error);
        setStatus(status, error, 'error');
        phone.reportValidity();
        return;
      }

      const fileError = getFileError(attachment?.files?.[0]);
      if (fileError) {
        setStatus(status, fileError, 'error');
        attachment?.focus();
        return;
      }

      const endpoint = form.dataset.contactEndpoint || '';
      if (!isSecureEndpoint(endpoint)) {
        setStatus(status, 'O envio não está disponível neste momento. Use o WhatsApp ou o e-mail da AJN.', 'error');
        return;
      }

      const formData = new FormData(form);
      const submissionSnapshot = [...form.querySelectorAll('input, textarea, select')]
        .map((control) => `${control.name}\u0000${control.type === 'file'
          ? [...(control.files || [])].map((file) => `${file.name}:${file.size}:${file.lastModified || 0}`).join(',')
          : control.value}`)
        .join('\u0001');
      const submissionId = retrySubmissionId && retrySnapshot === submissionSnapshot
        ? retrySubmissionId
        : createSubmissionId();
      formData.append('submission_id', submissionId);
      retrySubmissionId = submissionId;
      retrySnapshot = submissionSnapshot;
      const controlsToRestore = [...form.querySelectorAll('input, textarea, select')]
        .filter((control) => !control.disabled);
      submitting = true;
      form.setAttribute('aria-busy', 'true');
      submit.disabled = true;
      controlsToRestore.forEach((control) => { control.disabled = true; });
      const originalLabel = submit.textContent;
      submit.textContent = 'Enviando…';
      setStatus(status, 'Enviando sua mensagem…', 'pending');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          body: formData,
          headers: { Accept: 'application/json' },
          credentials: 'omit',
          cache: 'no-store',
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('contact endpoint rejected the request');
        form.reset();
        retrySubmissionId = '';
        retrySnapshot = '';
        setStatus(status, 'Solicitação recebida para retorno pelos canais informados.', 'success');
        window.dispatchEvent(new CustomEvent('ajn:contact-form-submit'));
      } catch {
        setStatus(status, 'Não foi possível enviar agora. Seus dados permaneceram no formulário; tente o WhatsApp ou o e-mail da AJN.', 'error');
      } finally {
        clearTimeout(timeoutId);
        submitting = false;
        form.removeAttribute('aria-busy');
        submit.disabled = false;
        controlsToRestore.forEach((control) => { control.disabled = false; });
        submit.textContent = originalLabel;
      }
    });
  });
})();
