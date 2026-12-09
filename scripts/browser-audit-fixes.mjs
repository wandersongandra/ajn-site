// Regression checks from the 08/12 visual review; never exercises a live form.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4321');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'Use a local Astro preview.');
const localGet = request => request.method() === 'GET' && new URL(request.url()).origin === base.origin;
const isolate = context => context.route('**/*', route => localGet(route.request()) ? route.continue() : route.abort());
const browser = await chromium.launch({ headless: true });
let checks = 0;
function check(value, message) { checks += 1; assert.ok(value, message); }
const sizes = [[320, 568], [360, 640], [375, 667], [390, 844], [393, 700], [412, 732], [667, 375], [740, 320], [768, 1024], [844, 390], [1024, 600], [1440, 900], [1920, 1080]];
// Os seletores limitam a matriz aos dois primeiros canais de orçamento, não ao CTA de serviços.
const quoteRoutes = [
  '/elaboracao-pgr/', '/elaboracao-pgr-pcmso/', '/emissao-ltcat/',
  '/orcamento-ltcat/', '/orcamento-pcmso/', '/servicos/pcmso-e-asos/',
];
const quoteSizes = [[360, 640], [360, 800], [390, 844], [412, 732], [412, 915], [1280, 800]];
const selectors = {
  '/': '.hero__actions a[data-contact-channel]',
  '/contato/': '.contact-page__quick-actions a[data-contact-channel]',
};
const results = { viewportStates: 0, quoteTargets: 0, keyboardMenu: 0, floatCollisionChecks: 0, delayedNotice: null };

async function assertQuoteTargets(page, path, profile) {
  const pair = page.locator(selectors[path] ?? '.service-early-cta--contextual a[data-contact-channel]');
  await pair.first().waitFor({ state: 'visible' });
  const geometry = await pair.evaluateAll(links => {
    const notice = document.getElementById('ajn-privacy-notice');
    const float = document.querySelector('.whatsapp-float');
    const bounds = [notice, float].filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden')
      .map(e => e.getBoundingClientRect());
    const headerBottom = Math.max(0, document.querySelector('#site-header').getBoundingClientRect().bottom);
    return links.map(link => {
      const r = link.getBoundingClientRect();
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      const noOverlap = bounds.every(b => r.right <= b.left || b.right <= r.left ||
        r.bottom <= b.top || b.bottom <= r.top);
      return { channel: link.dataset.contactChannel, y: r.y, bottom: r.bottom,
        accessible: !!(link.getAttribute('aria-label') || link.textContent.trim()),
        unobscured: noOverlap && r.top >= headerBottom && r.bottom <= innerHeight &&
          r.left >= 0 && r.right <= innerWidth && r.width >= 48 && r.height >= 48 && link.contains(hit) };
    });
  });
  check(geometry.length === 2 && geometry.some(g => g.channel === 'whatsapp') &&
    geometry.some(g => g.channel === 'contact_form_nav'), `${profile} ${path} expected WhatsApp and form`);
  for (const target of geometry) {
    check(target.accessible && target.unobscured, `${profile} ${path} unblocked named target: ${JSON.stringify(target)}`);
    results.quoteTargets++;
  }
}

async function verifyMobileMenu(page, profile) {
  const menu = page.locator('[data-menu-toggle]');
  await page.locator('#site-header .brand').focus();
  await page.keyboard.press('Tab');
  check(await menu.evaluate(e => {
    const box = e.getBoundingClientRect();
    return box.width >= 48 && box.height >= 48 && document.activeElement === e;
  }), `${profile}: keyboard reaches a 48×48 menu toggle`);
  await page.keyboard.press('Enter');
  check(await menu.getAttribute('aria-expanded') === 'true', `${profile}: Enter opens menu`);
  await page.keyboard.press('Tab');
  check(await page.locator('#primary-navigation a').first().evaluate(e => e === document.activeElement),
    `${profile}: Tab reaches menu links`);
  await page.keyboard.press('Escape');
  check(await menu.evaluate(e => document.activeElement === e && e.getAttribute('aria-expanded') === 'false'),
    `${profile}: Escape closes menu and restores focus`);
  results.keyboardMenu++;
}

