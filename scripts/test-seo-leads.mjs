import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const paths = {
	home: 'dist/index.html',
	ppcip: 'dist/servicos/projetos-de-combate-a-incendio-e-panico-ppcip/index.html',
	regularizacao: 'dist/servicos/regularizacao-de-imoveis-junto-ao-corpo-de-bombeiros/index.html',
	consultoria: 'dist/empresa-combate-incendio-bh/index.html',
	iluminamento: 'dist/blog/avaliacao-de-iluminamento-posto-de-trabalho-nho-11/index.html',
	esocial: 'dist/blog/esocial-sst-diferencas-entre-s2210-s2220-e-s2240/index.html',
	medicoes: 'dist/medicoes-ambientais-ocupacionais/index.html',
	ruido: 'dist/blog/medicao-de-ruido-ocupacional-dosimetria-e-planejamento/index.html',
	orcamentoPcmso: 'dist/orcamento-pcmso/index.html',
	consultoriaPgr: 'dist/empresa-que-elabora-pgr/index.html',
	pcmsoService: 'dist/servicos/pcmso-e-asos/index.html',
	pgr: 'dist/elaboracao-pgr/index.html',
	pgrPcmsoGuide: 'dist/elaboracao-do-pgr-pcmso/index.html',
	pgrPcmsoQuote: 'dist/elaboracao-pgr-pcmso/index.html',
	ltcat: 'dist/emissao-ltcat/index.html',
	ltcatQuote: 'dist/orcamento-ltcat/index.html',
	pgrQuote: 'dist/orcamento-pgr/index.html',
	ltcatArticle: 'dist/blog/laudo-tecnico-das-condicoes-ambientais-de-trabalho-ltcat/index.html',
	ltcatQuoteArticle: 'dist/blog/orcamento-eficiente-para-ltcat-passos-essenciais-para-garantir-a-seguranca-no-trabalho/index.html',
	pgrArticle: 'dist/blog/o-fim-do-ppra-e-a-chegada-do-pgr-o-que-mudou/index.html',
	pgrPcmsoArticle: 'dist/blog/elaboracao-de-pgr-e-pcmso-conformidade-e-seguranca-no-trabalho/index.html',
};

const pages = Object.fromEntries(await Promise.all(Object.entries(paths).map(async ([key, file]) => [key, await readFile(file, 'utf8')])));

function title(html) {
	return html.match(/<title>([^<]+)<\/title>/)?.[1] ?? '';
}

function metaDescription(html) {
	return html.match(/<meta name="description" content="([^"]+)"/)?.[1] ?? '';
}

