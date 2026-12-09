import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';

const code = await readFile('public/scripts/contact-form.js', 'utf8');

function setup({ responseOk = true, responseStatus, file = null, endpoint = 'https://forms.example.test/contact', honeypotValue = '', phoneValue = '31999999999', sourceValue = 'Busca do Google', pendingFetch = false, fakeTimeout = false } = {}) {
  const handlers = {};
  const calls = [];
  let resolveFetch;
  let rejectFetch;
  let timeoutCallback;
  const status = {
    dataset: {},
    textContent: '',
    focused: false,
    focus() { this.focused = true; },
  };
  const submit = { disabled: false, textContent: 'Enviar mensagem' };
  const attachment = { name: 'anexo', type: 'file', value: '', files: file ? [file] : [], disabled: false, focus() { this.focused = true; } };
  const phone = {
    name: 'telefone', type: 'tel', value: phoneValue, disabled: false,
    addEventListener(event, fn) { handlers['phone:' + event] = fn; },
    setCustomValidity(message) { this.error = message; },
    reportValidity() { this.reported = true; },
  };
  const controls = [
    { name: 'nome', type: 'text', value: 'Pessoa', disabled: false },
    { name: 'email', type: 'email', value: 'pessoa@example.test', disabled: false },
    phone,
    { name: 'como_nos_conheceu', type: 'select-one', value: sourceValue, disabled: false },
    attachment,
    { name: 'mensagem', type: 'textarea', value: 'Mensagem de teste', disabled: false },
  ];
  const honeypot = { value: honeypotValue };
  const form = {
    dataset: { contactEndpoint: endpoint },
    checkValidity() { return !phone.error; },
    addEventListener(type, handler) { handlers[type] = handler; },
    querySelector(selector) {
      if (selector === '[data-contact-status]') return status;
      if (selector === 'button[type="submit"]') return submit;
      if (selector === 'input[type="file"]') return attachment;
      if (selector === 'input[name="website"]') return honeypot;
      if (selector === 'input[name="telefone"]') return phone;
      return null;
    },
    querySelectorAll(selector) {
      return selector === 'input, textarea, select' ? controls : [];
    },
    setAttribute(name, value) { this[name] = value; },
    removeAttribute(name) { delete this[name]; },
    reset() { this.wasReset = true; },
  };
  const document = {
    querySelectorAll() { return [form]; },
  };
  const window = { dispatchEvent(event) { calls.push(['event', event.type]); } };
  const fetch = (...args) => {
    calls.push(['fetch', ...args]);
    if (pendingFetch) {
      return new Promise((resolve, reject) => {
        resolveFetch = resolve;
        rejectFetch = reject;
        args[1]?.signal?.addEventListener?.('abort', () => reject(new Error('request timed out')));
      });
    }
    const statusCode = responseStatus ?? (responseOk ? 202 : 500);
    return Promise.resolve({ ok: statusCode >= 200 && statusCode < 300, status: statusCode });
  };
  class FormData {
    constructor() { this.fields = controls.map(control => [control.name, control.value]); }
    append(name, value) { this.fields.push([name, value]); }
    get(name) { return this.fields.find(field => field[0] === name)?.[1] ?? null; }
    delete(name) { this.fields = this.fields.filter(field => field[0] !== name); }
  }
  class CustomEvent {
    constructor(type) { this.type = type; }
  }
  class AbortController {
    constructor() {
      this.signal = { addEventListener: (...listeners) => { this.abortListener = listeners[1]; } };
    }
    abort() { this.abortListener?.(); }
  }
  const setTimeoutImpl = fakeTimeout ? (callback) => { timeoutCallback = callback; return 1; } : setTimeout;
  const clearTimeoutImpl = fakeTimeout ? () => {} : clearTimeout;
  vm.runInNewContext(code, { document, window, fetch, FormData, CustomEvent, URL, Set, AbortController, setTimeout: setTimeoutImpl, clearTimeout: clearTimeoutImpl });
  return {
    handlers,
    calls,
    status,
    submit,
    form,
    honeypot,
    phone,
    resolveFetch: (value = { ok: responseOk }) => resolveFetch?.(value),
    triggerTimeout: () => timeoutCallback?.(),
    rejectFetch,
  };
}

test('envia multipart apenas para endpoint HTTPS e confirma resposta 2xx', async () => {
  const state = setup();
  let prevented = false;
  await state.handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(state.form.wasReset, true);
  assert.equal(state.status.dataset.state, 'success');
  assert.equal(state.status.focused, true);
  assert.match(state.status.textContent, /Solicitação recebida para retorno/);
  assert.deepEqual(state.calls.map(([type]) => type), ['fetch', 'event']);
});

test('preserva os dados e informa falha quando o receptor não aceita', async () => {
  const state = setup({ responseOk: false });
  await state.handlers.submit({ preventDefault() {} });
  assert.equal(state.form.wasReset, undefined);
  assert.equal(state.status.dataset.state, 'error');
  assert.equal(state.status.focused, true);
  assert.match(state.status.textContent, /não foi possível enviar/i);
});

test('trata 4xx, 429 e 5xx como falha sem falso sucesso', async () => {
  for (const responseStatus of [400, 429, 500, 503]) {
    const state = setup({ responseStatus });
    await state.handlers.submit({ preventDefault() {} });
    assert.equal(state.form.wasReset, undefined, `status ${responseStatus} não deve resetar o formulário`);
    assert.equal(state.status.dataset.state, 'error');
  }
});