async function runQuoteMatrix() {
  for (const [width, height] of quoteSizes) {
    for (const path of ['/', '/contato/', ...quoteRoutes]) {
      const profile = `${width}×${height}`;
      const context = await browser.newContext({ viewport: { width, height }, reducedMotion: 'reduce', locale: 'pt-BR' });
      await isolate(context);
      const page = await context.newPage();
      const response = await page.goto(new URL(path, base).href, { waitUntil: 'load' });
      check(response?.ok(), `${profile} ${path} HTTP success`);
      await page.evaluate(() => document.fonts.ready);
      const notice = page.locator('#ajn-privacy-notice');
      const float = page.locator('.whatsapp-float');
      for (const initial of [true, false]) {
        const state = initial ? 'before choice' : 'after reject';
        check(await notice.isVisible() === initial, `${profile} ${path} ${state}: privacy visibility`);
        check(initial ? await float.isHidden() :
          (await float.isVisible() || await float.getAttribute('data-contact-obstructed') === ''),
          `${profile} ${path} ${state}: float visibility`);
        check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth),
          `${profile} ${path} ${state}: no horizontal overflow`);
        await assertQuoteTargets(page, path, `${profile} ${state}`);
        if (width <= 1100 && path === '/') {
          await verifyMobileMenu(page, `${profile} ${state}`);
        }
        if (initial) {
          // Tab from the last footer action: floating links are not the next focus target.
          const unreachable = await page.evaluate(() => {
            const control = document.querySelector('.whatsapp-float');
            control.focus({ preventScroll: true });
            return document.activeElement !== control &&
              [...document.querySelectorAll('.social-rail a')].every(a => !a.getClientRects().length);
          });
          check(unreachable, `${profile} ${path}: the hidden float cannot receive focus`);
          const lastFooterAction = page.locator('footer :is(a[href], button):visible').last();
          await lastFooterAction.focus();
          await page.keyboard.press('Tab');
          check(await page.evaluate(() => !document.activeElement?.closest('.whatsapp-float, .social-rail')),
            `${profile} ${path}: Tab cannot land in a hidden floating action`);
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await page.locator('[data-privacy-reject]').click();
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
        }
        results.viewportStates++;
      }
      await context.close();
    }
  }
}

async function verifyFloatCollision() {
  for (const choice of ['reject', 'accept']) {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    await isolate(context);
    const page = await context.newPage();
    await page.goto(new URL('/contato/', base).href, { waitUntil: 'load' });
    const submit = page.locator('.contact-form button[type=submit]');
    if (await submit.count()) {
      await page.locator(`[data-privacy-${choice}]`).click();
      const float = page.locator('.whatsapp-float');
      await float.waitFor({ state: 'visible', timeout: 4000 });
      const startingScroll = await page.evaluate(() => scrollY);
      await submit.evaluate(e => {
        const float = document.querySelector('.whatsapp-float').getBoundingClientRect();
        const control = e.getBoundingClientRect();
        window.scrollBy({ top: control.top - float.top, behavior: 'instant' });
      });
      await page.waitForFunction(() => document.querySelector('.whatsapp-float').hasAttribute('data-contact-obstructed'), null, { timeout: 4000 });
      check(await float.isHidden(), `${choice}: float is hidden over the contact submit target`);
      check(await submit.evaluate(e => {
        const a = e.getBoundingClientRect();
        const b = document.querySelector('.whatsapp-float').getBoundingClientRect();
        const x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2;
        const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2;
        return a.right > b.left && a.bottom > b.top && e.contains(document.elementFromPoint(x, y));
      }), `${choice}: the intersecting part of submit remains clickable`);
      await page.evaluate(top => window.scrollTo({ top, behavior: 'instant' }), startingScroll);
      await float.waitFor({ state: 'visible', timeout: 4000 });
      check(await float.evaluate(e => getComputedStyle(e).position === 'fixed'),
        `${choice}: float is restored when it no longer intersects`);
      results.floatCollisionChecks++;
    }
    await context.close();
  }
}

