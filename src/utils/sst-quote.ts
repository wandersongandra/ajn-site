import { site } from '../data/home';

const requests = new Map([
	['/elaboracao-pgr', { label: 'Pedir orçamento de PGR', subject: 'elaboração ou revisão do PGR' }],
	['/elaboracao-pgr-pcmso', { label: 'Pedir orçamento de PGR e PCMSO', subject: 'elaboração conjunta de PGR e PCMSO' }],
	['/emissao-ltcat', { label: 'Pedir orçamento de LTCAT', subject: 'emissão de LTCAT' }],
	['/orcamento-ltcat', { label: 'Pedir orçamento de LTCAT', subject: 'emissão de LTCAT' }],
	['/orcamento-pcmso', { label: 'Pedir orçamento de PCMSO', subject: 'gestão de PCMSO e ASOs para a empresa' }],
	['/servicos/pcmso-e-asos', { label: 'Pedir orçamento de PCMSO', subject: 'gestão de PCMSO e ASOs para a empresa' }],
]);

export function getSstQuote(path: string) {
	const request = requests.get(path);
	if (!request) return undefined;

	const whatsapp = new URL(site.phoneHref);
	whatsapp.searchParams.set('text', `Olá, AJN! Gostaria de solicitar um orçamento para ${request.subject}. Vou informar a cidade da unidade, a atividade da empresa e o prazo desejado.`);
	return { label: request.label, href: whatsapp.href };
}
