// Server/build-only. A new URL takes effect even if the previous deployment
// gave /scripts/*.js a seven-day lifetime. Keep executable code outside HTML.
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

type FunctionalScript = 'privacy-notice' | 'contact-form' | 'header';
const versions = new Map<FunctionalScript, string>();

export function functionalScript(name: FunctionalScript): string {
	const cached = versions.get(name);
	if (cached) return cached;
	const path = `/scripts/${name}.js`;
	const bytes = readFileSync(resolve('public', path.slice(1)));
	const revision = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
	const url = `${path}?v=${revision}`;
	versions.set(name, url);
	return url;
}