async function runDelayedNotice() {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 }, reducedMotion: 'no-preference' });
  await context.addInitScript(() => {
    window.auditLayoutShifts = [];
    new PerformanceObserver(list => {
      for (const entry of list.getEntries()) {
        if (!entry.hadRecentInput) window.auditLayoutShifts.push(entry.value);
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  await context.route('**/*', async route => {
    const request = route.request();
    if (!localGet(request)) return route.abort();
    if (new URL(request.url()).pathname === '/scripts/privacy-notice.js') {
      await new Promise(resolve => setTimeout(resolve, 2400));
    }
    return route.continue();
  });
  const page = await context.newPage();
  await page.goto(base.href, { waitUntil: 'commit' });
  const notice = page.locator('#ajn-privacy-notice');
  const main = page.locator('#conteudo-principal');
  await main.waitFor({ state: 'visible' });
  check(await notice.isHidden(), 'The first main measurement precedes the delayed notice');
  const before = await main.evaluate(e => e.getBoundingClientRect().y);
  await notice.waitFor({ state: 'visible' });
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const after = await main.evaluate(e => e.getBoundingClientRect().y);
  const cls = await page.evaluate(() => window.auditLayoutShifts.reduce((total, x) => total + x, 0));
  results.delayedNotice = { before, after, cls };
  check(cls < .05 && Math.abs(after - before) < .01,
    `360×780, delay 2400ms: expected unchanged main and CLS < 0.05; measured ${JSON.stringify(results.delayedNotice)}`);
  await context.close();
}

try {
  await runDelayedNotice();
  await runQuoteMatrix();
  await verifyFloatCollision();
  for (const [width, height] of sizes) {
    const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce', locale: 'pt-BR'});
    await isolate(context);
    const page = await context.newPage();
    const load = async path => {
      const response = await page.goto(new URL(path, base).href, { waitUntil: 'load' });
      check(response?.status() === 200, `${path}: HTTP 200`);
      await page.evaluate(() => document.fonts.ready);
    };
    const fits = () => page.evaluate(() => {
      const n = document.getElementById('ajn-privacy-notice');
      const r = n.getBoundingClientRect();
      const buttons = [...n.querySelectorAll('button:not([hidden])')];
      return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth &&
        buttons.length === 3 && buttons.every(b => {
          const box = b.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return box.height >= 44 && box.top >= r.top && box.bottom <= r.bottom && b.contains(hit);
        });
    });
    await load('/');
    check(await fits(), `Consent buttons and panel fit at ${width}×${height}`);
    if ((width <= 600 && height <= 780) || height <= 460) {
      const firstVisitCta = page.locator('.hero a[href="/contato/"]').first();
      check(await firstVisitCta.evaluate(e => {
        e.scrollIntoView({ block: 'center', behavior: 'instant' });
        const r = e.getBoundingClientRect();
        const notice = document.getElementById('ajn-privacy-notice');
        return !notice.hidden && r.bottom <= notice.getBoundingClientRect().top &&
          e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)) &&
          !window.gtag;
      }), `${width}×${height}: homepage contact CTA remains usable without choosing cookies`);
      await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    }
    if (width === 390 && height === 844) {
      check(await page.locator('.hero a[href="/contato/"]').first().evaluate(e => {
        const r = e.getBoundingClientRect();
        return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
      }), '390×844: homepage contact CTA must stay clickable');
    }
    const cardsHome = page.locator('.home-services-grid');
    check(await cardsHome.getByRole('link', { name: /Ver serviço/ }).count() === 6,
      'Home service links retain the accessible visible call to action');
    await page.locator('[data-privacy-customize]').click();
    check(await fits(), `Personalization actions fit at ${width}×${height}`);
    await page.keyboard.press('Escape');
    check(await page.locator('[data-privacy-customize]').evaluate(e => e === document.activeElement), 'Escape restores focus');
    await page.locator('[data-privacy-reject]').click();
    check(!(await page.locator('#ajn-privacy-notice').isVisible()), 'Reject hides notice');
    if (width === 390) {
      for (const route of ['/servicos/projetos-de-combate-a-incendio-e-panico-ppcip/', '/inspecoes-seguranca-do-trabalho/']) {
        await load(route);
        check(!(await page.locator('#ajn-privacy-notice').isVisible()), 'Reject persists on navigation');
        check(await page.locator('.service-early-cta a').evaluate(e => {
          const r = e.getBoundingClientRect();
          return e.getAttribute('href') === '/contato/' && r.top >= 0 && r.bottom <= innerHeight;
        }), `${route}: mobile quote CTA is in the first viewport`);
      }
      await load('/servicos/');
      check(await page.locator('#service-catalog-grid').getByRole('link', { name: /Ver detalhes/ }).count() === 13,
        'Catalog cards retain their accessible visible call to action');
      await load('/contato/');
      if (await page.locator('[data-contact-form]').count()) {
        const source = page.locator('#contact-source');
        check(await source.evaluate(e => e.required && e.value === '' && e.validity.valueMissing), 'Lead source requires an explicit selection');
        check(await page.locator('#contact-email').evaluate(e => parseFloat(getComputedStyle(e).fontSize) >= 16), '16px on mobile contact input');
        check(await page.locator('.contact-form__privacy a').evaluate(e => getComputedStyle(e).textDecorationLine.includes('underline')), 'Privacy link is visually distinct');
      }
    }
    await context.close();
  }

  const responsive = await browser.newContext({viewport:{width:860,height:850},reducedMotion:'reduce'});
  await isolate(responsive);
  const page = await responsive.newPage();
  await page.goto(base.href, { waitUntil: 'load' });
  await page.locator('[data-privacy-reject]').click();
  for (let width = 850; width <= 900; width++) {
    await page.setViewportSize({ width, height: 850 });
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 3), `No home overflow at ${width}px`);
  }
  await responsive.close();
} finally {
  await browser.close();
}
console.log(`Visual audit regressions PASS: ${checks} assertions. ${JSON.stringify(results)}`);
