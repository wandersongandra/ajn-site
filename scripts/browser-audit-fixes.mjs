// Regression checks from the 08/12 visual review; never exercises a live form.
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const base = new URL(process.env.BASE_URL || 'http://127.0.0.1:4321');
assert.ok(['127.0.0.1', 'localhost'].includes(base.hostname), 'Use a local Astro preview.');
const browser = await chromium.launch({ headless: true });
let checks = 0;
function check(value, message) { checks += 1; assert.ok(value, message); }
const sizes = [[320, 568], [360, 640], [375, 667], [390, 844], [393, 700], [412, 732], [667, 375], [740, 320], [768, 1024], [844, 390], [1024, 600], [1440, 900], [1920, 1080]];
try {
  for (const [width, height] of sizes) {
    const context = await browser.newContext({viewport: {width, height}, reducedMotion: 'reduce', locale: 'pt-BR'});
    await context.route('**/*', route => route.request().method() === 'GET' && new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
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
        return !notice.hidden && notice.getBoundingClientRect().bottom <= r.top &&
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
        check(await source.evaluate(e => e.required && e.value === ''), 'Current contact form contract is unchanged');
        check(await page.locator('#contact-email').evaluate(e => parseFloat(getComputedStyle(e).fontSize) >= 16), '16px on mobile contact input');
        check(await page.locator('.contact-form__privacy a').evaluate(e => getComputedStyle(e).textDecorationLine.includes('underline')), 'Privacy link is visually distinct');
      }
    }
    await context.close();
  }

  const responsive = await browser.newContext({viewport:{width:860,height:850},reducedMotion:'reduce'});
  await responsive.route('**/*', route => new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort());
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
console.log(`Visual audit regressions PASS: ${checks} assertions.`);
