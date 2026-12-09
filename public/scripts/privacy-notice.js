/* Consentimento de análise GA4: sem tag, rede ou cookies de análise antes do aceite. */
(() => {
  'use strict';
  const KEY = 'ajn-cookie-preferences-v2';
  const DAYS = 180 * 86400000;
  const notice = document.getElementById('ajn-privacy-notice');
  if (!notice) return;
  const id = /^G-[A-Z0-9]{6,20}$/.test(notice.dataset.ga4Id || '') ? notice.dataset.ga4Id : '';
  const channels = new Set(['whatsapp', 'phone', 'email', 'contact_form_nav']);
  const placements = new Set([
    'hero_primary', 'hero_secondary', 'service_footer', 'service_sidebar',
    'floating_button', 'social_rail', 'site_footer', 'contact_header', 'contact_info', 'contact_footer',
  ]);
  const serviceIds = new Set(['geral', 'pgr', 'pgr_pcmso', 'ltcat', 'pcmso']);

  // O caminho canônico é dado estático do build, não a URL/referrer do visitante.
  const pagePath = (() => {
    try {
      const url = new URL(document.querySelector('link[rel="canonical"]')?.getAttribute('href'));
      const path = url.pathname === '/' ? '/' : url.pathname.replace(/\/+$/, '') + '/';
      return url.protocol === 'https:' && /^\/(?:[a-z0-9-]+\/)*$/.test(path) ? path : '';
    } catch {
      return '';
    }
  })();
  const options = notice.querySelector('[data-privacy-options]');
  const checkbox = notice.querySelector('[data-privacy-analytics]');
  const accept = notice.querySelector('[data-privacy-accept]');
  const reject = notice.querySelector('[data-privacy-reject]');
  const customize = notice.querySelector('[data-privacy-customize]');
  const save = notice.querySelector('[data-privacy-save]');
  const reopen = document.querySelectorAll('[data-privacy-open]');
  let enabled = false;
  let loaded = false;
  let chosen = null;
  let returnFocus = null;
  let preferencesOpen = false;

  // Após a escolha, preserve a área de clique de CTAs e campos enquanto a página rola.
  // Ocultar com visibility mantém a caixa do atalho disponível para a próxima medição.
  function protectContactTargets() {
    const floats = [...(document.querySelectorAll?.('.whatsapp-float, .social-rail') ?? [])];
    if (!floats.length || typeof window.requestAnimationFrame !== 'function') return;
    const targets = document.querySelectorAll(
      'main :is(a[data-contact-channel], a.button, .contact-form input:not([hidden]), .contact-form select, .contact-form textarea, .contact-form button), footer :is([data-contact-channel], [data-privacy-open])'
    );
    let frame = 0;
    function schedule() {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!notice.hidden) return;
        const obstacles = Array.from(targets, element => element.getBoundingClientRect())
          .filter(rect => rect.width > 0 && rect.height > 0 && rect.top < innerHeight && rect.bottom > 0);
        const geometry = floats.map(element => element.getBoundingClientRect());
        floats.forEach((element, index) => {
          const box = geometry[index];
          const overlaps = box.width > 0 && box.height > 0 && obstacles.some(rect =>
            box.left < rect.right + 4 && box.right > rect.left - 4 &&
            box.top < rect.bottom + 4 && box.bottom > rect.top - 4
          );
          element.toggleAttribute('data-contact-obstructed', overlaps);
        });
      });
    }
    window.addEventListener('scroll', schedule, { passive: true, capture: true });
    window.addEventListener('resize', schedule);
    document.addEventListener('focusin', schedule);
    new MutationObserver(schedule).observe(notice, { attributeFilter: ['hidden'] });
    if (typeof ResizeObserver === 'function') new ResizeObserver(schedule).observe(document.body);
    schedule();
  }

  function getChoice() {
    try {
      const item = JSON.parse(window.localStorage.getItem(KEY) || 'null');
      if (!item || item.version !== 2 || item.ga4Id !== id || typeof item.analytics !== 'boolean' ||
          !Number.isFinite(item.at) || item.at > Date.now() || Date.now() - item.at >= DAYS) return null;
      return item.analytics;
    } catch { return null; }
  }
  function persist(value) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify({ version: 2, ga4Id: id, analytics: value, at: Date.now() }));
    } catch { /* Navegação privada: preferência apenas na página atual. */ }
  }
  function removeKnownAnalyticsCookies() {
    const names = document.cookie.split(';').map((entry) => entry.trim().split('=')[0])
      .filter((name) => /^_ga(?:_|$)/.test(name));
    const host = window.location.hostname;
    const domains = ['', host, '.' + host, '.ajnengenharia.com.br'];
    for (const name of names) {
      for (const domain of domains) {
        document.cookie = name + '=; Max-Age=0; Path=/; SameSite=Lax' + (domain ? '; Domain=' + domain : '');
      }
    }
  }
  function loadAnalytics() {
    if (loaded || !id || !enabled || !pagePath) return;
    loaded = true;
    window['ga-disable-' + id] = false;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: pagePath,
      page_referrer: '',
      ignore_referrer: true,
      send_page_view: false
    });
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
    document.head.appendChild(tag);
  }
  function commit(value) {
    const previous = enabled;
    enabled = value === true;
    chosen = enabled;
    persist(enabled);
    notice.hidden = true;
    notice.removeAttribute?.('data-privacy-expanded');
    options.hidden = true;
    save.hidden = true;
    accept.hidden = false;
    preferencesOpen = false;
    let shouldReload = false;
    if (enabled) loadAnalytics();
    else {
      if (id) window['ga-disable-' + id] = true;
      removeKnownAnalyticsCookies();
      shouldReload = previous && loaded;
    }
    focusAfterDecision();
    if (shouldReload) window.location.reload();
  }
  function focusReturnTarget({ allowInsideNotice = false } = {}) {
    const target = returnFocus;
    returnFocus = null;
    if (!target || target.isConnected === false) return false;
    const insideNotice = typeof notice.contains === 'function' && notice.contains(target);
    if (!allowInsideNotice && insideNotice) return false;
    target.focus();
    return true;
  }
  function focusAfterDecision() {
    if (focusReturnTarget()) return;
    const main = document.getElementById?.('conteudo-principal') ?? document.querySelector?.('main');
    if (main && typeof main.focus === 'function') main.focus();
  }
  function openPreferences(trigger) {
    notice.setAttribute?.('data-privacy-expanded', '');
    if (trigger && typeof trigger.focus === 'function') returnFocus = trigger;
    notice.hidden = false;
    options.hidden = false;
    save.hidden = false;
    accept.hidden = true;
    checkbox.checked = chosen === true;
    preferencesOpen = true;
    save.focus();
  }
  function closePreferences() {
    const hasStoredChoice = chosen !== null;
    options.hidden = true;
    save.hidden = true;
    accept.hidden = false;
    if (hasStoredChoice) notice.hidden = true;
    notice.removeAttribute?.('data-privacy-expanded');
    preferencesOpen = false;
    focusReturnTarget({ allowInsideNotice: !hasStoredChoice });
  }
  function focusInitialControl() {
    const active = document.activeElement;
    if (active && active !== document.body && active !== document.documentElement) return;
    reject?.focus({ preventScroll: true });
  }
  protectContactTargets();
  const stored = getChoice();
  if (stored === null) {
    notice.hidden = false;
    focusInitialControl();
  } else {
    chosen = stored;
    enabled = stored;
    if (enabled) loadAnalytics();
  }
  // Eventos do feed só chegam ao GA4 após consentimento ativo.
  // O componente não conhece nem chama serviços de análise diretamente.
  window.addEventListener('ajn:instagram-outbound', (event) => {
    if (!enabled || !loaded || !id || window['ga-disable-' + id] === true ||
        typeof window.gtag !== 'function') return;
    const detail = event.detail;
    if (!detail || typeof detail.contentId !== 'string' ||
        !/^(?:[A-Za-z0-9_-]{5,32}|profile)$/.test(detail.contentId) ||
        detail.placement !== 'home_editorial') return;
    window.gtag('event', 'instagram_outbound_click', {
      content_id: detail.contentId,
      content_type: detail.contentType === 'reel' ? 'reel' : 'post',
      placement: 'home_editorial',
    });
  });

  // Mede somente a confirmação HTTP positiva do receptor, sem dados do formulário.
  window.addEventListener('ajn:contact-form-submit', () => {
    if (!enabled || !loaded || !id || window['ga-disable-' + id] === true ||
        typeof window.gtag !== 'function') return;
    window.gtag('event', 'contact_form_submit', {
      page_path: pagePath,
    });
  });

  // Conta a intenção de contato sem transmitir telefone, e-mail nem URL externa.
  // Links continuam funcionando normalmente, inclusive se a análise for rejeitada.
  document.addEventListener('click', (event) => {
    if (!enabled || !loaded || !id || window['ga-disable-' + id] === true ||
        typeof window.gtag !== 'function') return;
    const target = event.target;
    const anchor = target?.closest?.('a[data-contact-channel]') ?? target?.parentElement?.closest?.('a[data-contact-channel]');
    const { contactChannel: channel, contactPlacement: placement, contactService: serviceId } = anchor?.dataset ?? {};
    if (!channels.has(channel) || !placements.has(placement) || !serviceIds.has(serviceId)) return;
    window.gtag('event', 'contact_channel_click', {
      channel,
      placement,
      service_id: serviceId,
      page_path: pagePath,
    });
  });

  accept?.addEventListener('click', () => commit(true));
  reject?.addEventListener('click', () => commit(false));
  customize?.addEventListener('click', (event) => openPreferences(event?.currentTarget));
  save?.addEventListener('click', () => commit(checkbox.checked));
  reopen.forEach((button) => button.addEventListener('click', (event) => openPreferences(event?.currentTarget)));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !preferencesOpen) return;
    event.preventDefault();
    closePreferences();
  });
})();