test('páginas comerciais usam intenção local sem oferecer serviços removidos', () => {
	assert.match(title(pages.home), /Segurança do Trabalho.*(?:BH|Belo Horizonte).*AJN/);
	assert.match(metaDescription(pages.home), /PGR, PCMSO, LTCAT/);
	assert.doesNotMatch(metaDescription(pages.home), /projetos elétricos|elevadores|SPDA/i);

	assert.match(title(pages.ppcip), /PPCIP em Belo Horizonte/);
	assert.match(title(pages.regularizacao), /AVCB e CLCB em Belo Horizonte/);
	assert.notEqual(title(pages.ppcip), title(pages.regularizacao));
	for (const key of ['ppcip', 'regularizacao', 'consultoria']) {
		assert.match(pages[key], /<link rel="canonical" href="https:\/\/ajnengenharia\.com\.br\//);
		assert.match(pages[key], /<meta name="robots" content="index,follow/);
		assert.ok(metaDescription(pages[key]).length > 90, `${key}: descrição precisa informar a oferta`);
	}
});

test('PPCIP e regularização explicam escopo e limites sem promessa de aprovação', () => {
	assert.match(pages.ppcip, /Corpo de Bombeiros Militar de Minas Gerais/);
	assert.match(pages.ppcip, /a emissão do documento dependem/);
	assert.match(pages.regularizacao, /tipo de processo e o documento aplicável/);
	assert.match(pages.regularizacao, /é de responsabilidade do Corpo de Bombeiros/);
	assert.doesNotMatch(pages.regularizacao, /sem burocracia|aprovação garantida/i);
});

test('página de consultoria encaminha às duas ofertas relacionadas', () => {
	assert.match(title(pages.consultoria), /Segurança Contra Incêndio em BH/);
	assert.match(pages.consultoria, /href="\/servicos\/projetos-de-combate-a-incendio-e-panico-ppcip\/"/);
	assert.match(pages.consultoria, /href="\/servicos\/regularizacao-de-imoveis-junto-ao-corpo-de-bombeiros\/"/);
	assert.doesNotMatch(pages.consultoria, /empresa de elevador belo horizonte|total segurança jurídica|aprovação automática garantida/i);
});

test('artigos com impressões no Search Console exibem resumos específicos', () => {
	assert.match(title(pages.iluminamento), /NHO 11: iluminamento no trabalho/);
	assert.match(metaDescription(pages.iluminamento), /luxímetro/);
	assert.match(metaDescription(pages.esocial), /S-2210, S-2220 e S-2240/);
});

test('PCMSO e PGR orientam a contratação sem repetição artificial de palavras-chave', () => {
	assert.match(title(pages.orcamentoPcmso), /Orçamento de PCMSO em Belo Horizonte/);
	assert.match(title(pages.consultoriaPgr), /Consultoria em PGR em Belo Horizonte/);
	for (const key of ['orcamentoPcmso', 'consultoriaPgr']) {
		assert.match(pages[key], /<link rel="canonical" href="https:\/\/ajnengenharia\.com\.br\//);
		assert.match(pages[key], /<meta name="robots" content="index,follow/);
		assert.ok(metaDescription(pages[key]).length > 90, `${key}: descrição deve esclarecer o serviço`);
		assert.match(pages[key], /href="\/contato\/"/);
		assert.doesNotMatch(pages[key], /garantia de aprovação|sem burocracia|preço único garantido/i);
	}
	assert.match(pages.orcamentoPcmso, /profissional médico legalmente habilitado/);
	assert.match(pages.orcamentoPcmso, /href="\/servicos\/pcmso-e-asos\/"/);
	assert.match(pages.pcmsoService, /href="\/orcamento-pcmso\/"/);
	assert.match(pages.consultoriaPgr, /inventário de riscos e plano de ação/i);
	assert.match(pages.consultoriaPgr, /href="\/medicoes-ambientais-ocupacionais\/"/);
});

test('medição de ruído conecta pesquisa informativa à avaliação e ao contato', () => {
	assert.match(title(pages.medicoes), /Medições Ocupacionais em BH/);
	assert.match(metaDescription(pages.medicoes), /dosimetria de ruído/);
	assert.match(pages.medicoes, /id="dosimetria-de-ruido"/);
	assert.match(pages.medicoes, /href="\/blog\/medicao-de-ruido-ocupacional-dosimetria-e-planejamento\/"/);
	assert.match(title(pages.ruido), /Dosimetria de ruído ocupacional/);
	assert.match(pages.ruido, /href="\/medicoes-ambientais-ocupacionais\/#dosimetria-de-ruido"/);
	assert.match(pages.ruido, /href="\/contato\/"/);
});


test('páginas de contratação usam WhatsApp com mensagem de serviço e mantêm o formulário como alternativa', () => {
	const anchor = /<p class="page-cta">\s*<a class="button" href="([^"]+)" target="_blank" rel="noopener noreferrer"[^>]*>([^<]+)<\/a>/;
	for (const [key, service, subject] of [
		['pgr', 'PGR', 'elaboração ou revisão do PGR'],
		['pgrPcmsoQuote', 'PGR e PCMSO', 'elaboração conjunta de PGR e PCMSO'],
		['ltcat', 'LTCAT', 'emissão de LTCAT'],
		['ltcatQuote', 'LTCAT', 'emissão de LTCAT'],
		['orcamentoPcmso', 'PCMSO', 'gestão de PCMSO e ASOs para a empresa'],
		['pcmsoService', 'PCMSO', 'gestão de PCMSO e ASOs para a empresa'],
	]) {
		const result = pages[key].match(anchor);
		assert.ok(result, key + ': falta o botão com texto contextualizado');
		const url = new URL(result[1]);
		assert.equal(url.origin, 'https://wa.me');
		assert.match(url.pathname, /^\/55\d{10,11}$/);
		assert.deepEqual([...url.searchParams.keys()], ['text']);
		assert.ok(url.searchParams.get('text').includes(subject));
		assert.equal(result[2], `Pedir orçamento de ${service} pelo WhatsApp`);
		const earlyActions = pages[key].match(/<div class="service-early-cta service-early-cta--contextual"[^>]*>([\s\S]*?)<\/div>/)?.[1];
		assert.ok(earlyActions, key + ': falta par de CTAs no início');
		assert.ok(earlyActions.includes(`href="${result[1]}" target="_blank" rel="noopener noreferrer"`));
		assert.match(earlyActions, /data-contact-channel="whatsapp".*?>WhatsApp<\/a>/);
		assert.match(earlyActions, /href="\/contato\/"[^>]*data-contact-channel="contact_form_nav"[^>]*>Formulário<\/a>/);
	}
	assert.match(pages.pgrPcmsoGuide, /class="page-cta">\s*<a class="button" href="\/contato\/"[^>]*>/);
});

test('PGR, PCMSO e LTCAT separam a intenção da página e mantêm os destinos canônicos', () => {
	for (const [key, route] of [
		['pgr', '/elaboracao-pgr/'],
		['pgrPcmsoGuide', '/elaboracao-do-pgr-pcmso/'],
		['pgrPcmsoQuote', '/elaboracao-pgr-pcmso/'],
		['ltcat', '/emissao-ltcat/'],
		['ltcatQuote', '/orcamento-ltcat/'],
		['pcmsoService', '/servicos/pcmso-e-asos/'],
	]) {
		assert.ok(pages[key].includes(`rel="canonical" href="https://ajnengenharia.com.br${route}"`));
		assert.equal((pages[key].match(/<h1\b/g) ?? []).length, 1, key);
	}
	assert.match(title(pages.pgrPcmsoGuide), /Como alinhar PGR e PCMSO/);
	assert.doesNotMatch(pages.pgrPcmsoGuide, /Elaboração de do PGR/);
	assert.match(pages.pgrPcmsoGuide, /href="\/elaboracao-pgr-pcmso\/">contratação conjunta/);
	assert.match(pages.pgrPcmsoQuote, /href="\/elaboracao-do-pgr-pcmso\/">guia de integração/);
	assert.match(pages.ltcat, /href="\/orcamento-ltcat\/">guia de orçamento/);
	assert.match(pages.ltcatQuote, /href="\/emissao-ltcat\/">o que a emissão/);
	assert.match(pages.ltcatQuote, /se elas cobrem as mesmas unidades/);
	assert.match(pages.ltcat, /não garante aposentadoria especial/);
	assert.match(pages.pcmsoService, /O ASO é emitido pelo médico que realiza o exame/);
	assert.match(pages.pcmsoService, /Não envie exames, prontuários ou dados de saúde/);
});

test('guias técnicos encaminham para a página comercial certa no corpo do conteúdo', () => {
	const links = [
		['ltcatArticle', 'ltcat', '/emissao-ltcat/', 'etapas de emissão do LTCAT'],
		['ltcatQuoteArticle', 'ltcatQuote', '/orcamento-ltcat/', 'pedir uma proposta de LTCAT à AJN'],
		['pgrArticle', 'pgrQuote', '/orcamento-pgr/', 'pedir um orçamento de PGR'],
		['pgrPcmsoArticle', 'pgrPcmsoQuote', '/elaboracao-pgr-pcmso/', 'elaboração conjunta de PGR e PCMSO'],
		['pgr', 'pgrQuote', '/orcamento-pgr/', 'pedir orçamento para elaborar ou revisar o PGR'],
	];
	for (const [source, destination, route, anchor] of links) {
		const main = pages[source].match(/<main\b[^>]*>([\s\S]*?)<\/main>/)?.[1] ?? '';
		assert.ok(main.includes(`href="${route}">${anchor}</a>`), source + ': link contextual ausente');
		assert.ok(pages[destination].includes(`rel="canonical" href="https://ajnengenharia.com.br${route}"`));
	}
	assert.match(title(pages.pgr), /Elaboração e revisão de PGR em Belo Horizonte/);
	assert.match(metaDescription(pages.ltcat), /LTCAT para empresas em Belo Horizonte/);
});
