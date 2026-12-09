import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { extractScriptElements, getHtmlAttributeValue, hasExactHtmlAttribute, isJsonLdScript } from './security-html.mjs';
import { cspSourcesEqual, cspSourceIsExact, isAllowedResourceUrl } from './hosting-policy.mjs';

const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const config = await readFile('public/.htaccess', 'utf8');
const header = (name) => config.match(new RegExp('^\\s*Header always set ' + name + ' "([^"]+)"', 'm'))?.[1] ?? '';
const enforced = header('Content-Security-Policy');
const reportOnly = header('Content-Security-Policy-Report-Only');

check(Boolean(enforced), 'A CSP atualmente enforced deve ser preservada.');
check(Boolean(reportOnly), 'A CSP candidata deve permanecer em Report-Only.');
check(cspSourcesEqual(enforced, 'img-src', ["'self'", 'data:', 'https://www.google-analytics.com', 'https://region1.google-analytics.com']),
	'CSP enforced não deve liberar imagens em qualquer origem HTTPS.');
check(cspSourcesEqual(reportOnly, 'default-src', ["'self'"]) &&
	cspSourcesEqual(reportOnly, 'script-src', ["'self'", 'https://www.googletagmanager.com']), 'CSP candidata deve restringir default/script a self.');
check(cspSourcesEqual(reportOnly, 'form-action', ["'self'"]) &&
	cspSourcesEqual(reportOnly, 'img-src', ["'self'", 'data:', 'https://www.google-analytics.com', 'https://region1.google-analytics.com']), 'CSP candidata deve restringir forms e imagens.');
check(cspSourcesEqual(reportOnly, 'connect-src', ["'self'", 'https://www.google-analytics.com', 'https://region1.google-analytics.com', 'https://api.opengscgandra.tech']),
  'CSP candidata deve permitir somente GA4 e o endpoint de contato AJN aprovado.');
check(cspSourcesEqual(reportOnly, 'style-src', ["'self'"]) &&
	cspSourcesEqual(reportOnly, 'font-src', ["'self'"]),
	'CSP candidata deve manter estilos e fontes em origem própria.');
check(cspSourcesEqual(reportOnly, 'base-uri', ["'self'"]) &&
	cspSourcesEqual(reportOnly, 'object-src', ["'none'"]) &&
	cspSourcesEqual(reportOnly, 'frame-ancestors', ["'none'"]), 'CSP candidata deve restringir objetos, frames e base URI.');
check(!cspSourceIsExact(reportOnly, 'script-src', "'unsafe-inline'") &&
	!cspSourceIsExact(reportOnly, 'script-src', "'unsafe-eval'"),
	'CSP candidata não pode liberar scripts inline ou eval.');
check(cspSourcesEqual(reportOnly, 'style-src-attr', ["'unsafe-inline'"]),
	'A exceção deve ficar limitada aos atributos de estilo existentes.');
check(!/(?:^|;)\s*report-(?:uri|to)\s/i.test(reportOnly), 'Não declare collector CSP inexistente.');
check(/Strict-Transport-Security "max-age=300"/.test(config), 'HSTS candidate deve começar em 300 segundos.');
check(!/Strict-Transport-Security[^\r\n]*(?:includeSubDomains|preload)/i.test(config),
	'Não usar includeSubDomains/preload sem auditoria específica.');
check(/RewriteRule \^ https:\/\/ajnengenharia\.com\.br%\{REQUEST_URI\} \[R=301,L,NE\]/.test(config),
	'O redirecionamento de www para o host canônico deve ser permanente após homologação.');