test('não habilita envio para endpoint HTTP', async () => {
  const state = setup({ endpoint: 'http://forms.example.test/contact' });
  let prevented = false;
  await state.handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(state.calls.length, 0);
  assert.equal(state.status.dataset.state, 'error');
});

test('aceita anexo permitido quando o navegador informa MIME genérico', async () => {
  const state = setup({ file: { name: 'memorial.docx', type: 'application/octet-stream', size: 1 } });
  await state.handlers.submit({ preventDefault() {} });
  assert.equal(state.form.wasReset, true);
  assert.equal(state.status.dataset.state, 'success');
  assert.equal(state.calls.filter(([type]) => type === 'fetch').length, 1);
});

test('aceita extensão permitida quando o navegador informa MIME desconhecido', async () => {
  const state = setup({ file: { name: 'planta.png', type: 'application/x-ajustado', size: 1 } });
  await state.handlers.submit({ preventDefault() {} });
  assert.equal(state.form.wasReset, true);
  assert.equal(state.calls.filter(([type]) => type === 'fetch').length, 1);
});

test('bloqueia anexo fora da extensão permitida antes do fetch', async () => {
  const state = setup({ file: { name: 'payload.exe', type: 'application/octet-stream', size: 1 } });
  let prevented = false;
  await state.handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(state.calls.length, 0);
  assert.equal(state.status.dataset.state, 'error');
  assert.match(state.status.textContent, /PDF, DOC/);
});

test('bloqueia anexo acima de 5 MB antes do fetch', async () => {
  const state = setup({ file: { name: 'memorial.pdf', type: 'application/pdf', size: 5 * 1024 * 1024 + 1 } });
  await state.handlers.submit({ preventDefault() {} });
  assert.equal(state.calls.length, 0);
  assert.match(state.status.textContent, /5 MB/);
});

test('não envia quando o honeypot foi preenchido', async () => {
  const state = setup({ honeypotValue: 'bot-value' });
  let prevented = false;
  await state.handlers.submit({ preventDefault() { prevented = true; } });
  assert.equal(prevented, true);
  assert.equal(state.calls.length, 0);
  assert.equal(state.status.dataset.state, 'error');
});

test('impede dois envios concorrentes enquanto o primeiro aguarda o receptor', async () => {
  const state = setup({ pendingFetch: true });
  let secondPrevented = false;
  const firstEvent = { preventDefault() {} };
  const secondEvent = { preventDefault() { secondPrevented = true; } };
  const first = state.handlers.submit(firstEvent);
  await Promise.resolve();
  const second = state.handlers.submit(secondEvent);
  assert.equal(state.calls.filter(([type]) => type === 'fetch').length, 1);
  assert.equal(secondPrevented, true);
  state.resolveFetch({ ok: true });
  await first;
  await second;
  assert.equal(state.form.wasReset, true);
});

test('aborta receptor travado e devolve o formulário para nova tentativa', async () => {
  const state = setup({ pendingFetch: true, fakeTimeout: true });
  const first = state.handlers.submit({ preventDefault() {} });
  await Promise.resolve();
  state.triggerTimeout();
  await first;
  assert.equal(state.status.dataset.state, 'error');
  assert.equal(state.submit.disabled, false);
  assert.equal(state.form['aria-busy'], undefined);
});

test('reutiliza o identificador ao repetir o mesmo envio após timeout', async () => {
  const state = setup({ pendingFetch: true, fakeTimeout: true });
  const first = state.handlers.submit({ preventDefault() {} });
  await Promise.resolve();
  state.triggerTimeout();
  await first;

  const second = state.handlers.submit({ preventDefault() {} });
  await Promise.resolve();
  const fetchBodies = state.calls
    .filter(([type]) => type === 'fetch')
    .map(([, , options]) => options.body.fields);
  assert.equal(fetchBodies.length, 2);
  const ids = fetchBodies.map(fields => fields.find(([name]) => name === 'submission_id')?.[1]);
  assert.ok(ids[0]);
  assert.equal(ids[0], ids[1]);
  state.resolveFetch({ ok: true });
  await second;
});

test('aceita 204 sem origem de contato e não promete entrega de e-mail', async () => {
  const state = setup({ responseStatus: 204, sourceValue: '' });
  await state.handlers.submit({ preventDefault() {} });
  const body = state.calls[0][2].body;
  assert.equal(body.get('como_nos_conheceu'), null);
  assert.equal(state.form.wasReset, true);
  assert.equal(state.status.textContent, 'Solicitação recebida para retorno pelos canais informados.');
});

test('valida telefone com DDD ou +DDI e rejeita letras antes de consultar o receptor', async () => {
  for (const phoneValue of ['abc', '3199999ABCD', '00000000000', '98473-4545', '+00123456789', '(31 98473-4545']) {
    const state = setup({ phoneValue });
    await state.handlers.submit({ preventDefault() {} });
    assert.equal(state.calls.length, 0, phoneValue);
    assert.equal(state.phone.reported, true);
    assert.match(state.status.textContent, /DDD/);
  }
  for (const phoneValue of ['(31) 3847-3456', '(31) 98473-3456', '+55 (31) 98473-3456', '+44 20 7946-0958']) {
    const state = setup({ phoneValue });
    await state.handlers.submit({ preventDefault() {} });
    assert.equal(state.status.dataset.state, 'success', phoneValue);
  }
});