// Interpret the actual Apache path predicates instead of merely searching for TTLs.
const rules = [...config.matchAll(/<If "%\{REQUEST_URI\} =~ m#([^#]+)#">([\s\S]*?)<\/If>/g)].map(([, pattern, block]) => {
	const [, table, policy] = block.match(/Header (always|onsuccess) set Cache-Control "([^"]+)"/) ?? [];
	const otherTable = table === 'always' ? 'onsuccess' : 'always';
	return {
		matches: new RegExp(pattern), policy, table,
		resets: block.includes('Header ' + otherTable + ' unset Cache-Control'),
		disablesExpires: /<IfModule mod_expires\.c>\s*ExpiresActive Off\s*<\/IfModule>/.test(block),
	};
});
check(rules.length === 2 && rules.every(rule => rule.resets), 'Cabeçalhos de cache devem ter exatamente dois escopos explícitos.');
check(rules.every(rule => rule.disablesExpires), 'As políticas explícitas de cache devem desativar Expires herdado.');
check((config.match(/^\s*Header [^\r\n]*set Cache-Control "/gm) ?? []).length === 2, 'Não aplicar cache longo fora das regras segmentadas.');
check(/^FileETag MTime Size$/m.test(config), 'Scripts revalidados precisam de ETag.');
const cacheFor = path => rules.filter(rule => rule.matches.test(path)).map(rule => rule.policy).join('|');
const revalidate = 'public, max-age=0, must-revalidate';
const immutable = 'public, max-age=31536000, immutable';
check(rules.find(rule => rule.policy === immutable)?.table === 'onsuccess',
	'Cache imutável só pode ser aplicado a assets válidos, nunca às respostas de erro.');
for (const p of ['/_astro/index.AbCd1234.css', '/_astro/index.AbCd1234Ef56.css']) {
	check(cacheFor(p) === immutable, 'Asset com fingerprint válido deve receber cache imutável: ' + p);
}
for (const p of ['/index.html', '/', '/contato/', '/scripts/plain.css', '/_astro/main.css', '/_astro/index.abcdefgh.html', '/images/exemplo.AbCd1234.webp']) {
	check(cacheFor(p) === '', 'Esta URL não deve receber cache imutável nem regra de scripts: ' + p);
}
for (const f of await readdir('dist/scripts')) {
	if (f.endsWith('.js')) check(cacheFor('/scripts/' + f) === revalidate, 'Script público deve revalidar: ' + f);
}
const fingerprinted = await readdir('dist/_astro');
for (const f of fingerprinted) check(cacheFor('/_astro/' + f) === immutable, 'Asset fingerprintado sem regra imutável: ' + f);
const expectedScripts = new Map();
for (const name of ['header', 'privacy-notice', 'contact-form']) {
	const pathname = '/scripts/' + name + '.js';
	const bytes = await readFile('dist' + pathname);
	expectedScripts.set(pathname, createHash('sha256').update(bytes).digest('hex').slice(0, 16));
}
const observedScripts = new Set();

async function walk(directory) {
	const entries = await readdir(directory, { withFileTypes: true });
	const files = [];
	for (const entry of entries) {
		const filepath = join(directory, entry.name);
		if (entry.isDirectory()) files.push(...await walk(filepath));
		else if (/\.(html|css)$/.test(entry.name)) files.push(filepath);
	}
	return files;
}

const artifacts = await walk('dist').catch(() => []);
const htmlFiles = artifacts.filter(filepath => filepath.endsWith('.html'));
check(htmlFiles.length > 0, 'Execute o build antes da auditoria de compatibilidade CSP.');
const productionOrigin = 'https://ajnengenharia.com.br';
for (const filepath of artifacts) {
	const body = await readFile(filepath, 'utf8');
	if (filepath.endsWith('.css')) {
		for (const [, rawUrl] of body.matchAll(/url\(["']?(https?:\/\/[^"')]+)["']?\)/gi)) {
			try {
				const origin = new URL(rawUrl).origin;
				check(origin === productionOrigin, filepath + ': origem CSS não permitida pela CSP: ' + origin);
			} catch {
				failures.push(filepath + ': URL CSS malformada.');
			}
		}
		continue;
	}
	for (const script of extractScriptElements(body)) {
		const src = getHtmlAttributeValue(script.attributes, 'src');
		if (src) {
			const url = new URL(src, productionOrigin);
			if (expectedScripts.has(url.pathname)) {
				check(src === url.pathname + '?v=' + expectedScripts.get(url.pathname), filepath + ': URL de JS sem revisão correspondente ao conteúdo: ' + src);
				observedScripts.add(url.pathname);
			}
		}
		if (isJsonLdScript(script.attributes)) {
			try { JSON.parse(script.body); }
			catch { failures.push(filepath + ': JSON-LD inválido ou não escapado corretamente.'); }
		} else if (!hasExactHtmlAttribute(script.attributes, 'src') && script.body.trim()) {
			failures.push(filepath + ': script inline executável incompatível com a candidata CSP.');
		}
	}
	// O recurso é validado individualmente pelo atributo real. data-src,
	// data-href e domínios presentes em outros atributos não autorizam a URL.
	for (const [, kindRaw, attributes] of body.matchAll(/<(script|img|source|link)\b([^>]*)>/gi)) {
		const kind = kindRaw.toLowerCase();
		const isImage = kind === 'img' || kind === 'source';
		const rel = getHtmlAttributeValue(attributes, 'rel') ?? '';
		const isStylesheet = kind === 'link' && rel.toLowerCase().split(/\s+/).includes('stylesheet');
		if (kind === 'link' && !isStylesheet) continue;
		const values = isImage
			? [getHtmlAttributeValue(attributes, 'src'), getHtmlAttributeValue(attributes, 'srcset')]
			: [getHtmlAttributeValue(attributes, kind === 'link' ? 'href' : 'src')];
		for (const value of values) {
			if (value === null) continue;
			const candidates = isImage && value.includes(',') ? value.split(/,\s*/) : [value];
			for (const candidate of candidates) {
				const rawUrl = candidate.trim().split(/\s+/)[0];
				check(isAllowedResourceUrl(rawUrl, kind, productionOrigin, isStylesheet),
					filepath + ': URL de recurso externo ou malformado não autorizada: ' + rawUrl);
			}
		}
	}
}

check(observedScripts.size === expectedScripts.size, 'Nem todos os scripts funcionais foram encontrados.');
if (failures.length) {
	failures.forEach(message => console.error('[hosting-config][FAIL] ' + message));
	process.exitCode = 1;
} else {
	console.log('[hosting-config] PASS: CSP enforced preservada, candidata em Report-Only e ' +
		htmlFiles.length + ' HTML + CSS, ' + fingerprinted.length + ' assets imutáveis e ' + observedScripts.size + ' scripts com revisão verificados. Não comprova configuração live da Hostinger.');
}
